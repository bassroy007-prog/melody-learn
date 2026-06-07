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

const METRICS = [
  { label: 'Accuracy', value: '82%', pct: 82, color: Colors.teal },
  { label: 'Fluency', value: '78%', pct: 78, color: Colors.amber },
  { label: 'Confidence', value: '85%', pct: 85, color: Colors.purple },
];

const GOOD_WORDS = ['plants', 'photosynthesis', 'sunlight'];
const BAD_WORDS = ['chloroplasts'];

export default function FeedbackScreen() {
  const nav = useNavigation<Nav>();
  const popAnim = useRef(new Animated.Value(0)).current;
  const barAnims = useRef(METRICS.map(() => new Animated.Value(0))).current;
  const [confetti, setConfetti] = useState<{ x: number; color: string; delay: number; size: number }[]>([]);

  useEffect(() => {
    // Pop mascot
    Animated.spring(popAnim, { toValue: 1, useNativeDriver: true, tension: 80, friction: 6 }).start();
    // Animate bars
    Animated.stagger(120, barAnims.map(a =>
      Animated.timing(a, { toValue: 1, duration: 700, useNativeDriver: false })
    )).start();
    // Confetti
    const cols = [Colors.purple, Colors.teal, Colors.amber, Colors.coral, Colors.pink];
    setConfetti(
      Array.from({ length: 22 }, (_, i) => ({
        x: Math.random() * 340,
        color: cols[i % cols.length],
        delay: Math.random() * 700,
        size: 6 + Math.random() * 8,
      }))
    );
  }, []);

  return (
    <SafeAreaView style={s.safe}>
      {/* Confetti layer */}
      <View style={s.confLayer} pointerEvents="none">
        {confetti.map((c, i) => (
          <ConfettiPiece key={i} x={c.x} color={c.color} delay={c.delay} size={c.size} round={i % 2 === 0} />
        ))}
      </View>

      <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}>
        {/* Mascot */}
        <View style={s.mascotRow}>
          <Animated.Text style={[s.mascot, { transform: [{ scale: popAnim }] }]}>🎉</Animated.Text>
          <View style={s.bubble}>
            <Text style={s.bubbleTxt}>Amazing job! Almost perfect! 🌟</Text>
          </View>
        </View>

        {/* Stars */}
        <View style={s.starsRow}>
          {[1, 2, 3, 4, 5].map(n => (
            <Text key={n} style={s.star}>{n <= 4 ? '⭐' : '☆'}</Text>
          ))}
        </View>
        <Text style={s.starsLbl}>4 out of 5 stars</Text>

        {/* Metrics card */}
        <View style={s.card}>
          {METRICS.map((m, i) => (
            <View key={i} style={{ marginBottom: i < METRICS.length - 1 ? 14 : 0 }}>
              <View style={s.metRow}>
                <Text style={s.metLabel}>{m.label}</Text>
                <Text style={[s.metValue, { color: m.color }]}>{m.value}</Text>
              </View>
              <View style={s.progTrack}>
                <Animated.View
                  style={[
                    s.progFill,
                    {
                      width: barAnims[i].interpolate({ inputRange: [0, 1], outputRange: ['0%', `${m.pct}%`] }) as any,
                      backgroundColor: m.color,
                    },
                  ]}
                />
              </View>
            </View>
          ))}
        </View>

        {/* Good / needs work */}
        <View style={s.wordsRow}>
          <View style={[s.wordsCard, { backgroundColor: Colors.tealLight, borderColor: 'rgba(29,158,117,0.2)', flex: 1 }]}>
            <Text style={[s.wordsTitle, { color: Colors.tealDark }]}>✅ Well done</Text>
            <View style={s.wordBadges}>
              {GOOD_WORDS.map(w => (
                <View key={w} style={[s.wordBadge, { backgroundColor: 'rgba(29,158,117,0.18)' }]}>
                  <Text style={[s.wordBadgeTxt, { color: Colors.tealDark }]}>{w}</Text>
                </View>
              ))}
            </View>
          </View>
          <View style={[s.wordsCard, { backgroundColor: Colors.coralLight, borderColor: 'rgba(216,90,48,0.2)', flex: 1 }]}>
            <Text style={[s.wordsTitle, { color: Colors.coralDark }]}>⚠️ Practice</Text>
            <View style={s.wordBadges}>
              {BAD_WORDS.map(w => (
                <View key={w} style={[s.wordBadge, { backgroundColor: 'rgba(216,90,48,0.18)' }]}>
                  <Text style={[s.wordBadgeTxt, { color: Colors.coralDark }]}>{w}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Action buttons */}
        <View style={s.btnRow}>
          <TouchableOpacity style={[s.btn, s.btnOutline, { flex: 1 }]} onPress={() => nav.navigate('MainTabs', { screen: 'Practice' })}>
            <Ionicons name="repeat" size={16} color={Colors.textPrimary} />
            <Text style={s.btnTxtD}> Retry</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[s.btn, s.btnPurple, { flex: 1 }]} onPress={() => nav.navigate('Quiz')}>
            <Text style={s.btnTxtW}>Quiz (5 Qs)</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={s.shareBtn} onPress={() => nav.navigate('Share')}>
          <Ionicons name="share-social-outline" size={16} color={Colors.purple} />
          <Text style={s.shareTxt}> Share this moment ❤️</Text>
        </TouchableOpacity>

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg },
  confLayer: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 10 },
  scroll: { flex: 1, paddingHorizontal: 18 },
  mascotRow: { alignItems: 'center', gap: 9, marginTop: 16, marginBottom: 16 },
  mascot: { fontSize: 62 },
  bubble: { backgroundColor: Colors.bgSecondary, borderRadius: 14, paddingHorizontal: 15, paddingVertical: 10, maxWidth: 260 },
  bubbleTxt: { fontSize: 12, fontWeight: '600', color: Colors.textPrimary, textAlign: 'center', lineHeight: 18 },
  starsRow: { flexDirection: 'row', justifyContent: 'center', gap: 5, marginBottom: 6 },
  star: { fontSize: 26 },
  starsLbl: { textAlign: 'center', fontSize: 12, color: Colors.textSecondary, fontWeight: '600', marginBottom: 16 },
  card: { backgroundColor: Colors.bg, borderRadius: 16, borderWidth: 0.5, borderColor: Colors.borderTertiary, padding: 16, marginBottom: 12 },
  metRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  metLabel: { fontWeight: '700', fontSize: 12, color: Colors.textPrimary },
  metValue: { fontWeight: '900', fontSize: 12 },
  progTrack: { height: 6, backgroundColor: Colors.bgSecondary, borderRadius: 3, overflow: 'hidden' },
  progFill: { height: '100%', borderRadius: 3 },
  wordsRow: { flexDirection: 'row', gap: 9, marginBottom: 12 },
  wordsCard: { borderRadius: 13, padding: 13, borderWidth: 0.5 },
  wordsTitle: { fontSize: 11, fontWeight: '800', marginBottom: 8 },
  wordBadges: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  wordBadge: { borderRadius: 20, paddingHorizontal: 8, paddingVertical: 2 },
  wordBadgeTxt: { fontSize: 11, fontWeight: '700' },
  btnRow: { flexDirection: 'row', gap: 9, marginBottom: 9 },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 12, borderRadius: 14 },
  btnPurple: { backgroundColor: Colors.purple },
  btnOutline: { borderWidth: 0.5, borderColor: Colors.borderSecondary },
  btnTxtW: { color: '#fff', fontSize: 13, fontWeight: '800' },
  btnTxtD: { color: Colors.textPrimary, fontSize: 13, fontWeight: '800' },
  shareBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.purpleLight, borderRadius: 14, padding: 13 },
  shareTxt: { color: Colors.purple, fontSize: 13, fontWeight: '800' },
});
