import React, { useEffect, useRef } from 'react';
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
import { LESSONS } from '../constants/Data';
import { useApp } from '../context/AppContext';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const BG_MAP: Record<string, string> = {
  purpleLight: Colors.purpleLight,
  tealLight: Colors.tealLight,
  amberLight: Colors.amberLight,
};

const PROG_COLOR: Record<string, string> = {
  purpleLight: Colors.purple,
  tealLight: Colors.teal,
  amberLight: Colors.amber,
};

export default function HomeScreen() {
  const nav = useNavigation<Nav>();
  const { streakCount, momReady, dadReady } = useApp();
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.07, duration: 1400, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1400, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const voiceBadge =
    momReady && dadReady ? '👩 Mom & 👨 Dad · active'
    : momReady ? "👩 Mom's Voice · active"
    : dadReady ? "👨 Dad's Voice · active"
    : '🔊 AI Voice · active';

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── HERO ─────────────────────────────────────────── */}
        <LinearGradient
          colors={['#5B4FE9', '#7C6CF0', '#A89AF8']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={s.hero}
        >
          {/* Top row */}
          <View style={s.heroTop}>
            <View>
              <Text style={s.greetSub}>{greeting}, Arjun! 👋</Text>
              <Text style={s.greetMain}>{"Let's make\nlearning magical"}</Text>
            </View>
            <View style={s.heroPills}>
              <TouchableOpacity style={s.streakPill} onPress={() => nav.navigate('Streak')}>
                <Text style={s.streakFire}>🔥</Text>
                <Text style={s.streakNum}>{streakCount}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.parentPill} onPress={() => nav.navigate('Parent')}>
                <Ionicons name="person" size={10} color="rgba(255,255,255,0.9)" />
                <Text style={s.parentPillTxt}>Parent</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Mascot + bubble */}
          <View style={s.heroCenter}>
            <Animated.Text style={[s.mascot, { transform: [{ scale: pulseAnim }] }]}>🧑‍🏫</Animated.Text>
            <View style={s.bubble}>
              <Text style={s.bubbleTxt}>Ready to sing & learn today? 🎵</Text>
            </View>
          </View>

          {/* Voice active pill */}
          <View style={s.voicePill}>
            <View style={s.voiceDot} />
            <Text style={s.voiceTxt}>{voiceBadge}</Text>
          </View>
        </LinearGradient>

        {/* ── CONTENT ──────────────────────────────────────── */}
        <View style={s.content}>

          {/* Action buttons */}
          <View style={s.btnRow}>
            <TouchableOpacity
              style={[s.actionBtn, s.actionPrimary]}
              onPress={() => nav.navigate('Scan')}
            >
              <Ionicons name="camera" size={16} color="#fff" />
              <Text style={s.actionTxtW}>Scan Page</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[s.actionBtn, s.actionSurface]}
              onPress={() => nav.navigate('MainTabs', { screen: 'Learn' })}
            >
              <Ionicons name="play-circle" size={16} color={Colors.purple} />
              <Text style={s.actionTxtP}>Continue</Text>
            </TouchableOpacity>
          </View>

          {/* Stats */}
          <View style={s.statsRow}>
            <View style={[s.statCard, { backgroundColor: Colors.purpleLight }]}>
              <Text style={s.statEmoji}>📚</Text>
              <Text style={[s.statNum, { color: Colors.purple }]}>12</Text>
              <Text style={s.statLbl}>Lessons</Text>
            </View>
            <View style={[s.statCard, { backgroundColor: Colors.tealLight }]}>
              <Text style={s.statEmoji}>🎯</Text>
              <Text style={[s.statNum, { color: Colors.teal }]}>84%</Text>
              <Text style={s.statLbl}>Accuracy</Text>
            </View>
            <View style={[s.statCard, { backgroundColor: Colors.amberLight }]}>
              <Text style={s.statEmoji}>🔥</Text>
              <Text style={[s.statNum, { color: Colors.amber }]}>{streakCount}d</Text>
              <Text style={s.statLbl}>Streak</Text>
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
              <View style={[s.lessonIcon, { backgroundColor: BG_MAP[lesson.bg] }]}>
                <Text style={{ fontSize: 22 }}>{lesson.emoji}</Text>
              </View>
              <View style={s.lessonInfo}>
                <Text style={s.lessonTitle}>{lesson.title}</Text>
                <Text style={s.lessonSub}>{lesson.sub}</Text>
                {!lesson.done && (
                  <View style={s.progBar}>
                    <View style={[s.progFill, {
                      width: `${lesson.progress}%` as any,
                      backgroundColor: PROG_COLOR[lesson.bg],
                    }]} />
                  </View>
                )}
              </View>
              <View style={[s.lessonTag, {
                backgroundColor: lesson.done ? Colors.tealLight : Colors.purpleLight,
              }]}>
                <Text style={[s.lessonTagTxt, {
                  color: lesson.done ? Colors.tealDark : Colors.purpleDark,
                }]}>
                  {lesson.done ? '✓ Done' : 'Resume →'}
                </Text>
              </View>
            </TouchableOpacity>
          ))}

        </View>

        <View style={{ height: 28 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg },

  // ── Hero ────────────────────────────────────────────────
  hero: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 26,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 22,
  },
  greetSub: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.75)',
    fontWeight: '600',
    letterSpacing: 0.1,
    marginBottom: 3,
  },
  greetMain: {
    fontSize: 24,
    fontWeight: '900',
    color: '#fff',
    lineHeight: 30,
    letterSpacing: -0.5,
  },
  heroPills: { gap: 7, alignItems: 'flex-end' },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
    gap: 5,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  streakFire: { fontSize: 14 },
  streakNum: { fontWeight: '900', color: '#fff', fontSize: 15 },
  parentPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
    gap: 4,
  },
  parentPillTxt: { fontSize: 11, fontWeight: '700', color: 'rgba(255,255,255,0.9)' },

  heroCenter: { alignItems: 'center', gap: 11, marginBottom: 18 },
  mascot: { fontSize: 56 },
  bubble: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    maxWidth: 280,
  },
  bubbleTxt: { fontSize: 13, fontWeight: '600', color: '#fff', textAlign: 'center', lineHeight: 19 },

  voicePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    alignSelf: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  voiceDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: '#4DFFA0' },
  voiceTxt: { fontSize: 12, fontWeight: '700', color: '#fff' },

  // ── Content ─────────────────────────────────────────────
  content: { paddingHorizontal: 20, paddingTop: 22 },

  btnRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 14,
    borderRadius: 16,
  },
  actionPrimary: { backgroundColor: Colors.purple },
  actionSurface: {
    backgroundColor: Colors.bgSecondary,
    borderWidth: 1.5,
    borderColor: Colors.borderTertiary,
  },
  actionTxtW: { color: '#fff', fontSize: 13, fontWeight: '800' },
  actionTxtP: { color: Colors.purple, fontSize: 13, fontWeight: '800' },

  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 26 },
  statCard: { flex: 1, borderRadius: 18, padding: 14, alignItems: 'center', gap: 3 },
  statEmoji: { fontSize: 22, marginBottom: 2 },
  statNum: { fontSize: 20, fontWeight: '900', letterSpacing: -0.5 },
  statLbl: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textSecondary,
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },

  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 13,
  },
  sectionTitle: {
    fontWeight: '800',
    fontSize: 16,
    color: Colors.textPrimary,
    letterSpacing: -0.3,
  },
  seeAll: { fontSize: 12, color: Colors.purple, fontWeight: '700' },

  lessonCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: Colors.textPrimary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
  },
  lessonIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  lessonInfo: { flex: 1, gap: 3 },
  lessonTitle: {
    fontWeight: '800',
    fontSize: 13,
    color: Colors.textPrimary,
    letterSpacing: -0.1,
  },
  lessonSub: { fontSize: 11, color: Colors.textSecondary, fontWeight: '500' },
  progBar: {
    height: 4,
    backgroundColor: Colors.bgTertiary,
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 5,
  },
  progFill: { height: '100%', borderRadius: 2 },
  lessonTag: { borderRadius: 20, paddingHorizontal: 11, paddingVertical: 5 },
  lessonTagTxt: { fontSize: 11, fontWeight: '800', letterSpacing: 0.1 },
});
