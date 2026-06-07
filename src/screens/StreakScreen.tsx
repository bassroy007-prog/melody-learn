import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { Colors } from '../constants/Colors';
import ConfettiPiece from '../components/ConfettiPiece';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const BADGES = [
  { icon: 'medal', label: '3d', earned: true },
  { icon: 'star', label: '7d', earned: true },
  { icon: 'trophy', label: '14d', earned: false },
  { icon: 'crown', label: '30d', earned: false },
];

export default function StreakScreen() {
  const nav = useNavigation<Nav>();
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const [confetti, setConfetti] = useState<{ x: number; color: string; delay: number; size: number }[]>([]);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, { toValue: -8, duration: 600, useNativeDriver: true }),
        Animated.timing(bounceAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
      ])
    ).start();

    const cols = [Colors.amber, Colors.purple, Colors.teal, Colors.coral, Colors.pink];
    setConfetti(
      Array.from({ length: 22 }, (_, i) => ({
        x: Math.random() * 340,
        color: cols[i % cols.length],
        delay: Math.random() * 600,
        size: 6 + Math.random() * 8,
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
        {/* Close */}
        <TouchableOpacity style={s.closeBtn} onPress={() => nav.goBack()}>
          <Ionicons name="close" size={18} color={Colors.textSecondary} />
        </TouchableOpacity>

        {/* Flame */}
        <Animated.Text style={[s.flame, { transform: [{ translateY: bounceAnim }] }]}>🔥</Animated.Text>

        {/* Streak badge */}
        <View style={s.streakBadge}>
          <Text style={s.streakTxt}>7 Day Streak!</Text>
        </View>

        <Text style={s.message}>You're building a powerful habit! 💪</Text>

        {/* Badge row */}
        <View style={s.badgeRow}>
          {BADGES.map((b, i) => (
            <View key={i} style={s.badgeItem}>
              <View style={[s.badgeCircle, { borderColor: b.earned ? Colors.amber : Colors.borderTertiary, backgroundColor: b.earned ? Colors.amberLight : Colors.bgSecondary }]}>
                <Ionicons name={b.icon as any} size={22} color={b.earned ? Colors.amber : Colors.textTertiary} style={{ opacity: b.earned ? 1 : 0.3 }} />
              </View>
              <Text style={[s.badgeLbl, { color: b.earned ? Colors.amber : Colors.textTertiary }]}>{b.label}</Text>
            </View>
          ))}
        </View>

        {/* Reward card */}
        <View style={s.rewardCard}>
          <View style={s.rewardIconWrap}>
            <Ionicons name="gift" size={24} color={Colors.purple} />
          </View>
          <View style={s.rewardInfo}>
            <Text style={s.rewardTitle}>7-day badge unlocked!</Text>
            <Text style={s.rewardSub}>+2 bonus scans added to your account</Text>
          </View>
        </View>

        {/* CTA */}
        <TouchableOpacity style={s.ctaBtn} onPress={() => nav.navigate('MainTabs')}>
          <Ionicons name="musical-notes" size={16} color="#fff" />
          <Text style={s.ctaTxt}> Keep learning today!</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg },
  confLayer: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 10 },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 24, alignItems: 'center', paddingBottom: 32 },
  closeBtn: { alignSelf: 'flex-end', padding: 4, marginTop: 8 },
  flame: { fontSize: 72, marginTop: 10, marginBottom: 14 },
  streakBadge: { backgroundColor: Colors.amberLight, borderRadius: 24, paddingHorizontal: 28, paddingVertical: 12, marginBottom: 18 },
  streakTxt: { fontSize: 22, fontWeight: '900', color: Colors.amberDark },
  message: { fontWeight: '800', fontSize: 14, color: Colors.textPrimary, marginBottom: 26 },
  badgeRow: { flexDirection: 'row', gap: 14, marginBottom: 28 },
  badgeItem: { alignItems: 'center', gap: 5 },
  badgeCircle: { width: 50, height: 50, borderRadius: 25, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  badgeLbl: { fontSize: 10, fontWeight: '800' },
  rewardCard: { width: '100%', backgroundColor: Colors.purpleLight, borderRadius: 16, borderWidth: 0.5, borderColor: 'rgba(124,111,224,0.2)', padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 24 },
  rewardIconWrap: { width: 50, height: 50, backgroundColor: Colors.bg, borderRadius: 14, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  rewardInfo: { flex: 1 },
  rewardTitle: { fontWeight: '800', fontSize: 14, color: Colors.textPrimary },
  rewardSub: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  ctaBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: '100%', backgroundColor: Colors.purple, borderRadius: 14, padding: 13 },
  ctaTxt: { color: '#fff', fontSize: 13, fontWeight: '800' },
});
