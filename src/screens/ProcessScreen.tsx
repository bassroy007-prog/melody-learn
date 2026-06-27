import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { Colors } from '../constants/Colors';
import WaveBar from '../components/WaveBar';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const STEPS = [
  { icon: 'scan-outline' as const, label: 'Reading text from page', sub: 'ML Kit OCR complete' },
  { icon: 'musical-notes-outline' as const, label: 'AI writing melody songs…', sub: 'GPT-4o creating Twinkle-style lyrics' },
  { icon: 'hardware-chip-outline' as const, label: 'Building quiz + summary', sub: '5 questions with hints' },
  { icon: 'volume-high-outline' as const, label: 'Preparing voice engine', sub: 'Initialising melody playback' },
];

const TIMINGS = [0, 1800, 3000, 3900];

export default function ProcessScreen() {
  const nav = useNavigation<Nav>();
  const [done, setDone] = useState<Set<number>>(new Set([0]));
  const [active, setActive] = useState(1);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const pulseLoop = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    pulseLoop.current = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.07, duration: 600, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      ])
    );
    pulseLoop.current.start();

    const timers: ReturnType<typeof setTimeout>[] = [];
    [[1800, 1], [3000, 2], [3900, 3]].forEach(([delay, step]) => {
      timers.push(
        setTimeout(() => {
          setDone(prev => new Set([...prev, step]));
          if (step < 3) setActive(step + 1);
        }, delay)
      );
    });
    timers.push(
      setTimeout(() => {
        nav.replace('MainTabs', { screen: 'Learn' });
      }, 4700)
    );
    return () => {
      timers.forEach(clearTimeout);
      pulseLoop.current?.stop();
    };
  }, []);

  return (
    <SafeAreaView style={s.safe}>
      {/* Gradient hero */}
      <LinearGradient
        colors={['#5B4FE9', '#7C6CF0']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={s.heroBg}
      >
        <Animated.View style={[s.mascotWrap, { transform: [{ scale: pulseAnim }] }]}>
          <Text style={s.mascot}>🧑‍🏫</Text>
        </Animated.View>
        <View style={s.bubble}>
          <Text style={s.bubbleTxt}>Turning your lesson into music! 🎶</Text>
        </View>
      </LinearGradient>

      {/* Steps */}
      <View style={s.content}>
        <Text style={s.stepsTitle}>Processing…</Text>
        <View style={s.steps}>
          {STEPS.map((step, i) => {
            const isDone = done.has(i);
            const isActive = active === i && !isDone;
            return (
              <View
                key={i}
                style={[s.step, isDone ? s.stepDone : isActive ? s.stepActive : s.stepIdle]}
              >
                <View style={[s.stepIcon, isDone ? s.siDone : isActive ? s.siActive : s.siIdle]}>
                  <Ionicons
                    name={isDone ? 'checkmark' : step.icon}
                    size={17}
                    color={isDone ? Colors.teal : isActive ? Colors.purple : Colors.textTertiary}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[s.stepLabel, isDone ? s.slDone : isActive ? s.slActive : s.slIdle]}>
                    {step.label}
                  </Text>
                  <Text style={s.stepSub}>{step.sub}</Text>
                </View>
                {isDone && <Ionicons name="checkmark-circle" size={20} color={Colors.teal} />}
                {isActive && <View style={s.activeDot} />}
              </View>
            );
          })}
        </View>

        {/* Wave bars */}
        <View style={s.waveRow}>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <WaveBar key={i} index={i} color={Colors.purple} />
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg },

  // Gradient hero
  heroBg: {
    paddingTop: 36, paddingBottom: 30,
    alignItems: 'center', gap: 16,
    borderBottomLeftRadius: 32, borderBottomRightRadius: 32,
  },
  mascotWrap: {
    width: 96, height: 96, borderRadius: 48,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center', justifyContent: 'center',
  },
  mascot: { fontSize: 52 },
  bubble: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
    paddingHorizontal: 20, paddingVertical: 11,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)',
  },
  bubbleTxt: { fontSize: 13, fontWeight: '700', color: '#fff', textAlign: 'center', lineHeight: 20 },

  // Steps section
  content: { flex: 1, paddingHorizontal: 22, paddingTop: 22 },
  stepsTitle: {
    fontSize: 11, fontWeight: '800',
    color: Colors.textTertiary,
    textTransform: 'uppercase', letterSpacing: 0.8,
    marginBottom: 14,
  },
  steps: { width: '100%' },
  step: {
    flexDirection: 'row', alignItems: 'center', gap: 13,
    padding: 14, borderRadius: 16, marginBottom: 10, borderWidth: 1,
  },
  stepDone: { backgroundColor: Colors.tealLight, borderColor: `${Colors.teal}40` },
  stepActive: { backgroundColor: Colors.purpleLight, borderColor: `${Colors.purple}40` },
  stepIdle: { backgroundColor: Colors.bgSecondary, borderColor: Colors.borderTertiary },
  stepIcon: {
    width: 36, height: 36, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  siDone: { backgroundColor: `${Colors.teal}22` },
  siActive: { backgroundColor: `${Colors.purple}22` },
  siIdle: { backgroundColor: Colors.bgSecondary, borderWidth: 1, borderColor: Colors.borderTertiary },
  stepLabel: { fontWeight: '800', fontSize: 13 },
  slDone: { color: Colors.tealDark },
  slActive: { color: Colors.purple },
  slIdle: { color: Colors.textSecondary },
  stepSub: { fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
  activeDot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: Colors.purple, opacity: 0.7,
  },

  waveRow: {
    flexDirection: 'row', gap: 4,
    alignItems: 'flex-end', justifyContent: 'center',
    marginTop: 22, height: 30,
  },
});
