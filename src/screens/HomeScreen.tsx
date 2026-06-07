import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { Colors } from '../constants/Colors';
import { LESSONS } from '../constants/Data';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const BG_MAP: Record<string, string> = {
  purpleLight: Colors.purpleLight,
  tealLight: Colors.tealLight,
  amberLight: Colors.amberLight,
};

export default function HomeScreen() {
  const nav = useNavigation<Nav>();
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.06, duration: 1400, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1400, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={s.header}>
          <View>
            <Text style={s.greetSub}>{greeting}, Arjun!</Text>
            <Text style={s.greetMain}>{"Let's learn\nsomething new"}</Text>
          </View>
          <View style={s.headerRight}>
            <TouchableOpacity style={s.streakBadge} onPress={() => nav.navigate('Streak')}>
              <Ionicons name="flame" size={15} color={Colors.amber} />
              <Text style={s.streakNum}>7</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.parentTag} onPress={() => nav.navigate('Parent')}>
              <Ionicons name="person" size={11} color={Colors.tealDark} />
              <Text style={s.parentTagTxt}> Parent</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Mascot */}
        <View style={s.mascotRow}>
          <Animated.Text style={[s.mascot, { transform: [{ scale: pulseAnim }] }]}>🧑‍🏫</Animated.Text>
          <View style={s.bubble}>
            <Text style={s.bubbleTxt}>Ready to learn with music today? 🎵</Text>
          </View>
        </View>

        {/* Voice badge */}
        <View style={s.voiceBadge}>
          <View style={s.voiceDot} />
          <Text style={s.voiceTxt}>👩 Mom's Voice · active</Text>
        </View>

        {/* CTA buttons */}
        <TouchableOpacity style={[s.btn, s.btnPurple]} onPress={() => nav.navigate('Scan')}>
          <Ionicons name="camera" size={18} color="#fff" />
          <Text style={s.btnTxtW}>Scan a textbook page</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[s.btn, s.btnOutline]} onPress={() => nav.navigate('MainTabs', { screen: 'Learn' })}>
          <Ionicons name="play" size={18} color={Colors.textPrimary} />
          <Text style={s.btnTxtD}>Continue last lesson</Text>
        </TouchableOpacity>

        {/* Metrics */}
        <View style={s.metricsRow}>
          <View style={s.metricCard}>
            <Ionicons name="book" size={18} color={Colors.purple} />
            <Text style={s.metricNum}>12</Text>
            <Text style={s.metricLbl}>Lessons done</Text>
          </View>
          <View style={s.metricCard}>
            <Ionicons name="checkmark-circle" size={18} color={Colors.teal} />
            <Text style={s.metricNum}>84%</Text>
            <Text style={s.metricLbl}>Accuracy</Text>
          </View>
        </View>

        {/* Recent lessons */}
        <View style={s.sectionRow}>
          <Text style={s.sectionTitle}>Recent lessons</Text>
          <Text style={s.seeAll}>See all</Text>
        </View>

        {LESSONS.map((lesson, i) => (
          <TouchableOpacity
            key={i}
            style={s.lessonCard}
            onPress={() => nav.navigate('MainTabs', { screen: 'Learn' })}
          >
            <View style={[s.lessonEmoji, { backgroundColor: BG_MAP[lesson.bg] }]}>
              <Text style={{ fontSize: 20 }}>{lesson.emoji}</Text>
            </View>
            <View style={s.lessonInfo}>
              <Text style={s.lessonTitle}>{lesson.title}</Text>
              <Text style={s.lessonSub}>{lesson.sub}</Text>
              {!lesson.done && (
                <View style={s.progTrack}>
                  <View style={[s.progFill, { width: `${lesson.progress}%` as any }]} />
                </View>
              )}
            </View>
            <View style={[s.tag, { backgroundColor: lesson.done ? Colors.tealLight : Colors.purpleLight }]}>
              <Text style={[s.tagTxt, { color: lesson.done ? Colors.tealDark : Colors.purpleDark }]}>
                {lesson.done ? 'Done ✓' : 'Resume →'}
              </Text>
            </View>
          </TouchableOpacity>
        ))}

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg },
  scroll: { flex: 1, paddingHorizontal: 18 },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10, marginBottom: 18 },
  greetSub: { fontSize: 12, color: Colors.textSecondary, fontWeight: '600' },
  greetMain: { fontSize: 22, fontWeight: '900', color: Colors.textPrimary, lineHeight: 28 },
  headerRight: { gap: 7, alignItems: 'flex-end' },
  streakBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.amberLight, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, gap: 5 },
  streakNum: { fontWeight: '900', color: Colors.coral, fontSize: 15 },
  parentTag: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.tealLight, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  parentTagTxt: { fontSize: 11, fontWeight: '800', color: Colors.tealDark },
  mascotRow: { alignItems: 'center', gap: 9, marginBottom: 12 },
  mascot: { fontSize: 52 },
  bubble: { backgroundColor: Colors.bgSecondary, borderRadius: 14, paddingHorizontal: 15, paddingVertical: 10, maxWidth: 260 },
  bubbleTxt: { fontSize: 12, fontWeight: '600', color: Colors.textPrimary, textAlign: 'center', lineHeight: 18 },
  voiceBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.tealLight, borderRadius: 20, paddingHorizontal: 13, paddingVertical: 6, alignSelf: 'flex-start', marginBottom: 20, borderWidth: 0.5, borderColor: 'rgba(29,158,117,0.2)' },
  voiceDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: Colors.teal },
  voiceTxt: { fontSize: 12, fontWeight: '700', color: Colors.tealDark },
  btn: { width: '100%', padding: 13, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 9 },
  btnPurple: { backgroundColor: Colors.purple },
  btnOutline: { borderWidth: 0.5, borderColor: Colors.borderSecondary },
  btnTxtW: { color: '#fff', fontSize: 13, fontWeight: '800' },
  btnTxtD: { color: Colors.textPrimary, fontSize: 13, fontWeight: '800' },
  metricsRow: { flexDirection: 'row', gap: 9, marginBottom: 20 },
  metricCard: { flex: 1, backgroundColor: Colors.bgSecondary, borderRadius: 13, padding: 14, alignItems: 'center', gap: 4 },
  metricNum: { fontSize: 24, fontWeight: '900', color: Colors.purple },
  metricLbl: { fontSize: 11, fontWeight: '600', color: Colors.textSecondary },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 11 },
  sectionTitle: { fontWeight: '900', fontSize: 15, color: Colors.textPrimary },
  seeAll: { fontSize: 12, color: Colors.purple, fontWeight: '700' },
  lessonCard: { backgroundColor: Colors.bg, borderRadius: 16, borderWidth: 0.5, borderColor: Colors.borderTertiary, padding: 14, marginBottom: 10, flexDirection: 'row', alignItems: 'center', gap: 11 },
  lessonEmoji: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  lessonInfo: { flex: 1, gap: 3 },
  lessonTitle: { fontWeight: '800', fontSize: 13, color: Colors.textPrimary },
  lessonSub: { fontSize: 11, color: Colors.textSecondary },
  progTrack: { height: 4, backgroundColor: Colors.bgSecondary, borderRadius: 2, overflow: 'hidden', marginTop: 4 },
  progFill: { height: '100%', borderRadius: 2, backgroundColor: Colors.purple },
  tag: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3 },
  tagTxt: { fontSize: 11, fontWeight: '800' },
});
