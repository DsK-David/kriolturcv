import * as Location from 'expo-location';
import {
  BankIcon,
  CrosshairIcon,
  LeafIcon,
  MountainsIcon,
  MusicNotesIcon,
  NavigationArrowIcon,
  StarIcon,
  WavesIcon,
  XIcon,
  type Icon,
} from 'phosphor-react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, type Region } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fetchAllPlaces, type PlaceDetail } from '../api/places';
import { FilterChips } from '../components/FilterChips';
import { ISLANDS } from '../data/islands';
import { useRemote } from '../hooks/useRemote';
import { openDirections } from '../lib/directions';
import { categoryColors, colors, fonts, radii, spacing, type } from '../theme';

const CAPE_VERDE: Region = { latitude: 16.0, longitude: -24.0, latitudeDelta: 3.8, longitudeDelta: 3.8 };
const LOCATION_TIMEOUT_MS = 8000;
const CATEGORIES = ['praia', 'montanha', 'natureza', 'historia', 'cultura'] as const;
const CATEGORY_ICONS: Record<string, Icon> = {
  praia: WavesIcon,
  montanha: MountainsIcon,
  natureza: LeafIcon,
  historia: BankIcon,
  cultura: MusicNotesIcon,
};

function isInCapeVerde(latitude: number, longitude: number) {
  return latitude > 14.5 && latitude < 17.5 && longitude > -25.6 && longitude < -22.4;
}

type MapScreenProps = {
  /** Place to select and zoom to, when arriving from its detail screen. */
  focus: { placeId: number; at: number } | null;
  onOpenPlace: (id: number) => void;
};

