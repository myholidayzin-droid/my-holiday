import React, { useCallback, useEffect, useState } from 'react';
import { BackHandler, Image, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView, initialWindowMetrics } from 'react-native-safe-area-context';
import * as LocalAuthentication from 'expo-local-authentication';
import { AppProvider, TabId, useApp } from './src/state/AppContext';
import { AUTH_SCREENS, OnboardingScreen, SplashScreen, STACK_SCREENS, TAB_SCREENS } from './src/screens';
import { LOGO } from './src/data/catalog';
import { Button, ICONS } from './src/components/ui';
import { C, S } from './src/theme';
import { TKey } from './src/i18n';

export default function App() {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <AppProvider>
        <Shell />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const TABS: { id: TabId; icon: string; label: TKey }[] = [
  { id: 'home', icon: ICONS.home, label: 'home' },
  { id: 'explore', icon: ICONS.explore, label: 'explore' },
  { id: 'holidays', icon: ICONS.holidays, label: 'myHolidays' },
  { id: 'membership', icon: ICONS.card, label: 'membership' },
  { id: 'profile', icon: ICONS.profile, label: 'profile' },
];

function Shell() {
  const { phase, tab, setTab, stack, goBack, t, appLocked, setAppLocked, signOut } = useApp();
  const [unlocking, setUnlocking] = useState(false);

  const promptBiometric = useCallback(async () => {
    setUnlocking(true);
    try {
      const res = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Unlock My Holidayz',
        cancelLabel: 'Cancel',
      });
      if (res.success) setAppLocked(false);
    } finally {
      setUnlocking(false);
    }
  }, [setAppLocked]);

  useEffect(() => {
    if (phase === 'app' && appLocked) {
      void promptBiometric();
    }
  }, [phase, appLocked, promptBiometric]);

  // Android hardware back button walks the in-app stack before leaving the app
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => goBack());
    return () => sub.remove();
  }, [goBack]);

  if (phase === 'splash') return <SplashScreen />;

  if (phase === 'app' && appLocked) {
    return (
      <View style={{ flex: 1, backgroundColor: C.primaryDark, justifyContent: 'center', alignItems: 'center', padding: 28, gap: 18 }}>
        <View style={{ backgroundColor: C.white, borderRadius: 20, paddingHorizontal: 20, paddingVertical: 12 }}>
          <Image source={LOGO} style={{ width: 170, height: 52 }} resizeMode="contain" />
        </View>
        <Text style={[S.h1, { color: C.white, textAlign: 'center' }]}>{ICONS.lock} App locked</Text>
        <Text style={[S.body, { color: '#DCFCE7', textAlign: 'center' }]}>Verify with your fingerprint or device screen lock to continue.</Text>
        <View style={{ alignSelf: 'stretch', gap: 10, marginTop: 8 }}>
          <Button title="Unlock My Holidayz" loading={unlocking} onPress={() => void promptBiometric()} />
          <Button title="Sign out" variant="ghost" onPress={() => void signOut()} />
        </View>
      </View>
    );
  }

  const top = stack[stack.length - 1];
  const registry = phase === 'auth' ? AUTH_SCREENS : STACK_SCREENS;
  const Root: React.ComponentType<{ params?: any }> = phase === 'onboarding' ? OnboardingScreen : phase === 'auth' ? AUTH_SCREENS.Login : TAB_SCREENS[tab];
  // Every screen in the stack stays mounted (lower ones hidden) so going back keeps form state, scroll and filters.
  const layers = [{ key: `${phase}-${tab}`, C: Root, params: undefined as any }, ...stack.filter((r) => registry[r.name]).map((r) => ({ key: r.key, C: registry[r.name], params: r.params }))];

  const showTabs = phase === 'app' && !top;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <SafeAreaView edges={['top']} style={{ backgroundColor: C.primaryDark }} />
      <View style={{ flex: 1 }}>
        {layers.map((l, i) => (
          <View key={l.key} style={i === layers.length - 1 ? styles.layer : styles.hidden}>
            <l.C params={l.params} />
          </View>
        ))}
      </View>
      <SafeAreaView edges={['bottom']} style={{ backgroundColor: C.white }}>
        {showTabs ? (
          <View style={styles.tabBar}>
            {TABS.map((x) => {
              const active = tab === x.id;
              return (
                <TouchableOpacity key={x.id} onPress={() => setTab(x.id)} style={styles.tabItem} accessibilityRole="tab" accessibilityState={{ selected: active }}>
                  <View style={[styles.tabIconWrap, active && { backgroundColor: C.primarySoft }]}>
                    <Text style={[styles.tabIcon, !active && { opacity: 0.55 }]}>{x.icon}</Text>
                  </View>
                  <Text style={[styles.tabLabel, active && { color: C.primary }]} numberOfLines={1}>
                    {t(x.label)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : null}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  layer: { flex: 1 },
  hidden: { display: 'none' },
  tabBar: { flexDirection: 'row', backgroundColor: C.white, borderTopWidth: 1, borderTopColor: C.border, paddingTop: 6, paddingBottom: 4 },
  tabItem: { flex: 1, alignItems: 'center', gap: 2 },
  tabIconWrap: { paddingHorizontal: 14, paddingVertical: 3, borderRadius: 999 },
  tabIcon: { fontSize: 18 },
  tabLabel: { fontSize: 10.5, fontWeight: '800', color: C.muted },
});
