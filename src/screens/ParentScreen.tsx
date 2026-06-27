import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { Colors } from '../constants/Colors';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const PERIOD_DATA = {
  today: { lessons: '3',  accuracy: '84%', time: '22m',  stars: '16' },
  week:  { lessons: '14', accuracy: '82%', time: '2.1h', stars: '62' },
  all:   { lessons: '52', accuracy: '83%', time: '8.4h', stars: '214' },
};

const BAR_HEIGHTS = [62, 71, 54, 85, 90, 66, 82];
const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

const SUBJECTS = [
  { label: '📚 Science',   pct: 89, color: Colors.purple },
  { label: '🌊 Geography', pct: 84, color: Colors.teal },
  { label: '🔢 Maths',     pct: 77, color: Colors.amber },
  { label: '📖 English',   pct: 91, color: Colors.pink },
];

const VOICES_USAGE = [
  { label: "Mom's voice", pct: 68, color: Colors.pink },
  { label: 'Teacher',    pct: 22, color: Colors.teal },
  { label: 'AI voice',   pct: 10, color: Colors.borderSecondary },
];

const PRACTICE_WORDS = ['chloroplasts', 'evaporation', 'denominator'];

const METRIC_META = [
  { icon: 'book' as const,           color: Colors.purple, bg: Colors.purpleLight },
  { icon: 'checkmark-circle' as const, color: Colors.teal,   bg: Colors.tealLight  },
  { icon: 'time' as const,           color: Colors.amber,  bg: Colors.amberLight },
  { icon: 'star' as const,           color: Colors.amber,  bg: Colors.amberLight },
];

