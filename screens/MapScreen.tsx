import { LinearGradient } from 'expo-linear-gradient';
import { ArrowClockwiseIcon, HeartIcon, NavigationArrowIcon, XIcon } from 'phosphor-react-native';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import MapView, { Polyline, Marker, type Region } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FLOATING_TAB_BAR_CLEARANCE } from '../components/BottomTabBar';
import { useAuth } from '../features/auth/useAuth';
import { ArrivalReviewSheet } from '../features/directions/ArrivalReviewSheet';
import { formatDistance, formatDuration } from '../features/directions/format';
import { LocationAlertSheet } from '../features/directions/LocationAlertSheet';
import { buildInstructionText } from '../features/directions/maneuverInstruction';
import { MANEUVER_ICONS } from '../features/directions/maneuverIcons';
import { openInMaps } from '../features/directions/openInMaps';
import { distanceFromRouteMeters } from '../features/directions/routeDeviation';
import { computeRouteProgress, coordinateDistanceMeters, type RouteProgress } from '../features/directions/routeProgress';
import { TransportModeSheet } from '../features/directions/TransportModeSheet';
import type { TransportProfile } from '../features/directions/directions.types';
import { useDirectionsViewModel } from '../features/directions/useDirectionsViewModel';
import { CATEGORY_ICONS } from '../features/map/categoryIcons';
import { MAP_CATEGORIES, useMapViewModel } from '../features/map/useMapViewModel';
import { useUserLocation } from '../features/map/useUserLocation';
import { InstallNhaTerraSheet } from '../features/transport/InstallNhaTerraSheet';
import { NHATERRA_ANDROID_URL, NHATERRA_IOS_URL, openNhaTerra } from '../features/transport/nhaTerraLink';
import { RideConfirmSheet } from '../features/transport/RideConfirmSheet';
import { RideOptionCard } from '../features/transport/RideOptionCard';
import { useRideConsent } from '../features/transport/useRideConsent';
import { isQuoteExpired, useRideQuoteViewModel } from '../features/transport/useRideQuoteViewModel';
import { colors, fonts, radii, spacing, type, withAlpha } from '../theme';

// Beyond this, you've genuinely left the drawn route (turned onto a
// different street, etc.) rather than just GPS jitter — offer to recalculate
// instead of silently doing it, so a live route never eats API quota on its own.
const DEVIATION_THRESHOLD_METERS = 60;

// Deviated for this long without acting → recalculate automatically, even
// under the 2x-distance auto-trigger (e.g. stopped near the edge of the
// route, or drifting slowly rather than making a sharp wrong turn).
const AUTO_RECALCULATE_SUSTAINED_MS = 12_000;

// Below this, GPS drift while stationary shouldn't force the tilted,
// heading-locked nav camera on you.
const MOVING_SPEED_THRESHOLD_MPS = 0.8;

// Close enough to the pin to count as "there" — GPS accuracy alone is
// usually several meters, so this can't be much tighter than this.
const ARRIVAL_THRESHOLD_METERS = 25;

// Same bounds PlacesRepository/GetAllPlacesUseCase already validate coordinates
// against on the backend — reused here so the initial view frames the whole
// archipelago, not just wherever the device happens to be.
const CAPE_VERDE_BOUNDS = { minLat: 14.8, maxLat: 17.2, minLon: -25.4, maxLon: -22.6 };
const PADDING_FACTOR = 1.2;

const INITIAL_REGION: Region = {
  latitude: (CAPE_VERDE_BOUNDS.minLat + CAPE_VERDE_BOUNDS.maxLat) / 2,
  longitude: (CAPE_VERDE_BOUNDS.minLon + CAPE_VERDE_BOUNDS.maxLon) / 2,
  latitudeDelta: (CAPE_VERDE_BOUNDS.maxLat - CAPE_VERDE_BOUNDS.minLat) * PADDING_FACTOR,
  longitudeDelta: (CAPE_VERDE_BOUNDS.maxLon - CAPE_VERDE_BOUNDS.minLon) * PADDING_FACTOR,
};

// Opening the map tab starts on the whole archipelago (INITIAL_REGION) and
// flies in to where the user is: the zoom-in tells you "this is you, here".
const INTRO_ZOOM_DELTA = 0.012; // ≈ 1.3 km across — street-level neighbourhood
const INTRO_ZOOM_DURATION_MS = 1800;

type MapScreenProps = {
  onOpenPlace: (id: number) => void;
};

