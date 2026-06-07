import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { Colors } from '../constants/Colors';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const PERIOD_DATA = {
  today:  { lessons: '3',  accuracy: '84%', time: '22m',   stars: '16' },
  week:   { lessons: '14', accuracy: '82%', time: '2.1h',  stars: '62' },
  all:    { lessons: '52', accuracy: '83%', time: '8.4h',  stars: '214' },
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

export default function ParentScreen() {
  const nav = useNavigation<Nav>();
  const [period, setPeriod] = useState<'today' | 'week' | 'all'>('today');
  const data = PERIOD_DATA[period];

  return (
    <SafeAreaView style={s.safe}>
      {/* Header */}
      <View style={s.header}>
        <View>
          <Text style={s.subTitle}>Good morning, Priya!</Text>
          <Text style={s.mainTitle}>Arjun's Progress</Text>
        </View>
        <TouchableOpacity style={s.notifBtn} onPress={() => nav.goBack()}>
          <Ionicons name="notifications-outline" size={17} color={Colors.purple} />
          <View style={s.notifDot} />
        </TouchableOpacity>
      </View>

      {/* Period tabs */}
      <View style={s.periodRow}>
        {(['today', 'week', 'all'] as const).map((p, i) => (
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

      <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}>
        {/* Metrics grid */}
        <View style={s.grid}>
          {[
            { icon: 'book', color: Colors.purple, value: data.lessons, label: 'Lessons' },
            { icon: 'checkmark-circle', color: Colors.teal, value: data.accuracy, label: 'Accuracy' },
            { icon: 'time', color: Colors.amber, value: data.time, label: 'Time spent' },
            { icon: 'star', color: Colors.amber, value: data.stars, label: 'Stars' },
          ].map((m, i) => (
            <View key={i} style={s.metCard}>
              <Ionicons name={m.icon as any} size={16} color={m.color} />
              <Text style={[s.metNum, { color: m.color }]}>{m.value}</Text>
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
                <View style={[s.bar, { height: `${h}%` as any, backgroundColor: [3, 4, 6].includes(i) ? Colors.purple : Colors.purpleLight }]} />
              </View>
            ))}
          </View>
          <View style={s.barDays}>
            {DAYS.map((d, i) => (
              <Text key={i} style={s.barDay}>{d}</Text>
            ))}
          </View>
        </View>

        {/* Subject accuracy */}
        <Text style={s.secTitle}>Subject accuracy</Text>
        <View style={s.card}>
          {SUBJECTS.map((sub, i) => (
            <View key={i} style={[s.barRow, i < SUBJECTS.length - 1 && { marginBottom: 14 }]}>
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
              <Text style={s.wordTxt}>{w}</Text>
            </View>
          ))}
        </View>

        {/* Voice usage */}
        <Text style={s.secTitle}>Voice usage</Text>
        <View style={s.card}>
          {VOICES_USAGE.map((v, i) => (
            <View key={i} style={[{ marginBottom: i < VOICES_USAGE.length - 1 ? 12 : 0 }]}>
              <View style={s.voiceRow}>
                <Text style={s.voiceLabel}>{v.label}</Text>
                <Text style={s.voicePct}>{v.pct}%</Text>
              </View>
              <View style={s.progTrack}>
                <View style={[s.progFill, { width: `${v.pct}%` as any, backgroundColor: v.color }]} />
              </View>
            </View>
          ))}
        </View>

        {/* Action buttons */}
        <TouchableOpacity style={[s.btn, s.btnPurple]}>
          <Ionicons name="share-social-outline" size={16} color="#fff" />
          <Text style={s.btnTxtW}> Share progress report</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[s.btn, s.btnOutline]}>
          <Ionicons name="download-outline" size={16} color={Colors.textPrimary} />
          <Text style={s.btnTxtD}> Export weekly PDF</Text>
        </TouchableOpacity>

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 18, paddingTop: 12, paddingBottom: 12 },
  subTitle: { fontSize: 12, color: Colors.textSecondary, fontWeight: '600' },
  mainTitle: { fontSize: 20, fontWeight: '900', color: Colors.textPrimary },
  notifBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: Colors.purpleLight, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  notifDot: { position: 'absolute', top: 8, right: 8, width: 8, height: 8, backgroundColor: Colors.coral, borderRadius: 4, borderWidth: 1.5, borderColor: Colors.bg },
  periodRow: { flexDirection: 'row', gap: 6, paddingHorizontal: 18, marginBottom: 4 },
  periodBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 22, borderWidth: 0.5, borderColor: Colors.borderSecondary },
  periodBtnA: { backgroundColor: Colors.purple, borderColor: Colors.purple },
  periodTxt: { fontSize: 12, fontWeight: '800', color: Colors.textSecondary },
  periodTxtA: { color: '#fff' },
  scroll: { flex: 1, paddingHorizontal: 18 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginBottom: 18 },
  metCard: { width: '47%', backgroundColor: Colors.bgSecondary, borderRadius: 13, padding: 14, alignItems: 'center', gap: 3 },
  metNum: { fontSize: 22, fontWeight: '900' },
  metLbl: { fontSize: 11, fontWeight: '600', color: Colors.textSecondary },
  secTitle: { fontWeight: '900', fontSize: 13, color: Colors.textPrimary, marginBottom: 10 },
  barChart: { backgroundColor: Colors.bgSecondary, borderRadius: 14, padding: 14, marginBottom: 18, borderWidth: 0.5, borderColor: Colors.borderTertiary },
  bars: { flexDirection: 'row', alignItems: 'flex-end', height: 80, marginBottom: 8 },
  barWrap: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' },
  bar: { width: '70%', borderRadius: 4, minHeight: 4 },
  barDays: { flexDirection: 'row' },
  barDay: { flex: 1, textAlign: 'center', fontSize: 10, fontWeight: '700', color: Colors.textSecondary },
  card: { backgroundColor: Colors.bg, borderRadius: 16, borderWidth: 0.5, borderColor: Colors.borderTertiary, padding: 16, marginBottom: 18 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  barLabel: { fontSize: 12, fontWeight: '700', color: Colors.textPrimary, minWidth: 90 },
  progTrack: { flex: 1, height: 8, backgroundColor: Colors.bgSecondary, borderRadius: 4, overflow: 'hidden' },
  progFill: { height: '100%', borderRadius: 4 },
  barPct: { fontSize: 12, fontWeight: '900', minWidth: 36, textAlign: 'right' },
  wordsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 18 },
  wordBadge: { backgroundColor: Colors.coralLight, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 },
  wordTxt: { fontSize: 12, fontWeight: '700', color: Colors.coralDark },
  voiceRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  voiceLabel: { fontSize: 12, fontWeight: '700', color: Colors.textPrimary },
  voicePct: { fontSize: 12, fontWeight: '900', color: Colors.textSecondary },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 13, borderRadius: 14, marginBottom: 9 },
  btnPurple: { backgroundColor: Colors.purple },
  btnOutline: { borderWidth: 0.5, borderColor: Colors.borderSecondary },
  btnTxtW: { color: '#fff', fontSize: 13, fontWeight: '800' },
  btnTxtD: { color: Colors.textPrimary, fontSize: 13, fontWeight: '800' },
});