export default function ParentScreen() {
  const nav = useNavigation<Nav>();
  const [period, setPeriod] = useState<'today' | 'week' | 'all'>('today');
  const data = PERIOD_DATA[period];

  const metricValues = [
    { value: data.lessons,  label: 'Lessons'    },
    { value: data.accuracy, label: 'Accuracy'   },
    { value: data.time,     label: 'Time spent' },
    { value: data.stars,    label: 'Stars'      },
  ];

  return (
    <View style={s.safe}>
      {/* Gradient hero header */}
      <LinearGradient
        colors={['#5B4FE9', '#7C6CF0', '#A89AF8']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={s.hero}
      >
        <View style={s.heroTop}>
          <View>
            <Text style={s.heroGreet}>Good morning, Priya! 👋</Text>
            <Text style={s.heroName}>Arjun's Progress</Text>
          </View>
          <TouchableOpacity style={s.notifBtn} onPress={() => nav.goBack()}>
            <Ionicons name="notifications-outline" size={18} color="#fff" />
            <View style={s.notifDot} />
          </TouchableOpacity>
        </View>

        {/* Quick stats inside hero */}
        <View style={s.heroStats}>
          {[['🔥', '7', 'Streak'], ['⭐', '48', 'Stars'], ['🎯', '84%', 'Accuracy']].map(([e, v, l], i) => (
            <View key={i} style={s.heroStat}>
              <Text style={s.heroStatEmoji}>{e}</Text>
              <Text style={s.heroStatVal}>{v}</Text>
              <Text style={s.heroStatLbl}>{l}</Text>
            </View>
          ))}
        </View>

        {/* Period selector inside hero */}
        <View style={s.periodRow}>
          {(['today', 'week', 'all'] as const).map(p => (
            <TouchableOpacity
              key={p}
              style={[s.periodBtn, period === p && s.periodBtnA]}
              onPress={() => setPeriod(p)}
            >
              <Text style={[s.periodTxt, period === p && s.periodTxtA]}>
                {p === 'today' ? 'Today' : p === 'week' ? 'This week' : 'All time'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </LinearGradient>

      <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}>
        {/* Metric cards — 2×2 grid, white + shadow */}
        <View style={s.grid}>
          {metricValues.map((m, i) => (
            <View key={i} style={s.metCard}>
              <View style={[s.metIcon, { backgroundColor: METRIC_META[i].bg }]}>
                <Ionicons name={METRIC_META[i].icon} size={18} color={METRIC_META[i].color} />
              </View>
              <Text style={[s.metNum, { color: METRIC_META[i].color }]}>{m.value}</Text>
              <Text style={s.metLbl}>{m.label}</Text>
            </View>
          ))}
        </View>

        {/* Weekly bar chart */}
        <Text style={s.secTitle}>Weekly accuracy</Text>
        <View style={s.barChart}>
          <View style={s.bars}>
            {BAR_HEIGHTS.map((h, i) => (
              <View key={i} style={s.barWrap}>
                <View style={[
                  s.bar,
                  {
                    height: `${h}%` as any,
                    backgroundColor: [3, 4, 6].includes(i) ? Colors.purple : Colors.purpleLight,
                  },
                ]} />
              </View>
            ))}
          </View>
          <View style={s.barDays}>
            {DAYS.map((d, i) => (
              <Text key={i} style={[s.barDay, [3, 4, 6].includes(i) && { color: Colors.purple, fontWeight: '800' }]}>{d}</Text>
            ))}
          </View>
        </View>

        {/* Subject accuracy */}
        <Text style={s.secTitle}>Subject accuracy</Text>
        <View style={s.card}>
          {SUBJECTS.map((sub, i) => (
            <View key={i} style={[s.barRow, i < SUBJECTS.length - 1 && s.barRowGap]}>
              <Text style={s.barLabel}>{sub.label}</Text>
              <View style={s.progTrack}>
                <View style={[s.progFill, { width: `${sub.pct}%` as any, backgroundColor: sub.color }]} />
              </View>
              <Text style={[s.barPct, { color: sub.color }]}>{sub.pct}%</Text>
            </View>
          ))}
        </View>

        {/* Practice words */}
        <Text style={s.secTitle}>Words needing practice</Text>
        <View style={s.wordsWrap}>
          {PRACTICE_WORDS.map(w => (
            <View key={w} style={s.wordBadge}>
              <Ionicons name="alert-circle-outline" size={12} color={Colors.coralDark} />
              <Text style={s.wordTxt}>{w}</Text>
            </View>
          ))}
        </View>

        {/* Voice usage */}
        <Text style={s.secTitle}>Voice usage</Text>
        <View style={s.card}>
          {VOICES_USAGE.map((v, i) => (
            <View key={i} style={[i < VOICES_USAGE.length - 1 && { marginBottom: 14 }]}>
              <View style={s.voiceRow}>
                <Text style={s.voiceLabel}>{v.label}</Text>
                <Text style={[s.voicePct, { color: v.color !== Colors.borderSecondary ? v.color : Colors.textSecondary }]}>{v.pct}%</Text>
              </View>
              <View style={s.progTrack}>
                <View style={[s.progFill, { width: `${v.pct}%` as any, backgroundColor: v.color }]} />
              </View>
            </View>
          ))}
        </View>

        {/* Actions */}
        <TouchableOpacity style={s.btnPurple}>
          <Ionicons name="share-social-outline" size={16} color="#fff" />
          <Text style={s.btnTxtW}> Share progress report</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.btnOutline}>
          <Ionicons name="download-outline" size={16} color={Colors.textPrimary} />
          <Text style={s.btnTxtD}> Export weekly PDF</Text>
        </TouchableOpacity>

        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg },

  // Gradient hero
  hero: {
    paddingTop: 54, paddingHorizontal: 20, paddingBottom: 20,
    borderBottomLeftRadius: 32, borderBottomRightRadius: 32,
    gap: 14,
  },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  heroGreet: { fontSize: 12, color: 'rgba(255,255,255,0.78)', fontWeight: '600' },
  heroName: { fontSize: 24, fontWeight: '900', color: '#fff', letterSpacing: -0.4 },
  notifBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.28)',
    alignItems: 'center', justifyContent: 'center', position: 'relative',
  },
  notifDot: {
    position: 'absolute', top: 9, right: 9,
    width: 8, height: 8, backgroundColor: Colors.coral,
    borderRadius: 4, borderWidth: 1.5, borderColor: 'rgba(91,79,233,0.4)',
  },

  // Hero stats row
  heroStats: { flexDirection: 'row', gap: 8 },
  heroStat: {
    flex: 1, backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 16, paddingVertical: 10, alignItems: 'center', gap: 2,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
  },
  heroStatEmoji: { fontSize: 18 },
  heroStatVal: { fontSize: 18, fontWeight: '900', color: '#fff', letterSpacing: -0.3 },
  heroStatLbl: { fontSize: 9, color: 'rgba(255,255,255,0.78)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.2 },

  // Period selector inside hero
  periodRow: { flexDirection: 'row', gap: 6 },
  periodBtn: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 22,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.28)',
  },
  periodBtnA: { backgroundColor: '#fff', borderColor: '#fff' },
  periodTxt: { fontSize: 12, fontWeight: '800', color: 'rgba(255,255,255,0.75)' },
  periodTxtA: { color: Colors.purple },

  // Scroll content
  scroll: { flex: 1, paddingHorizontal: 18, paddingTop: 18 },

  // Metric cards — white + shadow
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 22 },
  metCard: {
    width: '47%',
    backgroundColor: Colors.white,
    borderRadius: 18,
    padding: 16,
    alignItems: 'center',
    gap: 6,
    borderWidth: 1, borderColor: Colors.borderTertiary,
    shadowColor: Colors.textPrimary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  metIcon: {
    width: 40, height: 40, borderRadius: 13,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 2,
  },
  metNum: { fontSize: 24, fontWeight: '900', letterSpacing: -0.5 },
  metLbl: { fontSize: 11, fontWeight: '600', color: Colors.textSecondary },

  // Section header
  secTitle: {
    fontWeight: '900', fontSize: 14, color: Colors.textPrimary,
    marginBottom: 12, letterSpacing: -0.2,
  },

  // Bar chart — white card
  barChart: {
    backgroundColor: Colors.white,
    borderRadius: 18, padding: 16, marginBottom: 22,
    borderWidth: 1, borderColor: Colors.borderTertiary,
    shadowColor: Colors.textPrimary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  bars: { flexDirection: 'row', alignItems: 'flex-end', height: 80, marginBottom: 8 },
  barWrap: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' },
  bar: { width: '70%', borderRadius: 5, minHeight: 4 },
  barDays: { flexDirection: 'row' },
  barDay: { flex: 1, textAlign: 'center', fontSize: 10, fontWeight: '700', color: Colors.textSecondary },

  // White cards
  card: {
    backgroundColor: Colors.white,
    borderRadius: 18, borderWidth: 1, borderColor: Colors.borderTertiary,
    padding: 16, marginBottom: 22,
    shadowColor: Colors.textPrimary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  barRowGap: { marginBottom: 14 },
  barLabel: { fontSize: 12, fontWeight: '700', color: Colors.textPrimary, minWidth: 90 },
  progTrack: { flex: 1, height: 8, backgroundColor: Colors.bgTertiary, borderRadius: 4, overflow: 'hidden' },
  progFill: { height: '100%', borderRadius: 4 },
  barPct: { fontSize: 12, fontWeight: '900', minWidth: 36, textAlign: 'right' },

  // Practice words
  wordsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 22 },
  wordBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: Colors.coralLight,
    borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6,
    borderWidth: 1, borderColor: `${Colors.coral}25`,
  },
  wordTxt: { fontSize: 12, fontWeight: '700', color: Colors.coralDark },

  // Voice usage
  voiceRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  voiceLabel: { fontSize: 12, fontWeight: '700', color: Colors.textPrimary },
  voicePct: { fontSize: 12, fontWeight: '900' },

  // Action buttons
  btnPurple: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 14, borderRadius: 16, marginBottom: 10,
    backgroundColor: Colors.purple,
    shadowColor: Colors.purple,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    elevation: 5,
  },
  btnOutline: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 14, borderRadius: 16, marginBottom: 9,
    backgroundColor: Colors.bgSecondary,
    borderWidth: 1.5, borderColor: Colors.borderTertiary,
  },
  btnTxtW: { color: '#fff', fontSize: 13, fontWeight: '800' },
  btnTxtD: { color: Colors.textPrimary, fontSize: 13, fontWeight: '800' },
});
