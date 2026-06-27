import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { Colors } from '../constants/Colors';
import { SENTS, LYRICS, QUIZ } from '../constants/Data';
import WaveBar from '../components/WaveBar';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type GrpPhase = 'learn' | 'recording' | 'analyzing' | 'results';
type EvalResult = { si: number; accuracy: number; wordScores: boolean[] };

const TABS = ['🎵 Full Melody', '📚 3-Group', '🎤 Repeat', '🧩 Fill-in', '⏱ Speed'];
const GROUP_SIZE = 3;
const PITCHES = [1.15, 0.88, 1.22, 0.82];
const RATES_MEL = [0.40, 0.38, 0.42, 0.36];
const PAUSES_MEL = [350, 380, 340, 420];

export default function PracticeScreen() {
  const nav = useNavigation<Nav>();
  const [tab, setTab] = useState(0);

  // Tab 0: Full Melody
  const [pmlPlaying, setPmlPlaying] = useState(false);
  const [pmlSi, setPmlSi] = useState(0);
  const [pmlLi, setPmlLi] = useState(-1);
  const [doneSents, setDoneSents] = useState<number[]>([]);
  const pmlRef = useRef(false);
  const pmlTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Tab 1: 3-Group
  const [grpPhase, setGrpPhase] = useState<GrpPhase>('learn');
  const [grpPlaying, setGrpPlaying] = useState(false);
  const [grpActiveSi, setGrpActiveSi] = useState(-1);
  const [grpActiveLi, setGrpActiveLi] = useState(-1);
  const [recSecs, setRecSecs] = useState(0);
  const [evalResults, setEvalResults] = useState<EvalResult[]>([]);
  const [analyzeStep, setAnalyzeStep] = useState(0);
  const grpRef = useRef(false);
  const grpStopAt = useRef<number | null>(null);
  const grpTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const analyzeTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const recDotAnim = useRef(new Animated.Value(1)).current;
  const recDotLoop = useRef<Animated.CompositeAnimation | null>(null);

  // Tab 2: Repeat
  const [recOn, setRecOn] = useState(false);
  const recAnim = useRef(new Animated.Value(1)).current;
  const recLoop = useRef<Animated.CompositeAnimation | null>(null);

  // Tab 3: Fill-in
  const [fillA, setFillA] = useState('');
  const [fillB, setFillB] = useState('');
  const [fillResult, setFillResult] = useState<'idle' | 'ok' | 'wrong'>('idle');
  const [showHint, setShowHint] = useState(false);

  // Tab 4: Speed
  const [spdPhase, setSpdPhase] = useState<'start' | 'game'>('start');
  const [spdSecs, setSpdSecs] = useState(20);
  const [spdQ, setSpdQ] = useState(0);
  const [spdScore, setSpdScore] = useState(0);
  const [spdPicked, setSpdPicked] = useState<number | null>(null);
  const spdInt = useRef<ReturnType<typeof setInterval> | null>(null);
  const spdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      pmlRef.current = false;
      grpRef.current = false;
      Speech.stop();
      if (pmlTimer.current) clearTimeout(pmlTimer.current);
      if (grpTimer.current) clearTimeout(grpTimer.current);
      if (recInterval.current) clearInterval(recInterval.current);
      if (spdInt.current) clearInterval(spdInt.current);
      if (spdTimer.current) clearTimeout(spdTimer.current);
      analyzeTimers.current.forEach(clearTimeout);
      recLoop.current?.stop();
      recDotLoop.current?.stop();
    };
  }, []);

  // ── Full Melody ──
  const playPMLLine = (si: number, li: number) => {
    if (!pmlRef.current) return;
    setPmlSi(si); setPmlLi(li);
    Speech.speak(LYRICS[si]?.[li] ?? '', {
      pitch: PITCHES[li], rate: RATES_MEL[li], volume: 0.95,
      onDone: () => {
        if (!pmlRef.current) return;
        pmlTimer.current = setTimeout(() => {
          if (!pmlRef.current) return;
          if (li < 3) { playPMLLine(si, li + 1); }
          else {
            setDoneSents(p => [...p, si]); setPmlLi(-1);
            if (si < SENTS.length - 1) {
              pmlTimer.current = setTimeout(() => { if (pmlRef.current) playPMLLine(si + 1, 0); }, 480);
            } else { pmlRef.current = false; setPmlPlaying(false); }
          }
        }, PAUSES_MEL[li]);
      },
      onError: () => { pmlRef.current = false; setPmlPlaying(false); },
      onStopped: () => {},
    });
  };
  const togglePML = () => {
    if (pmlPlaying) { pmlRef.current = false; setPmlPlaying(false); setPmlLi(-1); Speech.stop(); }
    else { pmlRef.current = true; setPmlPlaying(true); setPmlSi(0); setPmlLi(-1); setDoneSents([]); playPMLLine(0, 0); }
  };
  const resetPML = () => { pmlRef.current = false; setPmlPlaying(false); setPmlSi(0); setPmlLi(-1); setDoneSents([]); Speech.stop(); };

  // ── Group Practice ──
  const stopGrp = () => {
    grpRef.current = false; setGrpPlaying(false); setGrpActiveSi(-1); setGrpActiveLi(-1);
    Speech.stop(); if (grpTimer.current) clearTimeout(grpTimer.current);
  };

  const playGrpLine = (si: number, li: number) => {
    if (!grpRef.current) return;
    setGrpActiveSi(si); setGrpActiveLi(li);
    Speech.speak(LYRICS[si]?.[li] ?? '', {
      pitch: PITCHES[li], rate: RATES_MEL[li], volume: 0.95,
      onDone: () => {
        if (!grpRef.current) return;
        grpTimer.current = setTimeout(() => {
          if (!grpRef.current) return;
          if (li < 3) { playGrpLine(si, li + 1); }
          else {
            setGrpActiveLi(-1);
            const isEnd = grpStopAt.current !== null ? si >= grpStopAt.current : si >= GROUP_SIZE - 1;
            if (isEnd) { grpRef.current = false; setGrpPlaying(false); setGrpActiveSi(-1); }
            else { grpTimer.current = setTimeout(() => { if (grpRef.current) playGrpLine(si + 1, 0); }, 480); }
          }
        }, PAUSES_MEL[li]);
      },
      onError: () => { grpRef.current = false; setGrpPlaying(false); },
      onStopped: () => {},
    });
  };

  const toggleGrpAll = () => {
    if (grpPlaying) { stopGrp(); }
    else { grpStopAt.current = null; grpRef.current = true; setGrpPlaying(true); playGrpLine(0, 0); }
  };

  const playGrpOne = (si: number) => {
    if (grpPlaying && grpActiveSi === si) { stopGrp(); return; }
    stopGrp();
    setTimeout(() => {
      grpStopAt.current = si; grpRef.current = true; setGrpPlaying(true); playGrpLine(si, 0);
    }, 50);
  };

  const startRecording = () => {
    stopGrp();
    setGrpPhase('recording'); setRecSecs(0);
    recDotLoop.current = Animated.loop(Animated.sequence([
      Animated.timing(recDotAnim, { toValue: 0.15, duration: 500, useNativeDriver: true }),
      Animated.timing(recDotAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
    ]));
    recDotLoop.current.start();
    recInterval.current = setInterval(() => setRecSecs(s => s + 1), 1000);
  };

  const stopRecording = () => {
    if (recInterval.current) clearInterval(recInterval.current);
    recDotLoop.current?.stop();
    setGrpPhase('analyzing'); setAnalyzeStep(0);
    analyzeTimers.current.forEach(clearTimeout);
    const t1 = setTimeout(() => setAnalyzeStep(1), 600);
    const t2 = setTimeout(() => setAnalyzeStep(2), 1300);
    const t3 = setTimeout(() => setAnalyzeStep(3), 2000);
    const t4 = setTimeout(() => {
      const results: EvalResult[] = [0, 1, 2].map(si => {
        const words = SENTS[si].split(' ');
        const wordScores = words.map(() => Math.random() > 0.23);
        const accuracy = Math.round((wordScores.filter(Boolean).length / words.length) * 100);
        return { si, accuracy, wordScores };
      });
      setEvalResults(results);
      setGrpPhase('results');
    }, 2700);
    analyzeTimers.current = [t1, t2, t3, t4];
  };

  const resetGrp = () => {
    stopGrp(); setGrpPhase('learn'); setRecSecs(0); setEvalResults([]); setAnalyzeStep(0);
    if (recInterval.current) clearInterval(recInterval.current);
    analyzeTimers.current.forEach(clearTimeout);
    recDotLoop.current?.stop();
    Animated.timing(recDotAnim, { toValue: 1, duration: 150, useNativeDriver: true }).start();
  };

  // ── Repeat ──
  const toggleRec = () => {
    if (recOn) {
      setRecOn(false); recLoop.current?.stop();
      Animated.timing(recAnim, { toValue: 1, duration: 200, useNativeDriver: true }).start();
      setTimeout(() => nav.navigate('Feedback'), 350);
    } else {
      setRecOn(true);
      recLoop.current = Animated.loop(Animated.sequence([
        Animated.timing(recAnim, { toValue: 1.08, duration: 550, useNativeDriver: true }),
        Animated.timing(recAnim, { toValue: 1, duration: 550, useNativeDriver: true }),
      ]));
      recLoop.current.start();
    }
  };

  // ── Fill-in ──
  const checkFill = () => {
    const ok = fillA.trim().toLowerCase() === 'sunlight' && fillB.trim().toLowerCase() === 'chloroplasts';
    setFillResult(ok ? 'ok' : 'wrong');
    if (!ok) setShowHint(true);
    else setTimeout(() => nav.navigate('Feedback'), 700);
  };

  // ── Speed ──
  const startSpeed = () => {
    setSpdPhase('game'); setSpdSecs(20); setSpdQ(0); setSpdScore(0); setSpdPicked(null);
    spdInt.current = setInterval(() => {
      setSpdSecs(prev => {
        if (prev <= 1) { clearInterval(spdInt.current!); setTimeout(() => nav.navigate('Feedback'), 400); return 0; }
        return prev - 1;
      });
    }, 1000);
  };
  const pickSpd = (i: number) => {
    if (spdPicked !== null) return;
    setSpdPicked(i);
    if (i === QUIZ[spdQ].c) setSpdScore(s => s + 1);
    spdTimer.current = setTimeout(() => {
      setSpdPicked(null);
      if (spdQ + 1 >= QUIZ.length) { clearInterval(spdInt.current!); setTimeout(() => nav.navigate('Feedback'), 400); }
      else setSpdQ(q => q + 1);
    }, 800);
  };
  const curQ = QUIZ[spdQ] ?? QUIZ[0];

  // derived
  const overallScore = evalResults.length > 0
    ? Math.round(evalResults.reduce((sum, r) => sum + r.accuracy, 0) / evalResults.length)
    : 0;
  const missedWords = [...new Set(
    evalResults.flatMap(r => SENTS[r.si].split(' ').filter((_, wi) => !r.wordScores[wi]))
  )];

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => nav.goBack()} style={s.backBtn}>
          <Ionicons name="arrow-back" size={20} color={Colors.textSecondary} />
        </TouchableOpacity>
        <Text style={s.title}>Practice</Text>
        <View style={s.streakBadge}>
          <Ionicons name="flame" size={13} color={Colors.amber} />
          <Text style={s.streakTxt}>7 streak</Text>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.tabScroll} contentContainerStyle={s.tabContent}>
        {TABS.map((t, i) => (
          <TouchableOpacity key={i} style={[s.tabBtn, tab === i && s.tabBtnA]} onPress={() => setTab(i)}>
            <Text style={[s.tabTxt, tab === i && s.tabTxtA]}>{t}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}>

        {/* ── Tab 0: Full Melody ── */}
        {tab === 0 && (
          <View>
            <View style={s.mascotRow}>
              <Text style={s.mascot}>🧑‍🏫</Text>
              <View style={s.bubble}><Text style={s.bubbleTxt}>{pmlPlaying ? `Sentence ${pmlSi + 1} of ${SENTS.length}…` : 'Tap play — hear every sentence as a melody!'}</Text></View>
            </View>
            {SENTS.map((sent, si) => (
              <View key={si} style={[s.pfCard, { opacity: pmlPlaying ? (si === pmlSi ? 1 : si < pmlSi ? 0.65 : 0.42) : 1 }]}>
                <View style={s.pfHeader}>
                  <View style={s.pfNum}><Text style={s.pfNumTxt}>{si + 1}</Text></View>
                  <Text style={s.pfSent} numberOfLines={1}>{sent}</Text>
                  {doneSents.includes(si) && (
                    <View style={s.doneBadge}><Ionicons name="checkmark" size={11} color={Colors.tealDark} /><Text style={s.doneTxt}> Done</Text></View>
                  )}
                </View>
                <View style={s.pfDiv} />
                <Text style={s.pfMelLbl}>Melody</Text>
                {LYRICS[si].map((line, li) => (
                  <View key={li} style={[s.pfLine, si === pmlSi && pmlLi === li && s.pfLineHL]}>
                    <View style={[s.pfBar, { opacity: si === pmlSi && pmlLi === li ? 1 : 0 }]} />
                    <Text style={s.pfLineTxt}>{line}</Text>
                  </View>
                ))}
              </View>
            ))}
            <View style={s.pmlBtnRow}>
              <TouchableOpacity style={[s.btn, s.btnPurple, { flex: 2 }]} onPress={togglePML}>
                <Ionicons name={pmlPlaying ? 'pause' : 'musical-notes'} size={16} color="#fff" />
                <Text style={s.btnTxtW}>{pmlPlaying ? 'Pause' : 'Play full lesson melody'}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.btn, s.btnOutline, { flex: 1 }]} onPress={resetPML}>
                <Ionicons name="reload" size={16} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ── Tab 1: 3-Group Practice ── */}
        {tab === 1 && (
          <View>

            {/* LEARN */}
            {grpPhase === 'learn' && (
              <View>
                <View style={s.grpBanner}>
                  <Text style={s.grpBannerTitle}>📚 Learn 3 Sentences Together</Text>
                  <Text style={s.grpBannerSub}>Listen to each melody, then record yourself saying all 3!</Text>
                </View>
                {[0, 1, 2].map(si => (
                  <View key={si} style={[s.grpCard, grpActiveSi === si && s.grpCardActive]}>
                    <View style={s.grpCardHead}>
                      <View style={[s.grpNum, grpActiveSi === si && { backgroundColor: Colors.teal }]}>
                        <Text style={s.grpNumTxt}>{si + 1}</Text>
                      </View>
                      <Text style={s.grpSentTxt}>{SENTS[si]}</Text>
                      <TouchableOpacity onPress={() => playGrpOne(si)}>
                        <Ionicons
                          name={grpPlaying && grpActiveSi === si ? 'pause-circle' : 'play-circle'}
                          size={30} color={grpActiveSi === si ? Colors.teal : Colors.purple}
                        />
                      </TouchableOpacity>
                    </View>
                    <View style={s.grpMelBox}>
                      <Text style={s.grpMelLabel}>🎵 Melody</Text>
                      {LYRICS[si].map((line, li) => (
                        <View key={li} style={[s.grpLyricRow, grpActiveSi === si && grpActiveLi === li && s.grpLyricRowHL]}>
                          <Text style={[s.grpNote, grpActiveSi === si && grpActiveLi === li && s.grpNoteHL]}>♪</Text>
                          <Text style={[s.grpLyricTxt, grpActiveSi === si && grpActiveLi === li && s.grpLyricTxtHL]}>{line}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                ))}
                <View style={s.grpBtnRow}>
                  <TouchableOpacity style={[s.btn, s.btnOutline, { flex: 1 }]} onPress={toggleGrpAll}>
                    <Ionicons name={grpPlaying && grpStopAt.current === null ? 'pause' : 'play'} size={15} color={Colors.purple} />
                    <Text style={[s.btnTxtD, { color: Colors.purple }]}>
                      {grpPlaying && grpStopAt.current === null ? ' Pause' : ' Play all'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[s.btn, s.btnCoral, { flex: 2 }]} onPress={startRecording}>
                    <Ionicons name="mic" size={16} color="#fff" />
                    <Text style={s.btnTxtW}>I'm ready — Record!</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* RECORDING */}
            {grpPhase === 'recording' && (
              <View>
                <View style={s.recPhaseBox}>
                  <Text style={s.recPhaseTitle}>🎤 Say all 3 sentences!</Text>
                  <Text style={s.recPhaseSub}>Speak clearly at your own pace</Text>
                </View>
                {[0, 1, 2].map(si => (
                  <View key={si} style={s.recRefRow}>
                    <View style={s.recRefNum}><Text style={s.recRefNumTxt}>{si + 1}</Text></View>
                    <Text style={s.recRefTxt}>{SENTS[si]}</Text>
                  </View>
                ))}
                <View style={s.recIndicator}>
                  <Animated.View style={[s.recDot, { opacity: recDotAnim }]} />
                  <Text style={s.recTimer}>
                    {Math.floor(recSecs / 60)}:{String(recSecs % 60).padStart(2, '0')}
                  </Text>
                  <Text style={s.recLiveLabel}>Recording…</Text>
                </View>
                <View style={s.waveRow}>
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => <WaveBar key={i} index={i} color={Colors.coral} />)}
                </View>
                <TouchableOpacity style={[s.btn, s.btnCoral, { marginTop: 16 }]} onPress={stopRecording}>
                  <Ionicons name="stop-circle" size={18} color="#fff" />
                  <Text style={s.btnTxtW}>Stop & Evaluate</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* ANALYZING */}
            {grpPhase === 'analyzing' && (
              <View style={s.analyzeBox}>
                <Text style={s.analyzeEmoji}>🤖</Text>
                <Text style={s.analyzeTitle}>Evaluating your performance…</Text>
                <Text style={s.analyzeSub}>Checking pronunciation, accuracy & rhythm</Text>
                <View style={s.waveRow}>
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => <WaveBar key={i} index={i} color={Colors.purple} />)}
                </View>
                <View style={s.analyzeStepList}>
                  {['Pronunciation', 'Word accuracy', 'Rhythm & flow'].map((label, i) => (
                    <View key={i} style={s.analyzeStepRow}>
                      <Ionicons
                        name={analyzeStep > i ? 'checkmark-circle' : 'ellipse-outline'}
                        size={18}
                        color={analyzeStep > i ? Colors.teal : Colors.textTertiary}
                      />
                      <Text style={[s.analyzeStepTxt, analyzeStep > i && { color: Colors.teal }]}>{label}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* RESULTS */}
            {grpPhase === 'results' && (
              <View>
                <View style={[s.overallCard, {
                  backgroundColor: overallScore >= 80 ? Colors.tealLight : overallScore >= 60 ? Colors.amberLight : Colors.coralLight,
                  borderColor: overallScore >= 80 ? Colors.teal : overallScore >= 60 ? Colors.amber : Colors.coral,
                }]}>
                  <Text style={s.overallEmoji}>{overallScore >= 80 ? '🌟' : overallScore >= 60 ? '😊' : '💪'}</Text>
                  <Text style={[s.overallPct, {
                    color: overallScore >= 80 ? Colors.tealDark : overallScore >= 60 ? Colors.amberDark : Colors.coralDark,
                  }]}>{overallScore}%</Text>
                  <Text style={s.overallLabel}>Overall Score</Text>
                  <View style={s.starsRow}>
                    {[1, 2, 3, 4, 5].map(n => (
                      <Text key={n} style={s.starTxt}>{n <= Math.round(overallScore / 20) ? '⭐' : '☆'}</Text>
                    ))}
                  </View>
                </View>

                {evalResults.map((res) => (
                  <View key={res.si} style={s.evalCard}>
                    <View style={s.evalCardHead}>
                      <View style={s.grpNum}><Text style={s.grpNumTxt}>{res.si + 1}</Text></View>
                      <Text style={s.evalSentTxt} numberOfLines={2}>{SENTS[res.si]}</Text>
                      <View style={[s.evalBadge, {
                        backgroundColor: res.accuracy >= 80 ? Colors.tealLight : res.accuracy >= 60 ? Colors.amberLight : Colors.coralLight,
                      }]}>
                        <Text style={[s.evalBadgeTxt, {
                          color: res.accuracy >= 80 ? Colors.tealDark : res.accuracy >= 60 ? Colors.amberDark : Colors.coralDark,
                        }]}>{res.accuracy}%</Text>
                      </View>
                    </View>
                    <View style={s.evalBarTrack}>
                      <View style={[s.evalBarFill, {
                        width: `${res.accuracy}%` as any,
                        backgroundColor: res.accuracy >= 80 ? Colors.teal : res.accuracy >= 60 ? Colors.amber : Colors.coral,
                      }]} />
                    </View>
                    <View style={s.wordChips}>
                      {SENTS[res.si].split(' ').map((word, wi) => (
                        <View key={wi} style={[s.wordChip, {
                          backgroundColor: res.wordScores[wi] ? Colors.tealLight : Colors.coralLight,
                        }]}>
                          <Text style={[s.wordChipTxt, {
                            color: res.wordScores[wi] ? Colors.tealDark : Colors.coralDark,
                          }]}>{word}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                ))}

                {missedWords.length > 0 && (
                  <View style={s.tipBox}>
                    <Ionicons name="bulb-outline" size={16} color={Colors.amberDark} />
                    <View style={{ flex: 1, marginLeft: 8 }}>
                      <Text style={s.tipTitle}>Focus on these words 💡</Text>
                      <Text style={s.tipWords}>{missedWords.slice(0, 6).join('  ·  ')}</Text>
                    </View>
                  </View>
                )}

                <View style={s.grpBtnRow}>
                  <TouchableOpacity style={[s.btn, s.btnOutline, { flex: 1 }]} onPress={resetGrp}>
                    <Ionicons name="reload" size={15} color={Colors.textSecondary} />
                    <Text style={s.btnTxtD}> Retry</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[s.btn, s.btnPurple, { flex: 2 }]} onPress={() => nav.navigate('Quiz')}>
                    <Ionicons name="help-circle-outline" size={16} color="#fff" />
                    <Text style={s.btnTxtW}>Take the quiz</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        )}

        {/* ── Tab 2: Repeat ── */}
        {tab === 2 && (
          <View>
            <View style={s.mascotRow}>
              <Text style={s.mascot}>🧑‍🏫</Text>
              <View style={s.bubble}><Text style={s.bubbleTxt}>{recOn ? "I'm listening! 👂" : 'Listen carefully, then repeat!'}</Text></View>
            </View>
            <View style={s.repeatCard}><Text style={s.repeatTxt}>{SENTS[0]}</Text></View>
            <View style={s.playBtnsRow}>
              <TouchableOpacity style={[s.btn, s.btnOutline, { flex: 1 }]} onPress={() => Speech.speak(LYRICS[0][0], { pitch: 1.15, rate: 0.40 })}>
                <Ionicons name="musical-notes-outline" size={14} color={Colors.textSecondary} />
                <Text style={s.btnTxtD}> Melody</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.btn, s.btnOutline, { flex: 1 }]} onPress={() => Speech.speak(SENTS[0], { pitch: 1.0, rate: 0.75 })}>
                <Ionicons name="volume-high-outline" size={14} color={Colors.textSecondary} />
                <Text style={s.btnTxtD}> Normal</Text>
              </TouchableOpacity>
            </View>
            <View style={s.recCenter}>
              <Animated.View style={{ transform: [{ scale: recAnim }] }}>
                <TouchableOpacity style={[s.recBtn, recOn ? s.recBtnOn : s.recBtnIdle]} onPress={toggleRec}>
                  <Ionicons name="mic" size={29} color="#fff" />
                </TouchableOpacity>
              </Animated.View>
              <Text style={[s.recLbl, recOn && { color: Colors.coral }]}>
                {recOn ? 'Recording… tap to stop' : 'Tap to record your voice'}
              </Text>
            </View>
          </View>
        )}

        {/* ── Tab 3: Fill-in ── */}
        {tab === 3 && (
          <View>
            <Text style={s.fillTitle}>Fill in the missing words</Text>
            <View style={[s.fillCard, fillResult === 'ok' ? s.fillOk : fillResult === 'wrong' ? s.fillWrong : {}]}>
              <Text style={s.fillLabel}>Plants use this to make food:</Text>
              <TextInput value={fillA} onChangeText={t => { setFillA(t); setFillResult('idle'); }}
                placeholder="sunlight?" placeholderTextColor={Colors.purple}
                style={[s.fillInput, fillResult === 'ok' && s.fillInputOk, fillResult === 'wrong' && s.fillInputWrong]} />
              <Text style={[s.fillLabel, { marginTop: 14 }]}>Food is made inside structures called:</Text>
              <TextInput value={fillB} onChangeText={t => { setFillB(t); setFillResult('idle'); }}
                placeholder="chloroplasts?" placeholderTextColor={Colors.purple}
                style={[s.fillInput, fillResult === 'ok' && s.fillInputOk, fillResult === 'wrong' && s.fillInputWrong]} />
            </View>
            {showHint && (
              <View style={s.hintBox}>
                <Ionicons name="bulb-outline" size={14} color={Colors.amberDark} />
                <Text style={s.hintTxt}> Answers: sunlight · chloroplasts</Text>
              </View>
            )}
            <TouchableOpacity style={[s.btn, s.btnPurple]} onPress={checkFill}>
              <Ionicons name="checkmark" size={16} color="#fff" />
              <Text style={s.btnTxtW}>Check answers</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ── Tab 4: Speed ── */}
        {tab === 4 && (
          <View>
            {spdPhase === 'start' && (
              <View style={s.spdStart}>
                <Text style={s.spdIcon}>⏱</Text>
                <Text style={s.spdTitle}>Speed Challenge</Text>
                <Text style={s.spdSub}>Answer {QUIZ.length} questions before time runs out!</Text>
                <TouchableOpacity style={[s.btn, s.btnPurple]} onPress={startSpeed}>
                  <Ionicons name="play" size={16} color="#fff" />
                  <Text style={s.btnTxtW}>Start challenge</Text>
                </TouchableOpacity>
              </View>
            )}
            {spdPhase === 'game' && (
              <View>
                <View style={s.spdRow}>
                  <View style={[s.spdBox, { backgroundColor: Colors.purpleLight }]}>
                    <Text style={[s.spdNum, { color: spdSecs <= 5 ? Colors.coral : Colors.purple }]}>
                      0:{String(spdSecs).padStart(2, '0')}
                    </Text>
                    <Text style={s.spdSubLbl}>time left</Text>
                  </View>
                  <View style={[s.spdBox, { backgroundColor: Colors.tealLight }]}>
                    <Text style={[s.spdNum, { color: Colors.teal }]}>{spdScore}/{QUIZ.length}</Text>
                    <Text style={s.spdSubLbl}>score</Text>
                  </View>
                </View>
                <View style={s.spdQBox}><Text style={s.spdQTxt}>{curQ.q}</Text></View>
                {curQ.opts.map((opt, i) => {
                  const isCorrect = i === curQ.c;
                  const isWrong = spdPicked === i && !isCorrect;
                  const show = spdPicked !== null;
                  return (
                    <TouchableOpacity key={i}
                      style={[s.choice, show && isCorrect ? s.choiceOk : show && isWrong ? s.choiceWrong : {}]}
                      onPress={() => pickSpd(i)} disabled={spdPicked !== null}>
                      <View style={[s.choiceLtr, show && isCorrect ? s.ltrOk : show && isWrong ? s.ltrWrong : {}]}>
                        <Text style={[s.choiceLtrTxt, show && (isCorrect || isWrong) && { color: '#fff' }]}>
                          {String.fromCharCode(65 + i)}
                        </Text>
                      </View>
                      <Text style={[s.choiceTxt, show && isCorrect ? { color: Colors.tealDark } : show && isWrong ? { color: Colors.coralDark } : {}]}>
                        {opt}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>
        )}

        <View style={{ height: 24 }} />
      </ScrollView>

      <View style={s.bnav}>
        {[
          { icon: 'home-outline', label: 'Home', onPress: () => nav.navigate('MainTabs') },
          { icon: 'book-outline', label: 'Learn', onPress: () => nav.navigate('MainTabs', { screen: 'Learn' }) },
          { icon: 'game-controller', label: 'Practice', onPress: () => {} },
          { icon: 'person-outline', label: 'Profile', onPress: () => nav.navigate('MainTabs', { screen: 'Profile' }) },
        ].map((item, i) => (
          <TouchableOpacity key={i} style={s.bni} onPress={item.onPress}>
            <View style={[s.bniIcon, i === 2 && { backgroundColor: Colors.purpleLight }]}>
              <Ionicons name={item.icon as any} size={20} color={i === 2 ? Colors.purple : Colors.textTertiary} />
            </View>
            <Text style={[s.bniLbl, i === 2 && { color: Colors.purple }]}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg },

  // Header
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 18, paddingBottom: 10, paddingTop: 4, gap: 10,
  },
  backBtn: { padding: 4 },
  title: { flex: 1, fontWeight: '900', fontSize: 16, color: Colors.textPrimary, letterSpacing: -0.3 },
  streakBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: Colors.amberLight,
    borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6,
  },
  streakTxt: { fontSize: 12, fontWeight: '800', color: Colors.amberDark },

  // Tab bar
  tabScroll: { flexGrow: 0 },
  tabContent: { paddingHorizontal: 18, gap: 7, paddingBottom: 10 },
  tabBtn: {
    paddingHorizontal: 14, paddingVertical: 9,
    borderRadius: 24,
    borderWidth: 1.5, borderColor: Colors.borderTertiary,
    backgroundColor: Colors.bgSecondary,
  },
  tabBtnA: {
    backgroundColor: Colors.purple, borderColor: Colors.purple,
    shadowColor: Colors.purple,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  tabTxt: { fontSize: 12, fontWeight: '800', color: Colors.textSecondary },
  tabTxtA: { color: '#fff' },

  scroll: { flex: 1, paddingHorizontal: 18 },

  // Mascot
  mascotRow: { alignItems: 'center', gap: 10, marginTop: 10, marginBottom: 16 },
  mascot: { fontSize: 48 },
  bubble: {
    backgroundColor: Colors.white,
    borderRadius: 18, paddingHorizontal: 16, paddingVertical: 11,
    maxWidth: 270,
    borderWidth: 1, borderColor: Colors.borderTertiary,
    shadowColor: Colors.textPrimary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  bubbleTxt: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary, textAlign: 'center', lineHeight: 19 },

  // Tab 0 — Full Melody cards
  pfCard: {
    backgroundColor: Colors.purpleLight,
    borderRadius: 20, padding: 16,
    borderWidth: 1, borderColor: `${Colors.purple}25`,
    marginBottom: 12,
  },
  pfHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  pfNum: { width: 26, height: 26, borderRadius: 8, backgroundColor: Colors.purple, alignItems: 'center', justifyContent: 'center' },
  pfNumTxt: { fontSize: 11, fontWeight: '900', color: '#fff' },
  pfSent: { fontSize: 12, fontWeight: '700', color: Colors.purpleDark, flex: 1 },
  doneBadge: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.tealLight, borderRadius: 20, paddingHorizontal: 9, paddingVertical: 3,
  },
  doneTxt: { fontSize: 11, fontWeight: '800', color: Colors.tealDark },
  pfDiv: { height: 1, backgroundColor: `${Colors.purple}18`, marginBottom: 12 },
  pfMelLbl: {
    fontSize: 10, fontWeight: '800', color: Colors.purpleDark,
    textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 8,
  },
  pfLine: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 7, borderRadius: 10, marginBottom: 4 },
  pfLineHL: { backgroundColor: `${Colors.purple}22` },
  pfBar: { width: 3, height: 20, backgroundColor: Colors.purple, borderRadius: 2, flexShrink: 0 },
  pfLineTxt: { fontSize: 13, fontWeight: '700', color: Colors.purpleDark },
  pmlBtnRow: { flexDirection: 'row', gap: 9, marginTop: 8 },

  // Tab 1 shared
  grpBtnRow: { flexDirection: 'row', gap: 9, marginTop: 10 },
  grpNum: { width: 26, height: 26, borderRadius: 8, backgroundColor: Colors.purple, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  grpNumTxt: { fontSize: 11, fontWeight: '900', color: '#fff' },

  // Tab 1 learn
  grpBanner: {
    backgroundColor: Colors.purpleLight,
    borderRadius: 18, padding: 16, marginBottom: 14,
    borderWidth: 1, borderColor: `${Colors.purple}25`,
  },
  grpBannerTitle: { fontSize: 14, fontWeight: '900', color: Colors.purpleDark, marginBottom: 4 },
  grpBannerSub: { fontSize: 12, color: Colors.purpleDark, opacity: 0.8, lineHeight: 19 },
  grpCard: {
    backgroundColor: Colors.white,
    borderRadius: 18, borderWidth: 1, borderColor: Colors.borderTertiary,
    marginBottom: 12, overflow: 'hidden',
    shadowColor: Colors.textPrimary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4, elevation: 1,
  },
  grpCardActive: { borderColor: Colors.teal, borderWidth: 1.5 },
  grpCardHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 14 },
  grpSentTxt: { flex: 1, fontSize: 13, fontWeight: '700', color: Colors.textPrimary, lineHeight: 20 },
  grpMelBox: { backgroundColor: Colors.purpleLight, paddingHorizontal: 14, paddingTop: 11, paddingBottom: 13 },
  grpMelLabel: {
    fontSize: 10, fontWeight: '800', color: Colors.purpleDark,
    textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8,
  },
  grpLyricRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 7, paddingVertical: 7, borderRadius: 10, marginBottom: 3 },
  grpLyricRowHL: { backgroundColor: `${Colors.purple}25` },
  grpNote: { fontSize: 14, color: `${Colors.purple}50`, width: 16, flexShrink: 0 },
  grpNoteHL: { color: Colors.purple },
  grpLyricTxt: { fontSize: 13, fontWeight: '700', color: Colors.purpleDark, lineHeight: 20, flex: 1 },
  grpLyricTxtHL: { color: Colors.purpleDark, fontWeight: '800' },

  // Tab 1 recording
  recPhaseBox: {
    backgroundColor: Colors.coralLight, borderRadius: 18,
    padding: 16, marginBottom: 14, alignItems: 'center',
    borderWidth: 1, borderColor: `${Colors.coral}30`,
  },
  recPhaseTitle: { fontSize: 16, fontWeight: '900', color: Colors.coralDark, marginBottom: 4 },
  recPhaseSub: { fontSize: 12, color: Colors.coralDark, opacity: 0.8 },
  recRefRow: {
    flexDirection: 'row', gap: 10, alignItems: 'flex-start',
    padding: 12, backgroundColor: Colors.bgSecondary,
    borderRadius: 14, marginBottom: 8,
    borderWidth: 1, borderColor: Colors.borderTertiary,
  },
  recRefNum: { width: 24, height: 24, borderRadius: 7, backgroundColor: Colors.coral, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  recRefNumTxt: { fontSize: 10, fontWeight: '900', color: '#fff' },
  recRefTxt: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary, lineHeight: 20, flex: 1 },
  recIndicator: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: Colors.coralLight, borderRadius: 14, padding: 13, marginVertical: 14,
    borderWidth: 1, borderColor: `${Colors.coral}30`,
  },
  recDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.coral },
  recTimer: { fontSize: 22, fontWeight: '900', color: Colors.coral, letterSpacing: 3 },
  recLiveLabel: { fontSize: 12, fontWeight: '800', color: Colors.coral },
  waveRow: { flexDirection: 'row', gap: 3, alignItems: 'flex-end', justifyContent: 'center', height: 30 },

  // Tab 1 analyzing
  analyzeBox: { alignItems: 'center', paddingVertical: 28, gap: 8 },
  analyzeEmoji: { fontSize: 56, marginBottom: 4 },
  analyzeTitle: { fontSize: 17, fontWeight: '900', color: Colors.textPrimary },
  analyzeSub: { fontSize: 12, color: Colors.textSecondary, textAlign: 'center', marginBottom: 12, lineHeight: 18 },
  analyzeStepList: { width: '100%', gap: 10, marginTop: 16 },
  analyzeStepRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: Colors.bgSecondary, borderRadius: 14, padding: 13,
    borderWidth: 1, borderColor: Colors.borderTertiary,
  },
  analyzeStepTxt: { fontSize: 13, fontWeight: '700', color: Colors.textTertiary },

  // Tab 1 results
  overallCard: {
    borderRadius: 20, borderWidth: 1.5, padding: 22,
    alignItems: 'center', marginBottom: 16,
  },
  overallEmoji: { fontSize: 44, marginBottom: 4 },
  overallPct: { fontSize: 44, fontWeight: '900', lineHeight: 50, letterSpacing: -1 },
  overallLabel: { fontSize: 12, fontWeight: '700', color: Colors.textSecondary, marginBottom: 10 },
  starsRow: { flexDirection: 'row', gap: 5 },
  starTxt: { fontSize: 24 },
  evalCard: {
    backgroundColor: Colors.white, borderRadius: 16,
    borderWidth: 1, borderColor: Colors.borderTertiary,
    padding: 14, marginBottom: 10,
  },
  evalCardHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 9, marginBottom: 10 },
  evalSentTxt: { flex: 1, fontSize: 12, fontWeight: '700', color: Colors.textPrimary, lineHeight: 18 },
  evalBadge: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  evalBadgeTxt: { fontSize: 11, fontWeight: '900' },
  evalBarTrack: { height: 7, backgroundColor: Colors.bgSecondary, borderRadius: 4, overflow: 'hidden', marginBottom: 10 },
  evalBarFill: { height: '100%', borderRadius: 4 },
  wordChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  wordChip: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5 },
  wordChipTxt: { fontSize: 12, fontWeight: '700' },
  tipBox: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    backgroundColor: Colors.amberLight,
    borderRadius: 16, padding: 14, marginBottom: 12,
    borderWidth: 1, borderColor: `${Colors.amber}40`,
  },
  tipTitle: { fontSize: 12, fontWeight: '800', color: Colors.amberDark, marginBottom: 4 },
  tipWords: { fontSize: 13, fontWeight: '700', color: Colors.amberDark },

  // Tab 2
  repeatCard: {
    backgroundColor: Colors.purpleLight, borderRadius: 18,
    padding: 18, borderWidth: 1, borderColor: `${Colors.purple}25`,
    marginBottom: 16,
  },
  repeatTxt: { fontSize: 14, fontWeight: '700', color: Colors.purpleDark, lineHeight: 24, textAlign: 'center' },
  playBtnsRow: { flexDirection: 'row', gap: 9, marginBottom: 22 },
  recCenter: { alignItems: 'center', gap: 12 },
  recBtn: {
    width: 76, height: 76, borderRadius: 38,
    alignItems: 'center', justifyContent: 'center',
  },
  recBtnIdle: {
    backgroundColor: Colors.purple,
    shadowColor: Colors.purple,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3, shadowRadius: 10, elevation: 7,
  },
  recBtnOn: {
    backgroundColor: Colors.coral,
    shadowColor: Colors.coral,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3, shadowRadius: 10, elevation: 7,
  },
  recLbl: { fontSize: 12, fontWeight: '700', color: Colors.textSecondary },

  // Tab 3
  fillTitle: {
    fontWeight: '900', fontSize: 14, color: Colors.textPrimary,
    marginTop: 10, marginBottom: 14, letterSpacing: -0.2,
  },
  fillCard: {
    backgroundColor: Colors.bgSecondary,
    borderRadius: 16, padding: 17,
    borderWidth: 1, borderColor: Colors.borderTertiary, marginBottom: 13,
  },
  fillOk: { backgroundColor: Colors.tealLight, borderColor: Colors.teal },
  fillWrong: { backgroundColor: Colors.coralLight, borderColor: Colors.coral },
  fillLabel: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary, marginBottom: 9 },
  fillInput: {
    borderWidth: 1.5, borderColor: Colors.purple,
    backgroundColor: Colors.purpleLight,
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11,
    fontSize: 14, fontWeight: '700', color: Colors.purpleDark,
  },
  fillInputOk: { borderColor: Colors.teal, backgroundColor: Colors.tealLight, color: Colors.tealDark },
  fillInputWrong: { borderColor: Colors.coral, backgroundColor: Colors.coralLight, color: Colors.coralDark },
  hintBox: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    backgroundColor: Colors.amberLight,
    borderRadius: 14, padding: 13, marginBottom: 12,
    borderWidth: 1, borderColor: `${Colors.amber}40`,
  },
  hintTxt: { fontSize: 12, fontWeight: '700', color: Colors.amberDark, flex: 1, lineHeight: 18 },

  // Tab 4
  spdStart: { alignItems: 'center', paddingVertical: 26, gap: 10 },
  spdIcon: { fontSize: 62, marginBottom: 4 },
  spdTitle: { fontSize: 20, fontWeight: '900', color: Colors.textPrimary, letterSpacing: -0.3 },
  spdSub: { fontSize: 13, color: Colors.textSecondary, textAlign: 'center', marginBottom: 20, lineHeight: 20 },
  spdRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  spdBox: {
    flex: 1, borderRadius: 16, paddingVertical: 14,
    alignItems: 'center', gap: 4,
    shadowColor: Colors.textPrimary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  spdNum: { fontSize: 26, fontWeight: '900', letterSpacing: -0.5 },
  spdSubLbl: { fontSize: 11, color: Colors.textSecondary, fontWeight: '600' },
  spdQBox: {
    backgroundColor: Colors.white,
    borderRadius: 16, padding: 16, marginBottom: 12,
    borderWidth: 1, borderColor: Colors.borderTertiary,
    shadowColor: Colors.textPrimary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  spdQTxt: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary, textAlign: 'center', lineHeight: 21 },
  choice: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 14, borderRadius: 15, marginBottom: 9,
    borderWidth: 1.5, borderColor: Colors.borderTertiary,
    backgroundColor: Colors.white,
  },
  choiceOk: { borderColor: Colors.teal, backgroundColor: Colors.tealLight },
  choiceWrong: { borderColor: Colors.coral, backgroundColor: Colors.coralLight },
  choiceLtr: {
    width: 30, height: 30, borderRadius: 9,
    backgroundColor: Colors.bgSecondary,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  ltrOk: { backgroundColor: Colors.teal },
  ltrWrong: { backgroundColor: Colors.coral },
  choiceLtrTxt: { fontSize: 12, fontWeight: '900', color: Colors.textSecondary },
  choiceTxt: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary, flex: 1, lineHeight: 19 },

  // Shared buttons
  btn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 13, borderRadius: 16, gap: 7,
  },
  btnPurple: {
    backgroundColor: Colors.purple,
    shadowColor: Colors.purple,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28, shadowRadius: 8, elevation: 5,
  },
  btnCoral: { backgroundColor: Colors.coral },
  btnOutline: { borderWidth: 1.5, borderColor: Colors.borderTertiary, backgroundColor: Colors.bgSecondary },
  btnTxtW: { color: '#fff', fontSize: 13, fontWeight: '800' },
  btnTxtD: { color: Colors.textSecondary, fontSize: 12, fontWeight: '700' },

  // Bottom nav
  bnav: {
    flexDirection: 'row',
    borderTopWidth: 0,
    backgroundColor: Colors.white,
    shadowColor: Colors.textPrimary,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.06, shadowRadius: 12, elevation: 10,
    paddingBottom: 14, paddingTop: 9,
  },
  bni: { flex: 1, alignItems: 'center', gap: 3, paddingVertical: 5 },
  bniIcon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  bniLbl: { fontSize: 10, fontWeight: '700', color: Colors.textTertiary },
});
