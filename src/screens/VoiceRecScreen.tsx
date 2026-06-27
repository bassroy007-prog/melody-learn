import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { Colors } from '../constants/Colors';
import { hasVoice } from '../state/voiceProfiles';
import { type VoiceOwner } from '../state/voiceProfiles';
import { useApp } from '../context/AppContext';
import WaveBar from '../components/WaveBar';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type RouteType = RouteProp<RootStackParamList, 'VoiceRec'>;
type Phase = 'intro' | 'record' | 'processing' | 'done';
type RecState = 'idle' | 'recording' | 'recorded';

const VOICE_SCRIPT =
  "Hello sweetheart! Today we're going to learn about photosynthesis — how plants make their own food from sunlight, water, and air. The green colour in leaves comes from chloroplast, which captures sunlight to create energy for the plant. Water travels up through the roots to reach the leaves. Isn't nature absolutely wonderful? I love exploring science with you every day!";

const PROC_STEPS = [
  { icon: 'mic-outline' as const, text: 'Uploading voice sample…' },
  { icon: 'pulse-outline' as const, text: 'Analyzing vocal patterns…' },
  { icon: 'hardware-chip-outline' as const, text: 'Building AI voice model…' },
  { icon: 'sparkles-outline' as const, text: 'Synthesizing test phrase…' },
];

const TIPS = [
  { icon: 'volume-off-outline' as const, text: 'Find a quiet room — no background noise' },
  { icon: 'phone-portrait-outline' as const, text: 'Hold phone 15–20 cm from your mouth' },
  { icon: 'happy-outline' as const, text: 'Speak naturally and warmly, as if reading to your child' },
];

const MIN_SECS = 10;
const MAX_SECS = 60;

function themeFor(owner: VoiceOwner) {
  return owner === 'mom'
    ? { primary: Colors.pink, light: Colors.pinkLight, dark: Colors.pinkDark, emoji: '👩', name: 'Mom' }
    : { primary: Colors.blue, light: Colors.blueLight, dark: Colors.blueDark, emoji: '👨', name: 'Dad' };
}

