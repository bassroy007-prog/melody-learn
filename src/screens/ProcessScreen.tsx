import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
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
      <View style={s.content}>
        <View style={s.mascotRow}>
          <Animated.Text style={[s.mascot, { transform: [{ scale: pulseAnim }] }]}>🧑‍🏫</Animated.Text>
          <View style={s.bubble}>
            <Text style={s.bubbleTxt}>Turning your lesson into music! 🎶</Text>
          </View>
        </View>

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
                {isDone && <Ionicons name="checkmark-circle" size={18} color={Colors.teal} />}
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
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22 },
  mascotRow: { alignItems: 'center', gap: 9, marginBottom: 28 },
  mascot: { fontSize: 54 },
  bubble: { backgroundColor: Colors.bgSecondary, borderRadius: 14, paddingHorizontal: 15, paddingVertical: 10, maxWidth: 260 },
  bubbleTxt: { fontSize: 12, fontWeight: '600', color: Colors.textPrimary, textAlign: 'center', lineHeight: 18 },
  steps: { width: '100%' },
  step: { flexDirection: 'row', alignItems: 'center', gap: 13, padding: 13, borderRadius: 16, marginBottom: 9, borderWidth: 0.5 },
  stepDone: { backgroundColor: Colors.tealLight, borderColor: 'rgba(29,158,117,0.25)' },
  stepActive: { backgroundColor: Colors.purpleLight, borderColor: 'rgba(124,111,224,0.3)' },
  stepIdle: { backgroundColor: Colors.bgSecondary, borderColor: Colors.borderTertiary },
  stepIcon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  siDone: { backgroundColor: 'rgba(29,158,117,0.2)' },
  siActive: { backgroundColor: 'rgba(124,111,224,0.2)' },
  siIdle: { backgroundColor: Colors.bgSecondary, borderWidth: 0.5, borderColor: Colors.borderTertiary },
  stepLabel: { fontWeight: '800', fontSize: 13 },
  slDone: { color: Colors.teal },
  slActive: { color: Colors.purple },
  slIdle: { color: Colors.textSecondary },
  stepSub: { fontSize: 11, color: Colors.textSecondary, marginTop: 1 },
  waveRow: { flexDirection: 'row', gap: 4, alignItems: 'flex-end', marginTop: 28, height: 28 },
  waveBar: { width: 4, borderRadius: 2, backgroundColor: Colors.purple },
});
