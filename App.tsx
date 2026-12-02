import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { I18nextProvider } from 'react-i18next';
import { StyleSheet } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useAuth } from './features/auth/useAuth';
import { LanguageSelectionModal } from './components/LanguageSelectionModal';
import { useAppLanguage } from './hooks/useAppLanguage';
import { useOnboardingSelections } from './hooks/useOnboardingSelections';
import i18n from './i18n';
import { IslandsScreen } from './screens/IslandsScreen';
import { LoginScreen } from './screens/LoginScreen';
import { MainShell } from './screens/MainShell';
import { SignupScreen } from './screens/SignupScreen';
import { WelcomeScreen } from './screens/WelcomeScreen';
import type { IslandSelection } from './types/onboarding';

type AuthScreen = 'login' | 'signup';
type OnboardingStep = 'welcome' | 'islands';

export default function App() {
  const { isReady: isLanguageReady, hasSelectedLanguage, language, setLanguage } = useAppLanguage();
  const { isReady: isAuthReady, isAuthenticated, login, register } = useAuth();
  const { isReady: isOnboardingReady, hasCompletedOnboarding, selections, complete } = useOnboardingSelections();
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  const [authScreen, setAuthScreen] = useState<AuthScreen>('login');
  const [onboardingStep, setOnboardingStep] = useState<OnboardingStep>('welcome');
  const [pendingInterests, setPendingInterests] = useState<string[]>([]);

  const isReady = isLanguageReady && isAuthReady && isOnboardingReady && fontsLoaded;

  if (!isReady) {
    return null;
  }

  function finishIslands(islandSelection: IslandSelection | null) {
    complete({ interests: pendingInterests, islands: islandSelection });
  }

  function renderContent() {
    if (!hasSelectedLanguage) {
      return <LanguageSelectionModal initialLanguage={language} onConfirm={setLanguage} />;
    }

    if (!isAuthenticated) {
      return authScreen === 'login' ? (
        <LoginScreen onLogin={login} onGoToSignup={() => setAuthScreen('signup')} />
      ) : (
        <SignupScreen onSignup={register} onGoToLogin={() => setAuthScreen('login')} />
      );
    }

    if (!hasCompletedOnboarding) {
      return onboardingStep === 'welcome' ? (
        <WelcomeScreen
          onContinue={(interests) => {
            setPendingInterests(interests);
            setOnboardingStep('islands');
          }}
          onSkip={() => {
            setPendingInterests([]);
            setOnboardingStep('islands');
          }}
        />
      ) : (
        <IslandsScreen onContinue={finishIslands} onSkip={() => finishIslands(null)} />
      );
    }

    return <MainShell selections={selections} />;
  }

  // A distinct key per stage forces React to unmount/remount this wrapper
  // across stage changes, which is what actually triggers Reanimated's
  // entering/exiting — swapping children under a stable parent wouldn't.
  const stageKey = !hasSelectedLanguage
    ? 'lang'
    : !isAuthenticated
      ? 'auth'
      : !hasCompletedOnboarding
        ? 'onboarding'
        : 'main';

  return (
    <I18nextProvider i18n={i18n}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <Animated.View
          key={stageKey}
          style={styles.stage}
          entering={FadeIn.duration(300)}
          exiting={FadeOut.duration(150)}>
          {renderContent()}
        </Animated.View>
      </SafeAreaProvider>
    </I18nextProvider>
  );
}

const styles = StyleSheet.create({
  stage: {
    flex: 1,
  },
});