export function MapScreen({ focus, onOpenPlace }: MapScreenProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView>(null);
  // Places load on their own: a location or network problem never blocks the map.
  const { data: places, hasError, retry } = useRemote(fetchAllPlaces);
  const [isMapReady, setIsMapReady] = useState(false);
  const [category, setCategory] = useState<string | null>(null);
  const [island, setIsland] = useState<string | null>(null);
  const [selected, setSelected] = useState<PlaceDetail | null>(null);
  const [hasLocation, setHasLocation] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [tracksMarkers, setTracksMarkers] = useState(true);

  const visible = useMemo(
    () =>
      (places ?? []).filter(
        (place) => (!category || place.category === category) && (!island || place.island === island)
      ),
    [places, category, island]
  );

  // Custom marker views must be tracked until they have drawn once; leaving
  // tracking off from the start can produce empty (invisible) pins.
  useEffect(() => {
    setTracksMarkers(true);
    const timer = setTimeout(() => setTracksMarkers(false), 1200);
    return () => clearTimeout(timer);
  }, [visible]);

  // Frame whatever is being shown, so pins are never off screen.
  useEffect(() => {
    if (!isMapReady || visible.length === 0 || focus) return;
    if (visible.length === 1) {
      mapRef.current?.animateToRegion(
        { latitude: visible[0].latitude, longitude: visible[0].longitude, latitudeDelta: 0.12, longitudeDelta: 0.12 },
        500
      );
      return;
    }
    mapRef.current?.fitToCoordinates(
      visible.map(({ latitude, longitude }) => ({ latitude, longitude })),
      { edgePadding: { top: 170, right: 50, bottom: 80, left: 50 }, animated: true }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMapReady, visible]);

  useEffect(() => {
    if (!isMapReady || !focus || !places) return;
    const place = places.find((candidate) => candidate.id === focus.placeId);
    if (!place) return;
    setCategory(null);
    setIsland(null);
    setSelected(place);
    mapRef.current?.animateToRegion(
      { latitude: place.latitude - 0.015, longitude: place.longitude, latitudeDelta: 0.08, longitudeDelta: 0.08 },
      600
    );
  }, [isMapReady, focus, places]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  async function handleLocate() {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setNotice(t('map.locationDenied'));
        return;
      }
      const position = await Promise.race([
        Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
        new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), LOCATION_TIMEOUT_MS)),
      ]);
      const { latitude, longitude } = position.coords;
      setHasLocation(true);
      if (!isInCapeVerde(latitude, longitude)) {
        setNotice(t('map.outsideCapeVerde'));
        mapRef.current?.animateToRegion(CAPE_VERDE, 600);
        return;
      }
      mapRef.current?.animateToRegion({ latitude, longitude, latitudeDelta: 0.3, longitudeDelta: 0.3 }, 800);
    } catch {
      setNotice(t('map.locationUnavailable'));
    }
  }

  return (
    <View style={styles.root}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={CAPE_VERDE}
        onMapReady={() => setIsMapReady(true)}
        onPress={(event) => {
          if (event.nativeEvent.action !== 'marker-press') setSelected(null);
        }}
        userInterfaceStyle="dark"
        showsUserLocation={hasLocation}
        showsPointsOfInterest={false}
        toolbarEnabled={false}>
        {visible.map((place) => {
          const PinIcon = CATEGORY_ICONS[place.category] ?? LeafIcon;
          return (
            <Marker
              key={place.id}
              coordinate={{ latitude: place.latitude, longitude: place.longitude }}
              onPress={() => setSelected(place)}
              tracksViewChanges={tracksMarkers}
              accessibilityLabel={place.name}>
              <View style={[styles.pin, { backgroundColor: categoryColors[place.category] ?? colors.accent }]}>
                <PinIcon size={15} weight="fill" color={colors.overlayLight} />
              </View>
            </Marker>
          );
        })}
      </MapView>

      <View style={[styles.filters, { paddingTop: insets.top + spacing.sm }]} pointerEvents="box-none">
        <FilterChips
          allLabel={t('map.allIslands')}
          options={ISLANDS.map(({ id }) => ({ id, label: id }))}
          selected={island}
          onSelect={(id) => {
            setSelected(null);
            setIsland(id);
          }}
        />
        <FilterChips
          allLabel={t('map.allCategories')}
          options={CATEGORIES.map((id) => ({ id, label: t(`home.category.${id}`), dotColor: categoryColors[id] }))}
          selected={category}
          onSelect={(id) => {
            setSelected(null);
            setCategory(id);
          }}
        />
        <View style={styles.status} pointerEvents="box-none">
          {hasError ? (
            <Pressable style={[styles.pill, styles.pillError]} onPress={retry} accessibilityRole="button">
              <Text style={styles.pillText}>
                {t('common.loadError')} · {t('common.retry')}
              </Text>
            </Pressable>
          ) : (
            <View style={styles.pill}>
              <Text style={styles.pillText}>
                {places === null ? t('map.loading') : t('map.count', { count: visible.length })}
              </Text>
            </View>
          )}
          {notice && (
            <View style={styles.pill}>
              <Text style={styles.pillText}>{notice}</Text>
            </View>
          )}
        </View>
      </View>

      <Pressable
        onPress={handleLocate}
        style={[styles.locate, selected && styles.locateRaised]}
        accessibilityRole="button"
        accessibilityLabel={t('map.locate')}>
        <CrosshairIcon size={22} color={colors.textPrimary} />
      </Pressable>

      {selected && (
        <View style={styles.card}>
          <Image source={{ uri: selected.image_url }} style={styles.photo} />
          <View style={styles.cardBody}>
            <Text style={styles.island}>{selected.island}</Text>
            <Text style={styles.name} numberOfLines={2}>
              {selected.name}
            </Text>
            <View style={styles.meta}>
              <StarIcon size={12} weight="fill" color={colors.accent400} />
              <Text style={styles.metaText}>
                {selected.rating.toFixed(1)} · {t(`home.category.${selected.category}`)}
              </Text>
            </View>
            <View style={styles.actions}>
              <Pressable style={styles.primary} onPress={() => onOpenPlace(selected.id)} accessibilityRole="button">
                <Text style={styles.primaryLabel}>{t('map.details')}</Text>
              </Pressable>
              <Pressable
                style={styles.secondary}
                onPress={() => openDirections(selected.latitude, selected.longitude)}
                accessibilityRole="button"
                accessibilityLabel={t('map.directions')}>
                <NavigationArrowIcon size={16} weight="fill" color={colors.accent} />
              </Pressable>
            </View>
          </View>
          <Pressable
            style={styles.close}
            onPress={() => setSelected(null)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t('map.close')}>
            <XIcon size={14} color={colors.neutral300} />
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  pin: {
    width: 30,
    height: 30,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.overlayLight,
  },
  filters: {
    gap: spacing.sm,
  },
  status: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  pill: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: radii.full,
    backgroundColor: colors.background,
  },
  pillError: {
    borderWidth: 1,
    borderColor: colors.danger,
  },
  pillText: {
    fontFamily: fonts.bodyMedium,
    fontSize: type.caption.size,
    color: colors.textPrimary,
  },
  locate: {
    position: 'absolute',
    right: spacing.md,
    bottom: spacing.xl,
    width: 46,
    height: 46,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  locateRaised: {
    bottom: 184,
  },
  card: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.xl,
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.sm,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  photo: {
    width: 104,
    height: 120,
    borderRadius: radii.md,
    backgroundColor: colors.backgroundElevated,
  },
  cardBody: {
    flex: 1,
    justifyContent: 'center',
    gap: 3,
  },
  island: {
    fontFamily: fonts.bodyBold,
    fontSize: type.eyebrow.size,
    letterSpacing: 1,
    color: colors.accent,
    textTransform: 'uppercase',
  },
  name: {
    marginRight: spacing.lg,
    fontFamily: fonts.bodySemiBold,
    fontSize: type.body.size,
    lineHeight: type.body.lineHeight,
    color: colors.textPrimary,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontFamily: fonts.body,
    fontSize: type.caption.size,
    color: colors.textSecondary,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  primary: {
    flex: 1,
    height: 38,
    borderRadius: radii.full,
    borderWidth: 1.5,
    borderColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: type.footnote.size,
    color: colors.accent,
  },
  secondary: {
    width: 38,
    height: 38,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.chipBackground,
  },
  close: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
  },
});
