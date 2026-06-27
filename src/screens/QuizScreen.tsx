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
import { QUIZ } from '../constants/Data';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function QuizScreen() {
  const nav = useNavigation<Nav>();
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(Array(QUIZ.length).fill(null));
  const [picked, setPicked] = useState<number | null>(null);

  const q = QUIZ[qIdx];
  const progress = ((qIdx + 1) / QUIZ.length) * 100;
  const isAnswered = picked !== null;

  const handlePick = (i: number) => {
    if (isAnswered) return;
    setPicked(i);
    const next = [...answers];
    next[qIdx] = i;
    setAnswers(next);
  };

  const handleNext = () => {
    if (qIdx < QUIZ.length - 1) {
      setQIdx(q => q + 1);
      setPicked(null);
    } else {
      nav.navigate('Feedback');
    }
  };

  const dotColor = (i: number) => {
    if (i > qIdx) return Colors.bgSecondary;
    if (i === qIdx) return Colors.purple;
    return answers[i] === QUIZ[i].c ? Colors.teal : Colors.coral;
  };

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity onPress={() => nav.goBack()} style={s.backBtn}>
            <Ionicons name="arrow-back" size={20} color={Colors.textSecondary} />
          </TouchableOpacity>
          <Text style={s.title}>AI Quiz 🧑‍🏫</Text>
          <View style={s.qTag}>
            <Text style={s.qTagTxt}>Q {qIdx + 1} of {QUIZ.length}</Text>
          </View>
        </View>

        {/* Progress dots */}
        <View style={s.dotsRow}>
          {QUIZ.map((_, i) => (
            <View key={i} style={[s.dot, { backgroundColor: dotColor(i), flex: 1, height: i === qIdx ? 6 : 5 }]} />
          ))}
        </View>

        {/* Progress bar */}
        <View style={s.progTrack}>
          <View style={[s.progFill, { width: `${progress}%` as any }]} />
        </View>

        {/* Mascot */}
        <View style={s.mascotRow}>
          <Text style={s.mascot}>🧑‍🏫</Text>
          <View style={s.bubble}>
            <Text style={s.bubbleTxt}>{q.q}</Text>
          </View>
        </View>

        {/* Options */}
        {q.opts.map((opt, i) => {
          const isCorrect = i === q.c;
          const isWrong = picked === i && !isCorrect;
          const showResult = isAnswered;
          return (
            <TouchableOpacity
              key={i}
              style={[
                s.choice,
                showResult && isCorrect ? s.choiceOk : showResult && isWrong ? s.choiceWrong : {},
              ]}
              onPress={() => handlePick(i)}
              disabled={isAnswered}
            >
              <View style={[s.letter, showResult && isCorrect ? s.letterOk : showResult && isWrong ? s.letterWrong : {}]}>
                <Text style={[s.letterTxt, showResult && (isCorrect || isWrong) ? { color: '#fff' } : {}]}>
                  {String.fromCharCode(65 + i)}
                </Text>
              </View>
              <Text style={[
                s.choiceTxt,
                showResult && isCorrect ? { color: Colors.tealDark } : showResult && isWrong ? { color: Colors.coralDark } : {},
              ]}>
                {opt}
              </Text>
              {showResult && isCorrect && <Ionicons name="checkmark-circle" size={18} color={Colors.teal} />}
              {showResult && isWrong && <Ionicons name="close-circle" size={18} color={Colors.coral} />}
            </TouchableOpacity>
          );
        })}

        {/* Hint */}
        {isAnswered && picked !== q.c && (
          <View style={s.hintBox}>
            <Ionicons name="bulb-outline" size={14} color={Colors.amberDark} />
            <Text style={s.hintTxt}> {q.hint}</Text>
          </View>
        )}

        {/* Next button */}
        {isAnswered && (
          <TouchableOpacity style={s.nextBtn} onPress={handleNext}>
            <Text style={s.nextTxt}>
              {qIdx < QUIZ.length - 1 ? 'Next question' : 'See results'}
            </Text>
            <Ionicons name="arrow-forward" size={16} color="#fff" />
          </TouchableOpacity>
        )}

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg },
  scroll: { flex: 1, paddingHorizontal: 20 },

  header: {
    flexDirection: 'row', alignItems: 'center',
    marginTop: 10, marginBottom: 14, gap: 10,
  },
  backBtn: { padding: 4 },
  title: { flex: 1, fontWeight: '900', fontSize: 15, color: Colors.textPrimary, letterSpacing: -0.2 },
  qTag: {
    backgroundColor: Colors.purpleLight,
    borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5,
  },
  qTagTxt: { fontSize: 11, fontWeight: '800', color: Colors.purpleDark },

  // Progress dots — taller, rounder
  dotsRow: { flexDirection: 'row', gap: 5, marginBottom: 12 },
  dot: { borderRadius: 4, height: 6 },

  progTrack: {
    height: 6, backgroundColor: Colors.bgTertiary,
    borderRadius: 3, overflow: 'hidden', marginBottom: 20,
  },
  progFill: { height: '100%', borderRadius: 3, backgroundColor: Colors.purple },

  // Mascot + question bubble
  mascotRow: { alignItems: 'center', gap: 10, marginBottom: 20 },
  mascot: { fontSize: 48 },
  bubble: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    paddingHorizontal: 20, paddingVertical: 16,
    maxWidth: 300,
    shadowColor: Colors.textPrimary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
    borderWidth: 1,
    borderColor: Colors.borderTertiary,
  },
  bubbleTxt: {
    fontSize: 15, fontWeight: '700',
    color: Colors.textPrimary, textAlign: 'center', lineHeight: 23,
  },

  // Option rows
  choice: {
    flexDirection: 'row', alignItems: 'center', gap: 13,
    padding: 15, borderRadius: 16, marginBottom: 10,
    borderWidth: 1.5, borderColor: Colors.borderTertiary,
    backgroundColor: Colors.white,
    shadowColor: Colors.textPrimary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  choiceOk: { borderColor: Colors.teal, backgroundColor: Colors.tealLight },
  choiceWrong: { borderColor: Colors.coral, backgroundColor: Colors.coralLight },
  letter: {
    width: 32, height: 32, borderRadius: 10,
    backgroundColor: Colors.bgSecondary,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  letterOk: { backgroundColor: Colors.teal },
  letterWrong: { backgroundColor: Colors.coral },
  letterTxt: { fontSize: 13, fontWeight: '900', color: Colors.textSecondary },
  choiceTxt: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary, flex: 1, lineHeight: 20 },

  // Hint
  hintBox: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    backgroundColor: Colors.amberLight,
    borderRadius: 14, padding: 14, marginTop: 10,
    borderWidth: 1, borderColor: `${Colors.amber}40`,
  },
  hintTxt: { fontSize: 13, fontWeight: '600', color: Colors.amberDark, flex: 1, lineHeight: 19 },

  // Next button
  nextBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, backgroundColor: Colors.purple,
    borderRadius: 16, paddingVertical: 15, marginTop: 16,
    shadowColor: Colors.purple,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  nextTxt: { color: '#fff', fontSize: 14, fontWeight: '800' },
});
