import React, { useEffect, useState } from 'react';
import { AccessibilityInfo, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { ScaninLogo } from '@/components/ScaninLogo';

const STRONG_EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
const SWEEP_EASE = Easing.bezier(0.65, 0, 0.35, 1);

interface LaunchOverlayProps {
  ready: boolean;
}

export function LaunchOverlay({ ready }: LaunchOverlayProps) {
  const [visible, setVisible] = useState(true);
  const [exiting, setExiting] = useState(false);

  const overlayOpacity = useSharedValue(1);
  const overlayScale = useSharedValue(1);
  const logoOpacity = useSharedValue(0);
  const logoScale = useSharedValue(0.92);
  const textOpacity = useSharedValue(0);
  const textTranslateY = useSharedValue(10);
  const sweepY = useSharedValue(-42);
  const sweepOpacity = useSharedValue(0);

  useEffect(() => {
    if (!ready) return;

    let cancelled = false;
    let exitTimer: ReturnType<typeof setTimeout> | undefined;
    const finish = () => {
      if (!cancelled) setVisible(false);
    };

    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduceMotion) => {
        if (cancelled) return;

        if (reduceMotion) {
          logoOpacity.value = 1;
          logoScale.value = 1;
          textOpacity.value = 1;
          textTranslateY.value = 0;
          overlayOpacity.value = withDelay(
            220,
            withTiming(0, { duration: 180 }, (finished) => {
              if (finished) runOnJS(finish)();
            })
          );
          return;
        }

        // Logo masuk cepat dan presisi (tidak dari scale 0)
        logoOpacity.value = withTiming(1, { duration: 280, easing: STRONG_EASE_OUT });
        logoScale.value = withTiming(1, { duration: 360, easing: STRONG_EASE_OUT });

        // Garis pindai biru melintas halus satu kali di atas simbol
        sweepOpacity.value = withDelay(
          160,
          withSequence(
            withTiming(0.9, { duration: 120 }),
            withTiming(0.9, { duration: 280 }),
            withTiming(0, { duration: 140 })
          )
        );
        sweepY.value = withDelay(
          160,
          withTiming(42, { duration: 500, easing: SWEEP_EASE })
        );

        // Wordmark & subtitle muncul halus tepat setelah logo mapan
        textOpacity.value = withDelay(
          140,
          withTiming(1, { duration: 280, easing: STRONG_EASE_OUT })
        );
        textTranslateY.value = withDelay(
          140,
          withTiming(0, { duration: 300, easing: STRONG_EASE_OUT })
        );

        // Tutup overlay cepat agar Beranda langsung siap dipakai (< 1,1 detik)
        exitTimer = setTimeout(() => {
          if (cancelled) return;
          setExiting(true);
          overlayScale.value = withTiming(1.03, { duration: 260, easing: STRONG_EASE_OUT });
          overlayOpacity.value = withTiming(
            0,
            { duration: 260, easing: STRONG_EASE_OUT },
            (finished) => {
              if (finished) runOnJS(finish)();
            }
          );
        }, 780);
      });

    return () => {
      cancelled = true;
      if (exitTimer) clearTimeout(exitTimer);
    };
  }, [
    ready,
    logoOpacity,
    logoScale,
    overlayOpacity,
    overlayScale,
    sweepOpacity,
    sweepY,
    textOpacity,
    textTranslateY,
  ]);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
    transform: [{ scale: overlayScale.value }],
  }));

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const sweepStyle = useAnimatedStyle(() => ({
    opacity: sweepOpacity.value,
    transform: [{ translateY: sweepY.value }],
  }));

  const textStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
    transform: [{ translateY: textTranslateY.value }],
  }));

  if (!visible) return null;

  return (
    <Animated.View
      pointerEvents={exiting ? 'none' : 'auto'}
      style={[StyleSheet.absoluteFill, containerStyle, styles.backdrop]}
      importantForAccessibility="no-hide-descendants"
    >
      {/* Subtle geometric corner watermark for paper-desk depth */}
      <View style={styles.watermarkTop} pointerEvents="none">
        <ScaninLogo size={220} variant="watermark" color="#FFFFFF" />
      </View>

      <View style={styles.center}>
        <Animated.View style={[styles.logoBox, logoStyle]}>
          <ScaninLogo size={88} variant="tile" />
          <Animated.View style={[styles.sweepLine, sweepStyle]} pointerEvents="none" />
        </Animated.View>

        <Animated.View style={[styles.textGroup, textStyle]}>
          <Text className="font-bold text-[30px] leading-9 tracking-tight text-[#F9F7F7]">
            Scanin
          </Text>
          <View className="mt-2 rounded-badge px-3 py-1" style={styles.pill}>
            <Text className="font-medium text-[12px] text-[#DBE2EF]">
              Offline • Tanpa Iklan • Tanpa Watermark
            </Text>
          </View>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    backgroundColor: '#112D4E',
    zIndex: 999,
    elevation: 999,
  },
  watermarkTop: {
    position: 'absolute',
    right: -68,
    bottom: -56,
    opacity: 0.45,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  logoBox: {
    width: 100,
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 28,
    backgroundColor: 'rgba(91, 142, 201, 0.14)',
    overflow: 'hidden',
  },
  sweepLine: {
    position: 'absolute',
    left: 10,
    right: 10,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#93C5FD',
  },
  textGroup: {
    marginTop: 18,
    alignItems: 'center',
  },
  pill: {
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
  },
});