export default function VoiceRecScreen() {
  const nav = useNavigation<Nav>();
  const route = useRoute<RouteType>();
  const owner = route.params.owner;
  const T = themeFor(owner);
  const { markVoiceReady } = useApp();

  const [phase, setPhase] = useState<Phase>('intro');
  const [recState, setRecState] = useState<RecState>('idle');
  const [elapsed, setElapsed] = useState(0);
  const [procStep, setProcStep] = useState(0);
  const [permError, setPermError] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const recordingRef = useRef<Audio.Recording | null>(null);
  const soundRef = useRef<Audio.Sound | null>(null);
  const sampleUriRef = useRef<string | null>(null);
  const dotAnim = useRef(new Animated.Value(1)).current;
  const dotLoop = useRef<Animated.CompositeAnimation | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const procTimers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    return () => {
      dotLoop.current?.stop();
      if (timerRef.current) clearInterval(timerRef.current);
      procTimers.current.forEach(clearTimeout);
      recordingRef.current?.stopAndUnloadAsync().catch(() => {});
      soundRef.current?.unloadAsync().catch(() => {});
    };
  }, []);

  useEffect(() => {
    if (recState === 'recording') {
      timerRef.current = setInterval(() => setElapsed(e => {
        if (e + 1 >= MAX_SECS) { stopRecording(); return e; }
        return e + 1;
      }), 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      if (recState === 'idle') setElapsed(0);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [recState]);

  const startDotAnim = () => {
    dotLoop.current = Animated.loop(Animated.sequence([
      Animated.timing(dotAnim, { toValue: 0.1, duration: 500, useNativeDriver: true }),
      Animated.timing(dotAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
    ]));
    dotLoop.current.start();
  };

  const stopDotAnim = () => { dotLoop.current?.stop(); dotLoop.current = null; };

  const startRecording = async () => {
    try {
      const { granted } = await Audio.requestPermissionsAsync();
      if (!granted) { setPermError(true); return; }
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const { recording } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      recordingRef.current = recording;
      setRecState('recording');
      startDotAnim();
    } catch { setPermError(true); }
  };

  const stopRecording = async () => {
    try {
      stopDotAnim();
      if (!recordingRef.current) return;
      await recordingRef.current.stopAndUnloadAsync();
      await Audio.setAudioModeAsync({ allowsRecordingIOS: false, playsInSilentModeIOS: true });
      const uri = recordingRef.current.getURI();
      sampleUriRef.current = uri ?? null;
      recordingRef.current = null;
      setRecState('recorded');
    } catch { setRecState('idle'); }
  };

  const playbackSample = async () => {
    const uri = sampleUriRef.current;
    if (!uri || isPlaying) return;
    try {
      if (soundRef.current) { await soundRef.current.unloadAsync(); soundRef.current = null; }
      const { sound } = await Audio.Sound.createAsync({ uri });
      soundRef.current = sound;
      setIsPlaying(true);
      sound.setOnPlaybackStatusUpdate(status => {
        if (status.isLoaded && status.didJustFinish) {
          setIsPlaying(false);
          sound.unloadAsync().catch(() => {});
        }
      });
      await sound.playAsync();
    } catch { setIsPlaying(false); }
  };

  const reRecord = () => {
    soundRef.current?.unloadAsync().catch(() => {});
    soundRef.current = null;
    sampleUriRef.current = null;
    setIsPlaying(false);
    setRecState('idle');
  };

  const startProcessing = () => {
    if (sampleUriRef.current) markVoiceReady(owner, sampleUriRef.current);
    setPhase('processing');
    setProcStep(0);
    procTimers.current = [
      setTimeout(() => setProcStep(1), 600),
      setTimeout(() => setProcStep(2), 1400),
      setTimeout(() => setProcStep(3), 2200),
      setTimeout(() => { setProcStep(4); setPhase('done'); }, 3400),
    ];
  };

  const fmt = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const alreadyReady = hasVoice(owner);

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}>

        {/* Top bar */}
        <View style={s.topBar}>
          <TouchableOpacity onPress={() => nav.goBack()} style={s.backBtn}>
            <Ionicons name="arrow-back" size={20} color={Colors.textSecondary} />
          </TouchableOpacity>
          <Text style={s.title}>{T.emoji} {T.name}'s Voice Setup</Text>
          <View style={[s.premBadge, { backgroundColor: T.light }]}>
            <Ionicons name="star" size={10} color={T.dark} />
            <Text style={[s.premBadgeTxt, { color: T.dark }]}> Premium</Text>
          </View>
        </View>

        {/* INTRO */}
        {phase === 'intro' && (
          <View>
            <View style={[s.heroCard, { backgroundColor: T.light, borderColor: `${T.primary}33` }]}>
              <Text style={s.heroEmoji}>{T.emoji}🤖</Text>
              <Text style={[s.heroTitle, { color: T.dark }]}>Your voice, AI-powered</Text>
              <Text style={[s.heroSub, { color: T.dark }]}>
                Record a <Text style={s.heroBold}>20-second voice sample.</Text> Our AI clones your voice and
                automatically synthesizes every lesson sentence — so your child hears{' '}
                <Text style={s.heroBold}>you</Text>, not a robot.
              </Text>
            </View>

            {/* How it works */}
            <View style={s.stepsCard}>
              <Text style={s.stepsLbl}>How it works</Text>
              {[
                { n: '1', text: 'Read the script below (20–30 sec)' },
                { n: '2', text: 'AI analyzes and clones your voice' },
                { n: '3', text: 'Every lesson sentence plays in your voice' },
              ].map(step => (
                <View key={step.n} style={s.stepRow}>
                  <View style={[s.stepNum, { backgroundColor: T.primary }]}>
                    <Text style={s.stepNumTxt}>{step.n}</Text>
                  </View>
                  <Text style={s.stepTxt}>{step.text}</Text>
                </View>
              ))}
            </View>

            {/* Script card */}
            <View style={[s.scriptCard, { borderColor: `${T.primary}44` }]}>
              <View style={[s.scriptHeader, { backgroundColor: T.light }]}>
                <Ionicons name="document-text-outline" size={14} color={T.dark} />
                <Text style={[s.scriptHeaderTxt, { color: T.dark }]}>Read this script clearly:</Text>
              </View>
              <Text style={s.scriptTxt}>{VOICE_SCRIPT}</Text>
            </View>

            {/* Tips */}
            {TIPS.map((tip, i) => (
              <View key={i} style={s.tipRow}>
                <View style={[s.tipIcon, { backgroundColor: T.light }]}>
                  <Ionicons name={tip.icon} size={17} color={T.primary} />
                </View>
                <Text style={s.tipTxt}>{tip.text}</Text>
              </View>
            ))}

            {alreadyReady && (
              <View style={s.alreadyBanner}>
                <Ionicons name="checkmark-circle" size={16} color={Colors.teal} />
                <Text style={s.alreadyTxt}>{T.name}'s voice is already set up. Re-record to update.</Text>
              </View>
            )}

            <TouchableOpacity style={[s.btn, { backgroundColor: T.primary }]} onPress={() => setPhase('record')}>
              <Ionicons name="mic" size={16} color="#fff" />
              <Text style={s.btnTxtW}> {alreadyReady ? `Re-record ${T.name}'s voice` : `Record ${T.name}'s voice`}</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* RECORD */}
        {phase === 'record' && (
          <View>
            {/* Script reminder */}
            <View style={[s.scriptCard, { borderColor: `${T.primary}44`, marginBottom: 16 }]}>
              <View style={[s.scriptHeader, { backgroundColor: T.light }]}>
                <Ionicons name="document-text-outline" size={14} color={T.dark} />
                <Text style={[s.scriptHeaderTxt, { color: T.dark }]}>Read this script:</Text>
              </View>
              <Text style={[s.scriptTxt, { fontSize: 13 }]}>{VOICE_SCRIPT}</Text>
            </View>

            {/* Permission error */}
            {permError && (
              <View style={s.errBox}>
                <Ionicons name="warning-outline" size={15} color={Colors.coralDark} />
                <Text style={s.errTxt}> Microphone permission needed. Please allow in Settings.</Text>
              </View>
            )}

            {recState === 'idle' && (
              <View style={s.recSection}>
                <TouchableOpacity style={[s.recBtnLarge, { backgroundColor: T.primary }]} onPress={startRecording}>
                  <Ionicons name="mic" size={36} color="#fff" />
                </TouchableOpacity>
                <Text style={s.recHint}>Tap to start recording</Text>
                <Text style={s.recTarget}>Recommended: 20–30 seconds</Text>
              </View>
            )}

            {recState === 'recording' && (
              <View style={s.recSection}>
                {/* Timer */}
                <View style={[s.timerBox, { borderColor: T.primary }]}>
                  <Text style={[s.timerTxt, { color: T.primary }]}>{fmt(elapsed)}</Text>
                  <Text style={[s.timerSub, { color: T.dark }]}>
                    {elapsed < MIN_SECS ? `Keep going (${MIN_SECS - elapsed}s more)` : elapsed < 20 ? 'Good! Keep reading…' : 'Excellent — stop when done'}
                  </Text>
                </View>

                {/* Progress bar */}
                <View style={s.timerBar}>
                  <View style={[s.timerBarFill, { backgroundColor: T.primary, width: `${Math.min(100, (elapsed / 30) * 100)}%` as any }]} />
                </View>

                {/* Waveform */}
                <View style={s.waveRow}>
                  {[0,1,2,3,4,5,6,7,8,9,10,11].map(i => <WaveBar key={i} index={i} color={T.primary} />)}
                </View>

                <View style={s.recLiveRow}>
                  <Animated.View style={[s.recDot, { opacity: dotAnim, backgroundColor: T.primary }]} />
                  <Text style={[s.recLiveTxt, { color: T.primary }]}>Recording {T.name}'s voice…</Text>
                </View>

                <TouchableOpacity
                  style={[s.stopBtn, elapsed < MIN_SECS && s.stopBtnDisabled]}
                  onPress={stopRecording}
                  disabled={elapsed < MIN_SECS}
                >
                  <Ionicons name="stop-circle" size={18} color="#fff" />
                  <Text style={s.btnTxtW}> Stop & Process</Text>
                </TouchableOpacity>
              </View>
            )}

            {recState === 'recorded' && (
              <View style={s.recSection}>
                <View style={s.recordedBanner}>
                  <Ionicons name="checkmark-circle" size={22} color={Colors.teal} />
                  <Text style={s.recordedTxt}>Sample recorded! ({fmt(elapsed)})</Text>
                </View>

                <View style={s.playbackRow}>
                  <TouchableOpacity
                    style={[s.playbackBtn, { backgroundColor: T.light }, isPlaying && { opacity: 0.6 }]}
                    onPress={playbackSample}
                    disabled={isPlaying}
                  >
                    <Ionicons name={isPlaying ? 'pause' : 'play'} size={18} color={T.primary} />
                    <Text style={[s.playbackTxt, { color: T.primary }]}>{isPlaying ? 'Playing…' : 'Play back'}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={s.rerecBtn} onPress={reRecord}>
                    <Ionicons name="reload" size={16} color={Colors.textSecondary} />
                    <Text style={s.rerecTxt}> Re-record</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity style={[s.btn, { backgroundColor: T.primary }]} onPress={startProcessing}>
                  <Ionicons name="sparkles-outline" size={16} color="#fff" />
                  <Text style={s.btnTxtW}> Create AI voice model</Text>
                </TouchableOpacity>
              </View>
            )}

            <TouchableOpacity style={s.cancelBtn} onPress={() => { reRecord(); setPhase('intro'); }}>
              <Text style={s.cancelTxt}>← Back to intro</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* PROCESSING */}
        {phase === 'processing' && (
          <View style={s.procSection}>
            <Text style={s.procEmoji}>🤖</Text>
            <Text style={s.procTitle}>Cloning {T.name}'s Voice…</Text>
            <Text style={s.procSub}>Our AI is analyzing the sample and building a voice model. This takes just a moment.</Text>

            {/* WaveBar animation */}
            <View style={[s.waveRow, { marginVertical: 18 }]}>
              {[0,1,2,3,4,5,6,7,8,9,10,11].map(i => <WaveBar key={i} index={i} color={T.primary} />)}
            </View>

            {/* Steps */}
            <View style={s.procStepsBox}>
              {PROC_STEPS.map((step, i) => (
                <View key={i} style={[s.procStepRow, i < procStep && s.procStepDone, i === procStep - 1 && s.procStepActive]}>
                  <View style={[s.procStepIcon, i < procStep && { backgroundColor: Colors.teal }, i === procStep - 1 && { backgroundColor: T.primary }]}>
                    {i < procStep
                      ? <Ionicons name="checkmark" size={13} color="#fff" />
                      : <Ionicons name={step.icon} size={13} color={i === procStep - 1 ? '#fff' : Colors.textTertiary} />
                    }
                  </View>
                  <Text style={[s.procStepTxt, i < procStep && { color: Colors.tealDark, fontWeight: '800' }, i === procStep - 1 && { color: T.dark, fontWeight: '800' }]}>
                    {step.text}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* DONE */}
        {phase === 'done' && (
          <View style={s.doneSection}>
            <Text style={s.doneEmoji}>🎉</Text>
            <Text style={s.doneTitle}>{T.name}'s Voice is Ready!</Text>
            <Text style={s.doneSub}>
              AI has cloned {T.name}'s voice successfully.{'\n'}
              Every lesson sentence will now be synthesized in {T.name === 'Mom' ? 'her' : 'his'} voice — automatically.
            </Text>

            <View style={[s.doneInfoCard, { backgroundColor: T.light, borderColor: `${T.primary}33` }]}>
              <Text style={s.doneInfoEmoji}>{T.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[s.doneInfoTitle, { color: T.dark }]}>{T.name}'s Voice — Active</Text>
                <Text style={[s.doneInfoSub, { color: T.dark }]}>Switch to "{T.name}'s Voice" mode in LearnScreen to start</Text>
              </View>
              <Ionicons name={owner === 'mom' ? 'heart' : 'person-circle'} size={22} color={T.primary} />
            </View>

            <TouchableOpacity
              style={[s.btn, { backgroundColor: T.primary }]}
              onPress={() => nav.navigate('MainTabs', { screen: 'Learn' })}
            >
              <Text style={{ fontSize: 16 }}>{owner === 'mom' ? '💕' : '💙'}</Text>
              <Text style={s.btnTxtW}> Start learning with {T.name}'s voice!</Text>
            </TouchableOpacity>

            <TouchableOpacity style={s.profileBtn} onPress={() => nav.navigate('MainTabs', { screen: 'Profile' })}>
              <Text style={s.profileBtnTxt}>← Back to Profile</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg },
  scroll: { flex: 1, paddingHorizontal: 18 },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  backBtn: { padding: 4 },
  title: { flex: 1, fontWeight: '900', fontSize: 15, color: Colors.textPrimary },
  premBadge: { flexDirection: 'row', alignItems: 'center', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  premBadgeTxt: { fontSize: 11, fontWeight: '800' },

  // Intro
  heroCard: { borderRadius: 20, padding: 20, alignItems: 'center', marginBottom: 16, borderWidth: 0.5 },
  heroEmoji: { fontSize: 50, marginBottom: 8 },
  heroTitle: { fontSize: 19, fontWeight: '900', marginBottom: 6, textAlign: 'center' },
  heroSub: { fontSize: 13, textAlign: 'center', lineHeight: 20, opacity: 0.85 },
  heroBold: { fontWeight: '900' },
  stepsCard: { backgroundColor: Colors.bgSecondary, borderRadius: 16, padding: 14, marginBottom: 14, borderWidth: 0.5, borderColor: Colors.borderTertiary },
  stepsLbl: { fontSize: 11, fontWeight: '800', color: Colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.4, marginBottom: 10 },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  stepNum: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  stepNumTxt: { fontSize: 11, fontWeight: '900', color: '#fff' },
  stepTxt: { fontSize: 12, fontWeight: '700', color: Colors.textPrimary, flex: 1 },
  scriptCard: { backgroundColor: '#FAFAF8', borderRadius: 14, borderWidth: 1, marginBottom: 14, overflow: 'hidden' },
  scriptHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 9 },
  scriptHeaderTxt: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.4 },
  scriptTxt: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary, lineHeight: 24, padding: 14 },
  tipRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: Colors.bg, borderRadius: 13, borderWidth: 0.5, borderColor: Colors.borderTertiary, padding: 12, marginBottom: 7 },
  tipIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  tipTxt: { fontSize: 12, fontWeight: '700', color: Colors.textPrimary, flex: 1, lineHeight: 18 },
  alreadyBanner: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: Colors.tealLight, borderRadius: 12, padding: 11, marginBottom: 12, borderWidth: 0.5, borderColor: 'rgba(29,158,117,0.2)' },
  alreadyTxt: { fontSize: 12, fontWeight: '700', color: Colors.tealDark, flex: 1 },

  // Record
  recSection: { alignItems: 'center', gap: 14, marginBottom: 10 },
  recBtnLarge: { width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center' },
  recHint: { fontSize: 14, fontWeight: '800', color: Colors.textPrimary },
  recTarget: { fontSize: 12, color: Colors.textSecondary },
  timerBox: { alignItems: 'center', borderWidth: 2, borderRadius: 20, paddingHorizontal: 28, paddingVertical: 14 },
  timerTxt: { fontSize: 36, fontWeight: '900', letterSpacing: 2 },
  timerSub: { fontSize: 11, fontWeight: '700', marginTop: 2 },
  timerBar: { width: '100%', height: 5, backgroundColor: Colors.bgTertiary, borderRadius: 3, overflow: 'hidden' },
  timerBarFill: { height: '100%', borderRadius: 3 },
  waveRow: { flexDirection: 'row', gap: 3, alignItems: 'flex-end', height: 36 },
  recLiveRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  recDot: { width: 10, height: 10, borderRadius: 5 },
  recLiveTxt: { fontSize: 13, fontWeight: '800' },
  stopBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: Colors.coral, borderRadius: 14, paddingHorizontal: 24, paddingVertical: 13, width: '100%' },
  stopBtnDisabled: { backgroundColor: Colors.bgTertiary },
  recordedBanner: { flexDirection: 'row', alignItems: 'center', gap: 9, backgroundColor: Colors.tealLight, borderRadius: 14, paddingHorizontal: 18, paddingVertical: 12, width: '100%' },
  recordedTxt: { fontSize: 14, fontWeight: '800', color: Colors.tealDark },
  playbackRow: { flexDirection: 'row', gap: 9, width: '100%' },
  playbackBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, borderRadius: 12, paddingVertical: 11 },
  playbackTxt: { fontSize: 13, fontWeight: '800' },
  rerecBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, borderWidth: 0.5, borderColor: Colors.borderSecondary, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 11 },
  rerecTxt: { fontSize: 12, fontWeight: '700', color: Colors.textSecondary },
  errBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.coralLight, borderRadius: 11, padding: 12, marginBottom: 12 },
  errTxt: { fontSize: 12, fontWeight: '700', color: Colors.coralDark, flex: 1 },
  cancelBtn: { alignItems: 'center', marginTop: 8 },
  cancelTxt: { fontSize: 12, fontWeight: '700', color: Colors.textTertiary },

  // Processing
  procSection: { alignItems: 'center', paddingTop: 20, gap: 8 },
  procEmoji: { fontSize: 60, marginBottom: 4 },
  procTitle: { fontSize: 20, fontWeight: '900', color: Colors.textPrimary },
  procSub: { fontSize: 13, color: Colors.textSecondary, textAlign: 'center', lineHeight: 20, paddingHorizontal: 10 },
  procStepsBox: { width: '100%', backgroundColor: Colors.bgSecondary, borderRadius: 16, padding: 14, gap: 10 },
  procStepRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  procStepDone: {},
  procStepActive: {},
  procStepIcon: { width: 26, height: 26, borderRadius: 13, backgroundColor: Colors.bgTertiary, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  procStepTxt: { fontSize: 13, fontWeight: '600', color: Colors.textTertiary, flex: 1 },

  // Done
  doneSection: { alignItems: 'center', paddingVertical: 16, gap: 12 },
  doneEmoji: { fontSize: 70 },
  doneTitle: { fontSize: 22, fontWeight: '900', color: Colors.textPrimary },
  doneSub: { fontSize: 13, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22 },
  doneInfoCard: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16, borderWidth: 0.5, padding: 14 },
  doneInfoEmoji: { fontSize: 32 },
  doneInfoTitle: { fontSize: 13, fontWeight: '900', marginBottom: 2 },
  doneInfoSub: { fontSize: 11, opacity: 0.8 },
  profileBtn: { marginTop: 4 },
  profileBtnTxt: { fontSize: 13, fontWeight: '800', color: Colors.purple },

  // Shared
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 14, borderRadius: 14, marginTop: 10, gap: 6, width: '100%' },
  btnTxtW: { color: '#fff', fontSize: 13, fontWeight: '800' },
});