export function MapScreen({ onOpenPlace }: MapScreenProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { pins, error, activeCategory, setActiveCategory, selectedPin, selectPin, liked, toggleSelectedLike } =
    useMapViewModel();
  const { location, heading, speedMetersPerSecond, permissionDenied } = useUserLocation();
  const directions = useDirectionsViewModel();
  const ride = useRideQuoteViewModel();
  const rideConsent = useRideConsent();
  const mapRef = useRef<MapView>(null);
  const [isMapReady, setIsMapReady] = useState(false);
  // MapScreen mounts every time the Map tab opens, so this plays once per opening.
  const hasPlayedIntroZoom = useRef(false);
  const deviatedSince = useRef<number | null>(null);
  const arrivedForPinId = useRef<number | null>(null);

  const [isModeSheetVisible, setIsModeSheetVisible] = useState(false);
  const [activeProfile, setActiveProfile] = useState<TransportProfile | null>(null);
  const [hasDeviated, setHasDeviated] = useState(false);
  const [progress, setProgress] = useState<RouteProgress | null>(null);
  const [arrivedPin, setArrivedPin] = useState<typeof selectedPin>(null);
  const [locationAlert, setLocationAlert] = useState<{ title: string; message: string } | null>(null);
  const [isRideConfirmVisible, setIsRideConfirmVisible] = useState(false);
  const [isInstallVisible, setIsInstallVisible] = useState(false);
  const [isRideRefreshing, setIsRideRefreshing] = useState(false);
  const [ridePriceChanged, setRidePriceChanged] = useState(false);

  // Switching pins abandons whatever route was drawn for the previous one —
  // it no longer means anything once the destination changes.
  useEffect(() => {
    directions.clear();
    ride.clear();
    setIsRideConfirmVisible(false);
    setRidePriceChanged(false);
    setActiveProfile(null);
    setHasDeviated(false);
    setProgress(null);
    deviatedSince.current = null;
    arrivedForPinId.current = null;
    setArrivedPin(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPin?.id]);

  // Cheap, local, no API call — flags when you've wandered off the drawn
  // line so "Recalcular rota" can offer a fresh one from where you actually
  // are now. Beyond that, escalates on its own: a big deviation (2x the
  // manual threshold) or staying deviated for a while both auto-recalculate,
  // so a wrong turn doesn't sit there waiting for you to notice a button —
  // the manual button stays too, for anything in between.
  useEffect(() => {
    if (!location || !directions.route) {
      setHasDeviated(false);
      deviatedSince.current = null;
      return;
    }

    const distance = distanceFromRouteMeters(location, directions.route.coordinates);
    const deviated = distance > DEVIATION_THRESHOLD_METERS;
    setHasDeviated(deviated);

    if (!deviated) {
      deviatedSince.current = null;
      return;
    }
    if (deviatedSince.current === null) {
      deviatedSince.current = Date.now();
    }

    if (directions.isLoading || !selectedPin || !activeProfile) return;

    const sustainedMs = Date.now() - deviatedSince.current;
    const isFarOffRoute = distance > DEVIATION_THRESHOLD_METERS * 2;
    if (isFarOffRoute || sustainedMs > AUTO_RECALCULATE_SUSTAINED_MS) {
      deviatedSince.current = null;
      setHasDeviated(false);
      directions.loadRoute(location, { latitude: selectedPin.latitude, longitude: selectedPin.longitude }, activeProfile);
    }
  }, [location, directions.route]);

  // Intro: once the native map is ready AND the first GPS fix has arrived, fly
  // from the wide view to the user. Skipped if they already picked a place or
  // started a route in the meantime (it would fight their own camera), and
  // collapsed to an instant jump when "Reduce Motion" is on. Without
  // location permission nothing happens: the map just stays on the archipelago.
  useEffect(() => {
    if (hasPlayedIntroZoom.current || !isMapReady || !location) return;
    hasPlayedIntroZoom.current = true;
    if (selectedPin || activeProfile !== null) return;

    const region = {
      latitude: location.latitude,
      longitude: location.longitude,
      latitudeDelta: INTRO_ZOOM_DELTA,
      longitudeDelta: INTRO_ZOOM_DELTA,
    };
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduceMotion) => mapRef.current?.animateToRegion(region, reduceMotion ? 0 : INTRO_ZOOM_DURATION_MS));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMapReady, location]);

  // Nav-style camera (tilted, following heading) only while a route is
  // active and you're actually moving — stopped, the camera stays put so it
  // doesn't fight anyone panning the map to look around.
  useEffect(() => {
    if (!location || activeProfile === null || !directions.route) return;
    if ((speedMetersPerSecond ?? 0) < MOVING_SPEED_THRESHOLD_MPS) return;
    mapRef.current?.animateCamera(
      { center: location, heading: heading ?? undefined, pitch: 50, zoom: 17 },
      { duration: 500 }
    );
  }, [location]);

  // Closing/leaving navigation drops the nav-style tilt so browsing the map
  // afterwards isn't stuck at a driving-camera angle.
  useEffect(() => {
    if (activeProfile === null) {
      mapRef.current?.animateCamera({ pitch: 0, heading: 0 }, { duration: 300 });
    }
  }, [activeProfile]);

  // Which turn-by-turn step is "current" — derived from progress along the
  // route, not just proximity, so it advances step-by-step instead of
  // jumping around when the route briefly loops back near itself.
  useEffect(() => {
    if (!location || !directions.route?.steps) {
      setProgress(null);
      return;
    }
    setProgress(computeRouteProgress(location, directions.route.coordinates, directions.route.steps));
  }, [location, directions.route]);

  const currentStep =
    progress && directions.route?.steps ? directions.route.steps[progress.currentStepIndex] : null;
  const CurrentManeuverIcon = currentStep ? MANEUVER_ICONS[currentStep.maneuver] : null;

  // Fires once per navigation (guarded by the ref, reset on pin switch above)
  // — reaching the destination opens the review prompt right away, while the
  // experience is still fresh, using the exact same form the place-detail
  // screen already uses.
  useEffect(() => {
    // Guests can't submit a review anyway (ReviewsSection gates the same
    // form behind being logged in) — no point prompting for one.
    if (!location || !selectedPin || activeProfile === null || !user) return;
    if (arrivedForPinId.current === selectedPin.id) return;

    const distance = coordinateDistanceMeters(location, {
      latitude: selectedPin.latitude,
      longitude: selectedPin.longitude,
    });
    if (distance <= ARRIVAL_THRESHOLD_METERS) {
      arrivedForPinId.current = selectedPin.id;
      setArrivedPin(selectedPin);
    }
  }, [location, selectedPin, activeProfile, user]);

  /** Never a silent no-op — if we can't act, the user is told why instead of nothing happening. */
  function alertNoLocation() {
    if (permissionDenied) {
      setLocationAlert({ title: t('map.directions.locationDeniedTitle'), message: t('map.directions.locationDeniedMessage') });
    } else {
      setLocationAlert({
        title: t('map.directions.locationUnavailableTitle'),
        message: t('map.directions.locationUnavailableMessage'),
      });
    }
  }

  function handleSelectMode(profile: TransportProfile) {
    setIsModeSheetVisible(false);
    if (!selectedPin) return;
    if (!location) {
      alertNoLocation();
      return;
    }
    setActiveProfile(profile);
    directions.loadRoute(location, { latitude: selectedPin.latitude, longitude: selectedPin.longitude }, profile);
    ride.clear();
  }

  // The ride option only exists for a car trip, and only asks Nha Terra for a
  // price once the user has agreed (once, ever) to share approximate points.
  // Effect rather than inline so it also covers "consent loaded a moment later"
  // and "just accepted"; the quote being non-null stops it from asking twice.
  useEffect(() => {
    if (activeProfile === 'car' && rideConsent.accepted === true && !ride.quote && !ride.isLoading) {
      loadRideQuote();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeProfile, rideConsent.accepted, ride.quote, ride.isLoading, selectedPin?.id]);

  function loadRideQuote() {
    if (!selectedPin || !location) return Promise.resolve(null);
    return ride.load(location, { latitude: selectedPin.latitude, longitude: selectedPin.longitude });
  }

  async function handleAcceptRideConsent() {
    await rideConsent.accept();
  }

  function handleRequestRide() {
    setRidePriceChanged(false);
    setIsRideConfirmVisible(true);
  }

  /**
   * Hands off to Nha Terra. A quote is only good for about a minute, so a stale
   * one is refreshed first; if the price moved, the sheet stays open showing the
   * new value so nobody leaves the app agreeing to a number they did not see.
   */
  async function handleConfirmRide() {
    if (!selectedPin || !location) return;

    if (isQuoteExpired(ride.quote)) {
      const previous = ride.quote;
      setIsRideRefreshing(true);
      const fresh = await loadRideQuote();
      setIsRideRefreshing(false);
      if (!fresh?.available) {
        setIsRideConfirmVisible(false);
        return;
      }
      if (previous?.available && fresh.price !== previous.price) {
        setRidePriceChanged(true);
        return;
      }
    }

    setIsRideConfirmVisible(false);
    const result = await openNhaTerra({ latitude: selectedPin.latitude, longitude: selectedPin.longitude }, selectedPin.name);
    if (result === 'not-installed') {
      setIsInstallVisible(true);
    }
  }

  function handleRecalculate() {
    if (!selectedPin || !activeProfile) return;
    if (!location) {
      alertNoLocation();
      return;
    }
    setHasDeviated(false);
    directions.loadRoute(location, { latitude: selectedPin.latitude, longitude: selectedPin.longitude }, activeProfile);
  }

  useEffect(() => {
    if (directions.route && directions.route.coordinates.length > 1) {
      mapRef.current?.fitToCoordinates(directions.route.coordinates, {
        edgePadding: { top: 120, right: 60, bottom: 260, left: 60 },
        animated: true,
      });
    }
  }, [directions.route]);

  return (
    <View style={styles.root}>
      {/* hybrid = satellite imagery + road/place labels, on both Apple Maps
          and Google Maps with zero extra setup (no API key beyond whatever
          Android's default Google Maps provider already needs). */}
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={INITIAL_REGION}
        onMapReady={() => setIsMapReady(true)}
        mapType="hybrid"
        userInterfaceStyle="dark"
        showsUserLocation={!permissionDenied}
        onPress={() => selectPin(null)}>
        {directions.route && (
          <Polyline
            coordinates={directions.route.coordinates}
            strokeColor={colors.accent}
            strokeWidth={4}
            lineDashPattern={directions.route.approximate ? [8, 8] : undefined}
          />
        )}
        {pins?.map((pin) => {
          const CategoryIcon = CATEGORY_ICONS[pin.category];
          const isSelected = selectedPin?.id === pin.id;
          return (
            <Marker
              key={pin.id}
              coordinate={{ latitude: pin.latitude, longitude: pin.longitude }}
              title={pin.name}
              anchor={{ x: 0.5, y: 0.5 }}
              onPress={(event) => {
                event.stopPropagation();
                selectPin(pin);
              }}>
              <View style={isSelected ? styles.pinGlow : undefined}>
                <View style={[styles.pinBadge, isSelected && styles.pinBadgeActive]}>
                  {CategoryIcon && (
                    <CategoryIcon size={isSelected ? 22 : 18} weight="fill" color={isSelected ? colors.background : colors.neutral200} />
                  )}
                </View>
              </View>
            </Marker>
          );
        })}
      </MapView>

      {(pins === null || error) && (
        <View style={styles.statusOverlay} pointerEvents="none">
          {error ? <Text style={styles.errorText}>{t('map.error')}</Text> : <ActivityIndicator color={colors.accent} />}
        </View>
      )}

      <LinearGradient
        colors={[withAlpha(colors.background, 0.95), withAlpha(colors.background, 0)]}
        style={[styles.headerFade, { height: insets.top + 88 }]}
        pointerEvents="none"
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={[styles.chipsScroll, { top: insets.top + spacing.sm }]}
        contentContainerStyle={styles.chipsRow}>
        <Pressable
          onPress={() => setActiveCategory(null)}
          style={[styles.chip, !activeCategory && styles.chipActive]}
          accessibilityRole="button"
          accessibilityState={{ selected: !activeCategory }}>
          <Text style={[styles.chipLabel, !activeCategory && styles.chipLabelActive]}>{t('map.all')}</Text>
        </Pressable>
        {MAP_CATEGORIES.map((category) => {
          const isActive = activeCategory === category;
          return (
            <Pressable
              key={category}
              onPress={() => setActiveCategory(isActive ? null : category)}
              style={[styles.chip, isActive && styles.chipActive]}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}>
              <Text style={[styles.chipLabel, isActive && styles.chipLabelActive]}>{t(`home.category.${category}`)}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {activeProfile !== null && currentStep && CurrentManeuverIcon && (
        // Below the chips row (chip height ≈ 36 + its own top offset) — chips
        // stay exactly as they were, per plan, this just adds a new layer.
        <View style={[styles.instructionCard, { top: insets.top + spacing.sm * 2 + 36 }]}>
          <View style={styles.instructionIconWrap}>
            <CurrentManeuverIcon size={22} weight="bold" color={colors.background} />
          </View>
          <View style={styles.instructionTextWrap}>
            <Text style={styles.instructionText} numberOfLines={2}>
              {buildInstructionText(t, currentStep.maneuver, currentStep.streetName)}
            </Text>
            {progress && (
              <Text style={styles.instructionDistance}>
                {formatDistance(progress.distanceRemainingInStepMeters)}
              </Text>
            )}
          </View>
        </View>
      )}

      {selectedPin && activeProfile === null && (
        <View style={[styles.previewCard, { bottom: insets.bottom + FLOATING_TAB_BAR_CLEARANCE + spacing.sm }]}>
          <View style={styles.handle} />
          <Text style={styles.previewEyebrow}>{t(`home.category.${selectedPin.category}`)}</Text>
          <Text style={styles.previewName}>{selectedPin.name}</Text>
          <Text style={styles.previewDescription} numberOfLines={2}>
            {selectedPin.description}
          </Text>

          <View style={styles.previewActions}>
            <Pressable onPress={() => onOpenPlace(selectedPin.id)} style={styles.previewButton} accessibilityRole="button">
              <Text style={styles.previewButtonLabel}>{t('map.viewDetails')}</Text>
            </Pressable>
            <Pressable
              onPress={() => setIsModeSheetVisible(true)}
              style={styles.likeButton}
              accessibilityRole="button"
              accessibilityLabel={t('map.directions.goTo', { name: selectedPin.name })}>
              <NavigationArrowIcon size={18} weight="fill" color={colors.accent} />
            </Pressable>
            <Pressable
              onPress={toggleSelectedLike}
              style={styles.likeButton}
              accessibilityRole="button"
              accessibilityLabel={t(liked ? 'placeDetail.unlike' : 'placeDetail.like')}>
              <HeartIcon size={18} weight={liked ? 'fill' : 'regular'} color={liked ? colors.danger : colors.neutral300} />
            </Pressable>
          </View>
        </View>
      )}

      {selectedPin && activeProfile !== null && (
        <View style={[styles.previewCard, { bottom: insets.bottom + FLOATING_TAB_BAR_CLEARANCE + spacing.sm }]}>
          <View style={styles.handle} />
          <View style={styles.routeHeaderRow}>
            <Text style={styles.previewName} numberOfLines={1}>
              {selectedPin.name}
            </Text>
            <Pressable
              onPress={() => {
                directions.clear();
                ride.clear();
                setActiveProfile(null);
              }}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={t('map.close')}>
              <XIcon size={16} color={colors.neutral400} />
            </Pressable>
          </View>

          {directions.isLoading && (
            <View style={styles.routeLoadingRow}>
              <ActivityIndicator size="small" color={colors.accent} />
              <Text style={styles.previewDescription}>{t('map.directions.calculating')}</Text>
            </View>
          )}

          {!directions.isLoading && directions.route && (
            <>
              {directions.route.approximate && (
                <Text style={styles.approximateNote}>{t('map.directions.approximateNote')}</Text>
              )}
              <Text style={styles.routeMeta}>
                {formatDistance(directions.route.distanceMeters)} · {formatDuration(directions.route.durationSeconds)}
              </Text>
            </>
          )}

          {!directions.isLoading && !directions.route && directions.error && (
            <Text style={styles.approximateNote}>{t('map.directions.unavailableNote')}</Text>
          )}

          {activeProfile === 'car' && !directions.isLoading && (
            <RideOptionCard
              consentGiven={rideConsent.accepted}
              isLoading={ride.isLoading}
              quote={ride.quote}
              onAcceptAndLoad={handleAcceptRideConsent}
              onRequest={handleRequestRide}
            />
          )}

          {!directions.isLoading && (
            <View style={styles.previewActions}>
              <Pressable
                onPress={() =>
                  openInMaps(
                    { latitude: selectedPin.latitude, longitude: selectedPin.longitude },
                    activeProfile,
                    selectedPin.name
                  )
                }
                style={styles.previewButton}
                accessibilityRole="button">
                <Text style={styles.previewButtonLabel}>{t('map.directions.openInMaps')}</Text>
              </Pressable>
              {hasDeviated && (
                <Pressable
                  onPress={handleRecalculate}
                  style={styles.likeButton}
                  accessibilityRole="button"
                  accessibilityLabel={t('map.directions.recalculate')}>
                  <ArrowClockwiseIcon size={18} color={colors.accent} />
                </Pressable>
              )}
            </View>
          )}
        </View>
      )}

      <TransportModeSheet
        visible={isModeSheetVisible}
        onClose={() => setIsModeSheetVisible(false)}
        onSelect={handleSelectMode}
      />

      <RideConfirmSheet
        visible={isRideConfirmVisible}
        quote={ride.quote?.available ? ride.quote : null}
        destinationName={selectedPin?.name ?? ''}
        isRefreshing={isRideRefreshing}
        priceChanged={ridePriceChanged}
        onConfirm={handleConfirmRide}
        onClose={() => setIsRideConfirmVisible(false)}
      />

      <InstallNhaTerraSheet
        visible={isInstallVisible}
        storeUrl={Platform.OS === 'ios' ? NHATERRA_IOS_URL : NHATERRA_ANDROID_URL}
        onClose={() => setIsInstallVisible(false)}
      />

      <LocationAlertSheet
        visible={locationAlert !== null}
        title={locationAlert?.title ?? ''}
        message={locationAlert?.message ?? ''}
        onClose={() => setLocationAlert(null)}
      />

      {arrivedPin && <ArrivalReviewSheet key={arrivedPin.id} placeId={arrivedPin.id} userId={user?.id} />}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  map: {
    flex: 1,
  },
  headerFade: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  statusOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    fontFamily: fonts.body,
    fontSize: type.body.size,
    color: colors.danger,
    backgroundColor: colors.backgroundElevated,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
  },
  pinBadge: {
    width: 36,
    height: 36,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: withAlpha('#000000', 0.55),
    borderWidth: 1,
    borderColor: withAlpha('#ffffff', 0.25),
  },
  pinBadgeActive: {
    width: 46,
    height: 46,
    backgroundColor: colors.accent,
    borderWidth: 0,
    shadowColor: colors.accent,
    shadowOpacity: 0.9,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  pinGlow: {
    width: 68,
    height: 68,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: withAlpha(colors.accent, 0.22),
  },
  chipsScroll: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexGrow: 0,
  },
  chipsRow: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  chip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.chipBackground,
  },
  // Same fill as an inactive chip — only a brighter, thicker ring marks the
  // active one (not a filled/tinted background), matching the reference.
  chipActive: {
    borderWidth: 1.5,
    borderColor: colors.accent,
  },
  chipLabel: {
    fontFamily: fonts.bodyMedium,
    fontSize: type.footnote.size,
    color: colors.textSecondary,
  },
  chipLabelActive: {
    fontFamily: fonts.bodySemiBold,
    color: colors.textPrimary,
  },
  instructionCard: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.backgroundElevated,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  instructionIconWrap: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
  instructionTextWrap: {
    flex: 1,
    gap: 2,
  },
  instructionText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: type.footnote.size,
    lineHeight: type.footnote.lineHeight,
    color: colors.textPrimary,
  },
  instructionDistance: {
    fontFamily: fonts.body,
    fontSize: type.caption.size,
    color: colors.textSecondary,
  },
  previewCard: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    gap: spacing.xs,
    padding: spacing.lg,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.backgroundElevated,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: radii.full,
    backgroundColor: colors.border,
    marginBottom: spacing.xs,
  },
  previewEyebrow: {
    fontFamily: fonts.bodyBold,
    fontSize: type.eyebrow.size,
    lineHeight: type.eyebrow.lineHeight,
    letterSpacing: 1.4,
    color: colors.accent,
    textTransform: 'uppercase',
  },
  previewName: {
    fontFamily: fonts.bodySemiBold,
    fontSize: type.title2.size,
    lineHeight: type.title2.lineHeight,
    color: colors.textPrimary,
  },
  previewDescription: {
    fontFamily: fonts.body,
    fontSize: type.footnote.size,
    lineHeight: type.footnote.lineHeight,
    color: colors.textSecondary,
  },
  previewActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  previewButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radii.full,
    borderWidth: 1.5,
    borderColor: colors.accent,
  },
  previewButtonLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: type.body.size,
    color: colors.accent,
  },
  likeButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  routeHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  routeLoadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  approximateNote: {
    fontFamily: fonts.body,
    fontSize: type.caption.size,
    color: colors.textMuted,
  },
  routeMeta: {
    fontFamily: fonts.bodySemiBold,
    fontSize: type.body.size,
    color: colors.textPrimary,
  },
});
