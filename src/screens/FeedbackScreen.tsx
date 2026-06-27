import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { Colors } from '../constants/Colors';
import ConfettiPiece from '../components/ConfettiPiece';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const METRICS = [
  { label: 'Accuracy', value: '82%', pct: 82, color: Colors.teal, light: Colors.tealLight, icon: '🎯' },
  { label: 'Fluency',  value: '78%', pct: 78, color: Colors.amber, light: Colors.amberLight, icon: '🎵' },
  { label: 'Confidence', value: '85%', pct: 85, color: Colors.purple, light: Colors.purpleLight, icon: '💪' },
];

const GOOD_WORDS = ['plants', 'photosynthesis', 'sunlight'];
const BAD_WORDS  = ['chloroplasts'];

export default function FeedbackScreen() {
  const nav = useNavigation<Nav>();
  const popAnim  = useRef(new Animated.Value(0)).current;
  const barAnims = useRef(METRICS.map(() => new Animated.Value(0))).current;
  const [confetti, setConfetti] = useState<
    { x: number; color: string; delay: number; size: number }[]
  >([]);

  useEffect(() => {
    Animated.spring(popAnim, {
      toValue: 1, useNativeDriver: true, tension: 80, friction: 6,
    }).start();
    Animated.stagger(150, barAnims.map(a =>
      Animated.timing(a, { toValue: 1, duration: 800, useNativeDriver: false })
    )).start();
    const cols = [Colors.purple, Colors.teal, Colors.amber, Colors.coral, Colors.pink];
    setConfetti(
      Array.from({ length: 28 }, (_, i) => ({
        x: Math.random() * 360,
        color: cols[i % cols.length],
        delay: Math.random() * 600,
        size: 6 + Math.random() * 8,
      }))
    );
  }, []);

  return (
    <SafeAreaView style={s.safe}>
      {/* Confetti overlay */}
      <View style={s.confLayer} pointerEvents="none">
        {confetti.map((c, i) => (
          <ConfettiPiece key={i} x={c.x} color={c.color} delay={c.delay} size={c.size} round={i % 2 === 0} />
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── HERO ──────────────────────────────────────────── */}
        <LinearGradient
          colors={['#5B4FE9', '#7C6CF0', '#A89AF8']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={s.hero}
        >
          <Animated.Text style={[s.heroEmoji, { transform: [{ scale: popAnim }] }]}>🎉</Animated.Text>
          <Text style={s.heroTitle}>Amazing work!</Text>
          <Text style={s.heroSub}>You nailed this lesson</Text>

          {/* Stars */}
          <View style={s.starsRow}>
            {[1, 2, 3, 4, 5].map(n => (
              <Text key={n} style={[s.star, n > 4 && s.starDim]}>{n <= 4 ? '⭐' : '✩'}</Text>
            ))}
          </View>
          <View style={s.scorePill}>
            <Text style={s.scoreTxt}>4 / 5 stars</Text>
          </View>
        </LinearGradient>

        {/* ── CONTENT ───────────────────────────────────────── */}
        <View style={s.content}>

          {/* Metric cards */}
          <View style={s.metricsRow}>
            {METRICS.map((m, i) => (
              <View key={i} style={[s.metCard, { backgroundColor: m.light }]}>
                <Text style={s.metIcon}>{m.icon}</Text>
                <Text style={[s.metValue, { color: m.color }]}>{m.value}</Text>
                <Text style={s.metLabel}>{m.label}</Text>
                <View style={s.metBar}>
                  <Animated.View style={[
                    s.metBarFill,
                    {
                      width: barAnims[i].interpolate({
                        inputRange: [0, 1], outputRange: ['0%', `${m.pct}%`],
                      }) as any,
                      backgroundColor: m.color,
                    },
                  ]} />
                </View>
              </View>
            ))}
          </View>

          {/* Word breakdown */}
          <Text style={s.sectionTitle}>Word breakdown</Text>
          <View style={s.wordsRow}>
            <View style={[s.wordsCard, { backgroundColor: Colors.tealLight }]}>
              <View style={s.wordsHead}>
                <Text style={s.wordsHeadIcon}>✅</Text>
                <Text style={[s.wordsHeadTxt, { color: Colors.tealDark }]}>Well done</Text>
              </View>
              <View style={s.badgeWrap}>
                {GOOD_WORDS.map(w => (
                  <View key={w} style={[s.badge, { backgroundColor: 'rgba(16,185,129,0.18)' }]}>
                    <Text style={[s.badgeTxt, { color: Colors.tealDark }]}>{w}</Text>
                  </View>
                ))}
              </View>
            </View>
            <View style={[s.wordsCard, { backgroundColor: Colors.coralLight }]}>
              <View style={s.wordsHead}>
                <Text style={s.wordsHeadIcon}>📝</Text>
                <Text style={[s.wordsHeadTxt, { color: Colors.coralDark }]}>Practice</Text>
              </View>
              <View style={s.badgeWrap}>
                {BAD_WORDS.map(w => (
                  <View key={w} style={[s.badge, { backgroundColor: 'rgba(244,63,94,0.18)' }]}>
                    <Text style={[s.badgeTxt, { color: Colors.coralDark }]}>{w}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          {/* Actions */}
          <View style={s.btnRow}>
            <TouchableOpacity
              style={[s.btn, s.btnSurface]}
              onPress={() => nav.navigate('MainTabs', { screen: 'Practice' })}
            >
              <Ionicons name="repeat" size={16} color={Colors.textPrimary} />
              <Text style={s.btnTxtD}>Retry</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[s.btn, s.btnPrimary]} onPress={() => nav.navigate('Quiz')}>
              <Ionicons name="help-circle-outline" size={16} color="#fff" />
              <Text style={s.btnTxtW}>Take Quiz</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={s.shareBtn} onPress={() => nav.navigate('Share')}>
            <Ionicons name="share-social-outline" size={15} color={Colors.purple} />
            <Text style={s.shareTxt}>Share this moment ❤️</Text>
          </TouchableOpacity>

        </View>
        <View style={{ height: 28 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg },
  confLayer: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 10 },

  // Hero
  hero: {
    paddingTop: 40,
    paddingBottom: 30,
    alignItems: 'center',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  heroEmoji: { fontSize: 70, marginBottom: 12 },
  heroTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: -0.5,
    marginBottom: 5,
  },
  heroSub: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '600',
    marginBottom: 20,
  },
  starsRow: { flexDirection: 'row', gap: 7, marginBottom: 12 },
  star: { fontSize: 30 },
  starDim: { opacity: 0.35 },
  scorePill: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  scoreTxt: { fontSize: 13, fontWeight: '800', color: '#fff' },

  // Content
  content: { paddingHorizontal: 20, paddingTop: 22 },

  // Metrics
  metricsRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  metCard: {
    flex: 1,
    borderRadius: 18,
    padding: 14,
    alignItems: 'center',
    gap: 4,
  },
  metIcon: { fontSize: 22, marginBottom: 2 },
  metValue: { fontSize: 19, fontWeight: '900', letterSpacing: -0.5 },
  metLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textSecondary,
    letterSpacing: 0.2,
    textTransform: 'uppercase',
  },
  metBar: {
    width: '100%',
    height: 4,
    backgroundColor: 'rgba(0,0,0,0.08)',
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 5,
  },
  metBarFill: { height: '100%', borderRadius: 2 },

  // Word breakdown
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.2,
    marginBottom: 12,
  },
  wordsRow: { flexDirection: 'row', gap: 10, marginBottom: 22 },
  wordsCard: { flex: 1, borderRadius: 16, padding: 14 },
  wordsHead: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  wordsHeadIcon: { fontSize: 14 },
  wordsHeadTxt: { fontSize: 12, fontWeight: '800' },
  badgeWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  badge: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  badgeTxt: { fontSize: 12, fontWeight: '700' },

  // Actions
  btnRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  btn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 14,
    borderRadius: 16,
  },
  btnPrimary: { backgroundColor: Colors.purple },
  btnSurface: {
    backgroundColor: Colors.bgSecondary,
    borderWidth: 1.5,
    borderColor: Colors.borderTertiary,
  },
  btnTxtW: { color: '#fff', fontSize: 13, fontWeight: '800' },
  btnTxtD: { color: Colors.textPrimary, fontSize: 13, fontWeight: '800' },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: Colors.purpleLight,
    borderRadius: 16,
    paddingVertical: 14,
  },
  shareTxt: { color: Colors.purple, fontSize: 13, fontWeight: '800' },
});
