import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Image, Linking, NativeScrollEvent, NativeSyntheticEvent, ScrollView, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { useApp } from '../state/AppContext';
import { C, S } from '../theme';
import { IMG, LOGO } from '../data/catalog';
import { Button } from '../components/ui';
import { APP_VERSION, checkConnectivity, compareVersions, DEFAULT_APK_URL, fetchAppConfig } from '../lib/api';
import { getLocal, setLocal } from '../lib/store';

type SplashState = 'loading' | 'offline' | 'force-update';

export function SplashScreen() {
  const { setPhase, restoreSession, setAppConfig, appConfig } = useApp();
  const scale = useRef(new Animated.Value(0.7)).current;
  const fade = useRef(new Animated.Value(0)).current;
  const [state, setState] = useState<SplashState>('loading');
  const [step, setStep] = useState('Starting up…');

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, friction: 5, useNativeDriver: true }),
      Animated.timing(fade, { toValue: 1, duration: 700, useNativeDriver: true }),
    ]).start();
    boot(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const boot = async (skipNetwork: boolean) => {
    setState('loading');
    const started = Date.now();
    if (!skipNetwork) {
      setStep('Checking internet connection…');
      const online = await checkConnectivity();
      if (!online) {
        setState('offline');
        return;
      }
      setStep('Checking for app updates…');
      const cfg = await fetchAppConfig();
      setAppConfig(cfg);
      if (cfg?.minVersion && compareVersions(APP_VERSION, cfg.minVersion) < 0) {
        setState('force-update');
        return;
      }
    }
    setStep('Verifying your session…');
    const hasSession = await restoreSession();
    const onboarded = await getLocal<boolean>('onboarded', false);
    const wait = Math.max(0, 1300 - (Date.now() - started));
    setTimeout(() => setPhase(hasSession ? 'app' : onboarded ? 'auth' : 'onboarding'), wait);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.primaryDark, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <Animated.View style={{ transform: [{ scale }], opacity: fade, alignItems: 'center', gap: 14 }}>
        <View style={{ backgroundColor: C.white, borderRadius: 24, paddingHorizontal: 22, paddingVertical: 14 }}>
          <Image source={LOGO} style={{ width: 200, height: 61 }} resizeMode="contain" />
        </View>
        <Text style={{ color: '#DCFCE7', fontSize: 14, fontWeight: '700', letterSpacing: 0.5, textAlign: 'center' }}>Your Holidays. Your World. Your Membership.</Text>
      </Animated.View>

      <View style={{ position: 'absolute', bottom: 48, left: 24, right: 24, alignItems: 'center', gap: 12 }}>
        {state === 'loading' && (
          <>
            <ActivityIndicator color={C.white} />
            <Text style={{ color: '#BBF7D0', fontSize: 12 }}>{step}</Text>
          </>
        )}
        {state === 'offline' && (
          <View style={{ backgroundColor: C.white, borderRadius: 16, padding: 16, gap: 10, alignSelf: 'stretch' }}>
            <Text style={S.h3}>You’re offline</Text>
            <Text style={S.body}>We couldn’t reach the internet. Check your connection and try again, or continue with the details saved on this device.</Text>
            <Button title="Try again" onPress={() => boot(false)} />
            <Button title="Continue offline" variant="outline" onPress={() => boot(true)} />
          </View>
        )}
        {state === 'force-update' && (
          <View style={{ backgroundColor: C.white, borderRadius: 16, padding: 16, gap: 10, alignSelf: 'stretch' }}>
            <Text style={S.h3}>Update required</Text>
            <Text style={S.body}>
              This version (v{APP_VERSION}) is no longer supported. Please install the latest version (v{appConfig?.latestVersion}) to continue.
            </Text>
            <Button title="Download latest app" onPress={() => Linking.openURL(appConfig?.apkUrl || DEFAULT_APK_URL)} />
          </View>
        )}
        <Text style={{ color: '#86EFAC', fontSize: 10 }}>v{APP_VERSION}</Text>
      </View>
    </View>
  );
}

const SLIDES = [
  {
    image: IMG.overwater,
    title: 'Explore destinations',
    body: 'Discover domestic and international holiday destinations, partner resorts and travel experiences curated for members.',
  },
  {
    image: IMG.heritage,
    title: 'Membership benefits',
    body: 'Access exclusive holiday privileges, view your membership details and entitlements, and unlock member-only offers.',
  },
  {
    image: IMG.coorg,
    title: 'Easy holiday booking',
    body: 'Submit holiday booking requests in a few taps, track confirmations and manage all your upcoming holidays.',
  },
  {
    image: IMG.beach,
    title: 'Let’s get started',
    body: 'Log in to your existing account or register as a new member to begin your holiday journey.',
  },
];

export function OnboardingScreen() {
  const { setPhase, navigate, t } = useApp();
  const { width } = useWindowDimensions();
  const ref = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [index, setIndex] = useState(0);

  const go = (i: number) => {
    const next = Math.max(0, Math.min(SLIDES.length - 1, i));
    ref.current?.scrollTo({ x: next * width, animated: true });
    setIndex(next);
  };
  const finish = async (then?: 'Register') => {
    await setLocal('onboarded', true);
    setPhase('auth');
    if (then) navigate(then);
  };
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
  const last = index === SLIDES.length - 1;

  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      <View style={[S.between, { paddingHorizontal: 16, paddingVertical: 10 }]}>
        <Image source={LOGO} style={{ width: 110, height: 34 }} resizeMode="contain" />
        {!last && (
          <TouchableOpacity onPress={() => finish()} hitSlop={10}>
            <Text style={S.link}>{t('skip')}</Text>
          </TouchableOpacity>
        )}
      </View>
      <ScrollView ref={ref} horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={onScroll} style={{ flex: 1 }}>
        {SLIDES.map((s, i) => (
          <View key={i} style={{ width, paddingHorizontal: 20, gap: 18 }}>
            <Image source={s.image} style={{ width: width - 40, height: width * 0.95, borderRadius: 28 }} resizeMode="cover" />
            <Text style={[S.h1, { fontSize: 26 }]}>{s.title}</Text>
            <Text style={[S.body, { fontSize: 15, lineHeight: 22 }]}>{s.body}</Text>
          </View>
        ))}
      </ScrollView>
      <View style={{ padding: 20, gap: 16 }}>
        <View style={[S.row, { justifyContent: 'center' }]}>
          {SLIDES.map((_, i) => (
            <View key={i} style={{ height: 8, width: i === index ? 24 : 8, borderRadius: 4, backgroundColor: i === index ? C.primary : '#D1D5DB' }} />
          ))}
        </View>
        {last ? (
          <View style={{ gap: 10 }}>
            <Button title={`${t('getStarted')} – ${t('login')}`} onPress={() => finish()} />
            <Button title={t('register')} variant="secondary" onPress={() => finish('Register')} />
          </View>
        ) : (
          <View style={S.row}>
            <Button title={t('back')} variant="outline" onPress={() => go(index - 1)} disabled={index === 0} style={{ flex: 1 }} />
            <Button title={t('next')} onPress={() => go(index + 1)} style={{ flex: 2 }} />
          </View>
        )}
      </View>
    </View>
  );
}
