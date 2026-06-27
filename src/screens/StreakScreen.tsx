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

const BADGES = [
  { icon: 'medal', label: '3 days', earned: true },
  { icon: 'star', label: '7 days', earned: true },
  { icon: 'trophy', label: '14 days', earned: false },
  { icon: 'crown', label: '30 days', earned: false },
];

export default function StreakScreen() {
  const nav = useNavigation<Nav>();
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const [confetti, setConfetti] = useState<{ x: number; color: string; delay: number; size: number }[]>([]);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, { toValue: -10, duration: 550, useNativeDriver: true }),
        Animated.timing(bounceAnim, { toValue: 0, duration: 550, useNativeDriver: true }),
      ])
    ).start();

    Animated.spring(scaleAnim, {
      toValue: 1, useNativeDriver: true, tension: 70, friction: 5,
    }).start();

    const cols = [Colors.amber, Colors.purple, Colors.teal, Colors.coral, Colors.pink];
    setConfetti(
      Array.from({ length: 26 }, (_, i) => ({
        x: Math.random() * 360,
        color: cols[i % cols.length],
        delay: Math.random() * 700,
        size: 6 + Math.random() * 9,
      }))
    );
  }, []);

  return (
    <SafeAreaView style={s.safe}>
      {/* Confetti */}
      <View style={s.confLayer} pointerEvents="none">
        {confetti.map((c, i) => (
          <ConfettiPiece key={i} x={c.x} color={c.color} delay={c.delay} size={c.size} round={i % 2 === 0} />
        ))}
      </View>

      <ScrollView style={s.scroll} showsVerticalScrollIndicator={false} contentContainerStyle={s.scrollContent}>

        {/* Close button */}
        <TouchableOpacity style={s.closeBtn} onPress={() => nav.goBack()}>
          <Ionicons name="close" size={20} color="rgba(255,255,255,0.7)" />
        </TouchableOpacity>

        {/* Gradient hero */}
        <LinearGradient
          colors={['#F59E0B', '#F97316', '#EF4444']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={s.hero}
        >
          <Animated.Text style={[s.flame, { transform: [{ translateY: bounceAnim }] }]}>🔥</Animated.Text>
          <Animated.View style={{ transform: [{ scale: scaleAnim }], alignItems: 'center' }}>
            <Text style={s.streakNum}>7</Text>
            <Text style={s.streakLabel}>Day Streak!</Text>
          </Animated.View>
          <View style={s.streakPill}>
            <Text style={s.streakPillTxt}>You're on fire 💪</Text>
          </View>
        </LinearGradient>

        {/* Badge row */}
        <Text style={s.sectionTitle}>Milestone badges</Text>
        <View style={s.badgeRow}>
          {BADGES.map((b, i) => (
            <View key={i} style={s.badgeItem}>
              <View style={[
                s.badgeCircle,
                b.earned
                  ? { borderColor: Colors.amber, backgroundColor: Colors.amberLight }
                  : { borderColor: Colors.borderTertiary, backgroundColor: Colors.bgSecondary },
              ]}>
                <Ionicons
                  name={b.icon as any}
                  size={24}
                  color={b.earned ? Colors.amber : Colors.textTertiary}
                  style={{ opacity: b.earned ? 1 : 0.25 }}
                />
              </View>
              <Text style={[s.badgeLbl, { color: b.earned ? Colors.amberDark : Colors.textTertiary }]}>
                {b.label}
              </Text>
            </View>
          ))}
        </View>

        {/* Reward card */}
        <View style={s.rewardCard}>
          <View style={s.rewardIconWrap}>
            <Ionicons name="gift" size={26} color={Colors.purple} />
          </View>
          <View style={s.rewardInfo}>
            <Text style={s.rewardTitle}>7-day badge unlocked!</Text>
            <Text style={s.rewardSub}>+2 bonus scans added to your account</Text>
          </View>
          <Ionicons name="checkmark-circle" size={22} color={Colors.teal} />
        </View>

        {/* Stats row */}
        <View style={s.statsRow}>
          {[
            { label: 'Best streak', value: '12d', color: Colors.amber },
            { label: 'This month', value: '18d', color: Colors.purple },
            { label: 'Total days', value: '31d', color: Colors.teal },
          ].map((stat, i) => (
            <View key={i} style={s.statBox}>
              <Text style={[s.statValue, { color: stat.color }]}>{stat.value}</Text>
              <Text style={s.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* CTA */}
        <TouchableOpacity style={s.ctaBtn} onPress={() => nav.navigate('MainTabs')}>
          <Ionicons name="musical-notes" size={17} color="#fff" />
          <Text style={s.ctaTxt}>Keep learning today!</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.shareBtn} onPress={() => nav.navigate('Share')}>
          <Ionicons name="share-social-outline" size={15} color={Colors.purple} />
          <Text style={s.shareTxt}>Share your streak</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg },
  confLayer: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 10 },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 22, alignItems: 'center', paddingBottom: 36 },

  closeBtn: {
    alignSelf: 'flex-end',
    marginTop: 10, marginBottom: -16,
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: 'rgba(0,0,0,0.15)',
    alignItems: 'center', justifyContent: 'center',
    zIndex: 1,
  },

  // Gradient hero
  hero: {
    width: '100%',
    borderRadius: 28,
    alignItems: 'center',
    paddingTop: 28, paddingBottom: 28,
    gap: 6,
    marginBottom: 28,
  },
  flame: { fontSize: 76, marginBottom: 4 },
  streakNum: {
    fontSize: 64, fontWeight: '900', color: '#fff',
    letterSpacing: -2, lineHeight: 70,
  },
  streakLabel: {
    fontSize: 22, fontWeight: '900', color: 'rgba(255,255,255,0.9)',
    letterSpacing: -0.3,
  },
  streakPill: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: 20, paddingHorizontal: 18, paddingVertical: 7,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)',
    marginTop: 8,
  },
  streakPillTxt: { fontSize: 13, fontWeight: '800', color: '#fff' },

  // Section
  sectionTitle: {
    alignSelf: 'flex-start',
    fontSize: 14, fontWeight: '900',
    color: Colors.textPrimary, letterSpacing: -0.2,
    marginBottom: 14,
  },

  // Badges
  badgeRow: { flexDirection: 'row', gap: 12, marginBottom: 24, alignSelf: 'stretch', justifyContent: 'space-between' },
  badgeItem: { alignItems: 'center', gap: 7, flex: 1 },
  badgeCircle: {
    width: 58, height: 58, borderRadius: 29,
    borderWidth: 2.5,
    alignItems: 'center', justifyContent: 'center',
  },
  badgeLbl: { fontSize: 11, fontWeight: '800', textAlign: 'center' },

  // Reward
  rewardCard: {
    width: '100%',
    backgroundColor: Colors.purpleLight,
    borderRadius: 18, padding: 16,
    flexDirection: 'row', alignItems: 'center', gap: 13,
    marginBottom: 16,
    borderWidth: 1, borderColor: `${Colors.purple}25`,
  },
  rewardIconWrap: {
    width: 52, height: 52,
    backgroundColor: Colors.white,
    borderRadius: 15,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  rewardInfo: { flex: 1 },
  rewardTitle: { fontWeight: '800', fontSize: 14, color: Colors.textPrimary },
  rewardSub: { fontSize: 12, color: Colors.textSecondary, marginTop: 3, lineHeight: 17 },

  // Stats row
  statsRow: {
    flexDirection: 'row', width: '100%', gap: 10, marginBottom: 24,
  },
  statBox: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: 16, padding: 14,
    alignItems: 'center', gap: 4,
    borderWidth: 1, borderColor: Colors.borderTertiary,
  },
  statValue: { fontSize: 22, fontWeight: '900', letterSpacing: -0.5 },
  statLabel: { fontSize: 10, fontWeight: '700', color: Colors.textSecondary, textAlign: 'center' },

  // CTA
  ctaBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, width: '100%',
    backgroundColor: Colors.purple,
    borderRadius: 16, paddingVertical: 15,
    marginBottom: 10,
    shadowColor: Colors.purple,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  ctaTxt: { color: '#fff', fontSize: 14, fontWeight: '800' },

  shareBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 7, width: '100%',
    backgroundColor: Colors.purpleLight,
    borderRadius: 16, paddingVertical: 13,
  },
  shareTxt: { color: Colors.purple, fontSize: 13, fontWeight: '800' },
});
