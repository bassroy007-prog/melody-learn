import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { Colors } from '../constants/Colors';
import { SENTS, LYRICS } from '../constants/Data';
import { hasVoice, type VoiceOwner } from '../state/voiceProfiles';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Mode = 'melody' | 'reading' | 'normal' | 'mom' | 'dad';

const PITCHES = [1.15, 0.88, 1.22, 0.82];
const RATES_MEL = [0.40, 0.38, 0.42, 0.36];
const PAUSES = [350, 380, 340, 420];

export default function LearnScreen() {
  const nav = useNavigation<Nav>();
  const [mode, setMode] = useState<Mode>('melody');
  const [curSent, setCurSent] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeLineIdx, setActiveLineIdx] = useState(-1);
  const [wordIdx, setWordIdx] = useState(-1);
  const [pageOpen, setPageOpen] = useState(true);

  const isPlayingRef = useRef(false);
  const playTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const pulseLoop = useRef<Animated.CompositeAnimation | null>(null);

  const stopPulse = useCallback(() => {
    pulseLoop.current?.stop();
    Animated.timing(pulseAnim, { toValue: 1, duration: 200, useNativeDriver: true }).start();
  }, []);

  const startPulse = useCallback(() => {
    pulseLoop.current = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.07, duration: 600, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      ])
    );
    pulseLoop.current.start();
  }, []);

  const stopAll = useCallback(() => {
    isPlayingRef.current = false;
    setIsPlaying(false);
    setActiveLineIdx(-1);
    setWordIdx(-1);
    if (playTimerRef.current) clearTimeout(playTimerRef.current);
    Speech.stop();
    stopPulse();
  }, [stopPulse]);

  useEffect(() => () => { stopAll(); }, []);

  const spk = (text: string, pitch: number, rate: number, cb: () => void) => {
    Speech.speak(text, { pitch, rate, volume: 0.95, onDone: cb, onError: cb, onStopped: cb });
  };

  const startMelLine = (si: number, li: number) => {
    if (!isPlayingRef.current || si !== curSent) return;
    setActiveLineIdx(li);
    spk(LYRICS[si]?.[li] ?? '', PITCHES[li], RATES_MEL[li], () => {
      if (!isPlayingRef.current) return;
      playTimerRef.current = setTimeout(() => {
        if (!isPlayingRef.current) return;
        if (li < 3) {
          startMelLine(si, li + 1);
        } else {
          setActiveLineIdx(-1);
          if (si < SENTS.length - 1) {
            const next = si + 1;
            setCurSent(next);
            playTimerRef.current = setTimeout(() => {
              if (isPlayingRef.current) startMelLine(next, 0);
            }, 420);
          } else {
            isPlayingRef.current = false;
            setIsPlaying(false);
            stopPulse();
          }
        }
      }, PAUSES[li]);
    });
  };

  const startReading = (si: number) => {
    const words = SENTS[si].split(' ');
    let wi = 0;
    const step = () => {
      if (!isPlayingRef.current || wi >= words.length) {
        isPlayingRef.current = false;
        setIsPlaying(false);
        setWordIdx(-1);
        stopPulse();
        return;
      }
      setWordIdx(wi);
      spk(words[wi], 1.0, 0.72, () => {
        wi++;
        playTimerRef.current = setTimeout(step, 60);
      });
    };
    step();
  };

  const startNormal = (si: number) => {
    spk(SENTS[si], 1.0, 0.75, () => {
      isPlayingRef.current = false;
      setIsPlaying(false);
      stopPulse();
    });
  };

  const startVoice = (si: number, owner: VoiceOwner) => {
    const pitch = owner === 'mom' ? 1.1 : 0.78;
    const rate = owner === 'mom' ? 0.45 : 0.44;
    spk(SENTS[si], pitch, rate, () => {
      isPlayingRef.current = false;
      setIsPlaying(false);
      stopPulse();
    });
  };

  const togglePlay = () => {
    if (isPlaying) {
      stopAll();
    } else {
      isPlayingRef.current = true;
      setIsPlaying(true);
      startPulse();
      if (mode === 'melody') startMelLine(curSent, 0);
      else if (mode === 'reading') startReading(curSent);
      else if (mode === 'mom') startVoice(curSent, 'mom');
      else if (mode === 'dad') startVoice(curSent, 'dad');
      else startNormal(curSent);
    }
  };

  const handlePrev = () => { stopAll(); setCurSent(s => Math.max(0, s - 1)); };
  const handleNext = () => { stopAll(); setCurSent(s => Math.min(SENTS.length - 1, s + 1)); };
  const handleRepeat = () => {
    stopAll();
    setTimeout(() => {
      isPlayingRef.current = true;
      setIsPlaying(true);
      startPulse();
      if (mode === 'melody') startMelLine(curSent, 0);
      else if (mode === 'reading') startReading(curSent);
      else if (mode === 'mom') startVoice(curSent, 'mom');
      else if (mode === 'dad') startVoice(curSent, 'dad');
      else startNormal(curSent);
    }, 80);
  };

  const setModeAndStop = (m: Mode) => { stopAll(); setMode(m); };

  const progress = ((curSent + 1) / SENTS.length) * 100;
  const words = SENTS[curSent].split(' ');

  const modeIcons: Record<Mode, string> = {
    melody: 'musical-notes',
    reading: 'book-open-outline',
    normal: 'volume-high',
    mom: 'heart',
    dad: 'person-circle',
  };

  const modeColor = (m: Mode) =>
    m === 'mom' ? Colors.pink : m === 'dad' ? Colors.blue : Colors.purple;
  const modeBg = (m: Mode) =>
    m === 'mom' ? Colors.pinkLight : m === 'dad' ? Colors.blueLight : Colors.bg;

  return (
    <SafeAreaView style={s.safe}>
      {/* Top bar */}
      <View style={s.topBar}>
        <TouchableOpacity onPress={() => { stopAll(); }} style={s.backBtn}>
          <Ionicons name="arrow-back" size={20} color={Colors.textSecondary} />
        </TouchableOpacity>
        <Text style={s.titleTxt} numberOfLines={1}>Plants & Photosynthesis</Text>
        {(mode === 'mom' || mode === 'dad') && (
          <View style={[s.voiceBadge, { backgroundColor: mode === 'mom' ? Colors.pinkLight : Colors.blueLight }]}>
            <View style={[s.voiceDot, { backgroundColor: mode === 'mom' ? Colors.pink : Colors.blue }]} />
            <Text style={[s.voiceTxt, { color: mode === 'mom' ? Colors.pinkDark : Colors.blueDark }]}>
              {mode === 'mom' ? '👩 Mom' : '👨 Dad'}
            </Text>
          </View>
        )}
      </View>

      {/* Progress bar */}
      <View style={s.progWrap}>
        <View style={s.progTrack}>
          <View style={[s.progFill, { width: `${progress}%` as any }]} />
        </View>
        <Text style={s.progTxt}>Sentence {curSent + 1} of {SENTS.length}</Text>
      </View>

      {/* Mode selector */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }}
        contentContainerStyle={s.modeSel}>
        {(['melody', 'reading', 'normal', 'mom', 'dad'] as Mode[]).map(m => {
          const isVoice = m === 'mom' || m === 'dad';
          const vOwner = m as VoiceOwner;
          const voiceReady = isVoice && hasVoice(vOwner);
          const activeColor = modeColor(m);
          const isActive = mode === m;
          const label = m === 'mom' ? "Mom's" : m === 'dad' ? "Dad's" : m.charAt(0).toUpperCase() + m.slice(1);
          const iconName = isVoice
            ? (voiceReady ? modeIcons[m] : `${modeIcons[m]}-outline`)
            : modeIcons[m];
          return (
            <TouchableOpacity key={m}
              style={[s.modeBtn, isActive && s.modeBtnA, isActive && { backgroundColor: modeBg(m) }]}
              onPress={() => setModeAndStop(m)}>
              <Ionicons name={iconName as any} size={15} color={isActive ? activeColor : Colors.textSecondary} />
              <Text style={[s.modeTxt, isActive && { color: activeColor }]}>{label}</Text>
              {isVoice && voiceReady && (
                <View style={[s.voiceReadyBadge, { backgroundColor: isActive ? modeBg(m) : Colors.bgTertiary }]}>
                  <Text style={[s.voiceReadyBadgeTxt, { color: activeColor }]}>✓</Text>
                </View>
              )}
              {isVoice && !voiceReady && (
                <View style={s.premLockBadge}>
                  <Ionicons name="lock-closed" size={8} color={Colors.textTertiary} />
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}>
        {/* Mascot */}
        <View style={s.mascotRow}>
          <Animated.Text style={[s.mascot, { transform: [{ scale: pulseAnim }] }]}>
            {mode === 'melody' ? '🧑‍🏫' : mode === 'reading' ? '📖' : mode === 'mom' ? '👩' : mode === 'dad' ? '👨' : '🔊'}
          </Animated.Text>
          <View style={s.bubble}>
            <Text style={s.bubbleTxt}>
              {isPlaying
                ? mode === 'melody' ? 'Listen to the melody! 🎶'
                  : mode === 'reading' ? 'Follow each word!'
                  : mode === 'mom' ? "Listening in Mom's voice! 💕"
                  : mode === 'dad' ? "Listening in Dad's voice! 💙"
                  : 'Listening...'
                : mode === 'mom'
                  ? (hasVoice('mom') ? "Tap ▶ to hear in Mom's voice! 💕" : "Set up Mom's Voice first →")
                  : mode === 'dad'
                  ? (hasVoice('dad') ? "Tap ▶ to hear in Dad's voice! 💙" : "Set up Dad's Voice first →")
                  : 'Tap play to start learning! 🎵'}
            </Text>
          </View>
        </View>

        {/* Voice mode status card */}
        {(mode === 'mom' || mode === 'dad') && (() => {
          const vOwner = mode as VoiceOwner;
          const ready = hasVoice(vOwner);
          const isMom = vOwner === 'mom';
          const primary = isMom ? Colors.pink : Colors.blue;
          const light = isMom ? Colors.pinkLight : Colors.blueLight;
          const dark = isMom ? Colors.pinkDark : Colors.blueDark;
          const emoji = isMom ? '👩' : '👨';
          const name = isMom ? "Mom's" : "Dad's";
          return (
            <View style={[s.voiceStatusCard, { backgroundColor: ready ? light : Colors.coralLight, borderColor: ready ? `${primary}33` : 'rgba(216,90,48,0.25)' }]}>
              <View style={s.voiceStatusRow}>
                <Text style={s.voiceStatusEmoji}>{emoji}</Text>
                {ready ? (
                  <View style={{ flex: 1 }}>
                    <Text style={[s.voiceStatusTitle, { color: dark }]}>{name} voice is ready {isMom ? '💕' : '💙'}</Text>
                    <Text style={[s.voiceStatusSub, { color: dark }]}>AI-synthesized in {name} voice · Premium feature</Text>
                  </View>
                ) : (
                  <View style={{ flex: 1 }}>
                    <Text style={[s.voiceStatusTitle, { color: Colors.coralDark }]}>Voice sample not set up</Text>
                    <Text style={[s.voiceStatusSub, { color: Colors.coralDark, opacity: 0.8 }]}>Record a 20s sample to enable · Premium feature</Text>
                  </View>
                )}
                {ready
                  ? <Ionicons name={isMom ? 'heart' : 'person-circle'} size={20} color={primary} />
                  : <TouchableOpacity style={[s.voiceSetupBtn, { backgroundColor: Colors.coral }]}
                      onPress={() => { stopAll(); nav.navigate('VoiceRec', { owner: vOwner }); }}>
                      <Text style={s.voiceSetupBtnTxt}>Set up →</Text>
                    </TouchableOpacity>
                }
              </View>
            </View>
          );
        })()}

        {/* Source page card */}
        <View style={s.pageCard}>
          <TouchableOpacity style={s.pageHeader} onPress={() => setPageOpen(o => !o)} activeOpacity={0.7}>
            <View style={s.pageHeaderLeft}>
              <Text style={s.pageIcon}>📄</Text>
              <View>
                <Text style={s.pageTitle}>Scanned Page</Text>
                <Text style={s.pageSub}>Chapter 3 · Plants & Photosynthesis</Text>
              </View>
            </View>
            <View style={s.pageToggleRow}>
              <Text style={s.pageHLBadge}>{curSent + 1}/{SENTS.length}</Text>
              <Ionicons name={pageOpen ? 'chevron-up' : 'chevron-down'} size={16} color={Colors.textTertiary} />
            </View>
          </TouchableOpacity>

          {pageOpen && (
            <View style={s.pageBody}>
              <Text style={s.pageText}>
                {SENTS.map((sent, i) => (
                  <Text
                    key={i}
                    style={i === curSent ? s.pageHL : s.pagePlain}
                    onPress={() => { stopAll(); setCurSent(i); }}
                  >
                    {sent}
                    {i < SENTS.length - 1 ? ' ' : ''}
                  </Text>
                ))}
              </Text>
              <View style={s.pageFooter}>
                <View style={[s.pageFooterDot, { backgroundColor: Colors.amber }]} />
                <Text style={s.pageFooterTxt}>Tap any sentence to jump to it</Text>
              </View>
            </View>
          )}
        </View>

        {/* Unified sentence + melody memory card */}
        <View style={s.memCard}>

          {/* TOP — scanned page sentence */}
          <View style={s.memPageSection}>
            <View style={s.memPageLabelRow}>
              <Text style={s.memPageLabelTxt}>📄 From the scanned page</Text>
              <View style={s.memSentBadge}>
                <Text style={s.memSentBadgeTxt}>Sentence {curSent + 1} of {SENTS.length}</Text>
              </View>
            </View>

            <View style={s.memPageBody}>
              {mode === 'reading' ? (
                <Text style={s.memSentText}>
                  {words.map((word, i) => (
                    <Text key={i} style={
                      i === wordIdx ? s.rCurrent :
                      i < wordIdx  ? s.rSpoken  : undefined
                    }>
                      {word}{' '}
                    </Text>
                  ))}
                </Text>
              ) : (
                <Text style={s.memSentText}>{SENTS[curSent]}</Text>
              )}
            </View>
          </View>

          {/* Divider */}
          <View style={s.memDivider}>
            <View style={s.memDivLine} />
            <View style={s.memDivBadge}>
              <Text style={s.memDivTxt}>🎵 sing to remember</Text>
            </View>
            <View style={s.memDivLine} />
          </View>

          {/* BOTTOM — melody rhyme */}
          <View style={s.memMelSection}>
            {LYRICS[curSent].map((line, i) => (
              <View key={i} style={[s.memLyricRow, activeLineIdx === i && s.memLyricRowHL]}>
                <Text style={[s.memNote, activeLineIdx === i && s.memNoteHL]}>♪</Text>
                <Text style={[s.memLyricTxt, activeLineIdx === i && s.memLyricTxtHL]}>
                  {line}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Sentence list */}
        {SENTS.map((sent, i) => (
          <TouchableOpacity
            key={i}
            style={[s.sentItem, i === curSent ? s.sentActive : s.sentIdle]}
            onPress={() => { stopAll(); setCurSent(i); }}
          >
            {i === curSent && <View style={s.sentAccent} />}
            <Text style={[s.sentTxt, {
              color: i === curSent ? Colors.purpleDark : Colors.textSecondary,
              fontWeight: i === curSent ? '700' : '500',
            }]}>{sent}</Text>
          </TouchableOpacity>
        ))}
        <View style={{ height: 20 }} />
      </ScrollView>

      {/* Playback controls */}
      <View style={s.controls}>
        <TouchableOpacity style={s.ctrlBtn} onPress={handlePrev}>
          <Ionicons name="play-skip-back" size={18} color={Colors.textSecondary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={[s.playBtn, { backgroundColor: isPlaying ? Colors.coral : Colors.purple }]}
          onPress={togglePlay}
        >
          <Ionicons name={isPlaying ? 'pause' : 'play'} size={24} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity style={s.ctrlBtn} onPress={handleRepeat}>
          <Ionicons name="repeat" size={18} color={Colors.textSecondary} />
        </TouchableOpacity>
        <TouchableOpacity style={s.ctrlBtn} onPress={handleNext}>
          <Ionicons name="play-skip-forward" size={18} color={Colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Action buttons */}
      <View style={s.actionRow}>
        <TouchableOpacity style={[s.actionBtn, s.actionOutline]} onPress={() => { stopAll(); nav.navigate('MainTabs', { screen: 'Practice' }); }}>
          <Text style={s.actionDark}>Practice 🎮</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[s.actionBtn, s.actionPurple]} onPress={() => { stopAll(); nav.navigate('Quiz'); }}>
          <Text style={s.actionWhite}>Quiz (5 Qs)</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg },
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 6, gap: 8 },
  backBtn: { padding: 4 },
  titleTxt: { flex: 1, fontWeight: '800', fontSize: 13, color: Colors.textPrimary },
  voiceBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: Colors.tealLight, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  voiceDot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: Colors.teal },
  voiceTxt: { fontSize: 11, fontWeight: '700', color: Colors.tealDark },
  progWrap: { paddingHorizontal: 18, marginBottom: 8 },
  progTrack: { height: 6, backgroundColor: Colors.bgSecondary, borderRadius: 3, overflow: 'hidden', marginBottom: 4 },
  progFill: { height: '100%', borderRadius: 3, backgroundColor: Colors.purple },
  progTxt: { textAlign: 'center', fontSize: 11, color: Colors.textSecondary, fontWeight: '600' },
  modeSel: { flexDirection: 'row', backgroundColor: Colors.bgSecondary, borderRadius: 30, padding: 4, gap: 3, marginHorizontal: 18, marginBottom: 8, minWidth: '100%' },
  modeBtn: { paddingVertical: 8, paddingHorizontal: 10, borderRadius: 26, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 4 },
  modeBtnA: { backgroundColor: Colors.bg },
  modeTxt: { fontSize: 11, fontWeight: '800', color: Colors.textSecondary },
  modeTxtA: { color: Colors.purple },
  voiceReadyBadge: { borderRadius: 20, paddingHorizontal: 5, paddingVertical: 1 },
  voiceReadyBadgeTxt: { fontSize: 9, fontWeight: '900' },
  premLockBadge: { width: 13, height: 13, borderRadius: 7, backgroundColor: Colors.bgTertiary, alignItems: 'center', justifyContent: 'center' },
  // Voice mode status card
  voiceStatusCard: { borderRadius: 16, borderWidth: 0.5, padding: 13, marginBottom: 14 },
  voiceStatusRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  voiceStatusEmoji: { fontSize: 28 },
  voiceStatusTitle: { fontSize: 13, fontWeight: '800', marginBottom: 2 },
  voiceStatusSub: { fontSize: 11, opacity: 0.75 },
  voiceSetupBtn: { borderRadius: 20, paddingHorizontal: 13, paddingVertical: 6 },
  voiceSetupBtnTxt: { fontSize: 11, fontWeight: '800', color: '#fff' },
  scroll: { flex: 1, paddingHorizontal: 18 },
  mascotRow: { alignItems: 'center', gap: 9, marginBottom: 12 },
  mascot: { fontSize: 46 },
  bubble: { backgroundColor: Colors.bgSecondary, borderRadius: 14, paddingHorizontal: 15, paddingVertical: 10, maxWidth: 260 },
  bubbleTxt: { fontSize: 12, fontWeight: '600', color: Colors.textPrimary, textAlign: 'center', lineHeight: 18 },
  // unified memory card
  memCard: { borderRadius: 18, borderWidth: 0.5, borderColor: Colors.borderTertiary, marginBottom: 14, overflow: 'hidden' },
  memPageSection: { backgroundColor: '#FAFAF8', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 14 },
  memPageLabelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  memPageLabelTxt: { fontSize: 10, fontWeight: '800', color: Colors.textTertiary, textTransform: 'uppercase', letterSpacing: 0.4 },
  memSentBadge: { backgroundColor: Colors.amberLight, borderRadius: 20, paddingHorizontal: 9, paddingVertical: 3 },
  memSentBadgeTxt: { fontSize: 10, fontWeight: '800', color: Colors.amberDark },
  memPageBody: { borderLeftWidth: 3, borderLeftColor: Colors.amber, paddingLeft: 12 },
  memSentText: { fontSize: 15, fontWeight: '600', color: Colors.textPrimary, lineHeight: 28 },
  rSpoken: { backgroundColor: Colors.purpleLight, color: Colors.purpleDark, borderRadius: 4, overflow: 'hidden' },
  rCurrent: { backgroundColor: Colors.purple, color: '#fff', borderRadius: 4, overflow: 'hidden' },
  memDivider: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FAFAF8', borderTopWidth: 0.5, borderTopColor: Colors.borderTertiary },
  memDivLine: { flex: 1, height: 0.5, backgroundColor: 'rgba(124,111,224,0.25)', marginHorizontal: 8 },
  memDivBadge: { backgroundColor: Colors.purpleLight, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5, marginVertical: 8 },
  memDivTxt: { fontSize: 10, fontWeight: '800', color: Colors.purpleDark },
  memMelSection: { backgroundColor: Colors.purpleLight, paddingHorizontal: 14, paddingTop: 10, paddingBottom: 14 },
  memLyricRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 6, paddingVertical: 7, borderRadius: 10, marginBottom: 3 },
  memLyricRowHL: { backgroundColor: 'rgba(124,111,224,0.25)' },
  memNote: { fontSize: 15, color: 'rgba(124,111,224,0.35)', width: 18, flexShrink: 0 },
  memNoteHL: { color: Colors.purple },
  memLyricTxt: { fontSize: 14, fontWeight: '700', color: Colors.purpleDark, lineHeight: 22, flex: 1 },
  memLyricTxtHL: { color: Colors.purpleDark },
  sentItem: { padding: 11, borderRadius: 12, marginBottom: 7, flexDirection: 'row', gap: 8, alignItems: 'flex-start', borderWidth: 0.5, borderColor: 'transparent' },
  sentActive: { backgroundColor: Colors.purpleLight, borderColor: 'rgba(124,111,224,0.3)' },
  sentIdle: { backgroundColor: Colors.bgSecondary },
  sentAccent: { width: 3, minHeight: 18, borderRadius: 2, backgroundColor: Colors.purple, alignSelf: 'stretch', marginTop: 2, flexShrink: 0 },
  sentTxt: { fontSize: 13, lineHeight: 20, flex: 1 },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 18, paddingVertical: 5 },
  ctrlBtn: { width: 44, height: 44, borderRadius: 22, borderWidth: 0.5, borderColor: Colors.borderSecondary, backgroundColor: Colors.bgSecondary, alignItems: 'center', justifyContent: 'center' },
  playBtn: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  actionRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 18, paddingTop: 4, paddingBottom: 14 },
  actionBtn: { flex: 1, padding: 11, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  actionOutline: { borderWidth: 0.5, borderColor: Colors.borderSecondary },
  actionPurple: { backgroundColor: Colors.purple },
  actionDark: { fontSize: 13, fontWeight: '800', color: Colors.textPrimary },
  actionWhite: { fontSize: 13, fontWeight: '800', color: '#fff' },

  pageCard: { backgroundColor: '#FAFAF8', borderRadius: 16, borderWidth: 0.5, borderColor: Colors.borderTertiary, marginBottom: 14, overflow: 'hidden' },
  pageHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 11 },
  pageHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  pageIcon: { fontSize: 22 },
  pageTitle: { fontSize: 12, fontWeight: '800', color: Colors.textPrimary },
  pageSub: { fontSize: 10, color: Colors.textTertiary, marginTop: 1 },
  pageToggleRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  pageHLBadge: { fontSize: 10, fontWeight: '800', color: Colors.amberDark, backgroundColor: Colors.amberLight, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 2 },
  pageBody: { borderTopWidth: 0.5, borderTopColor: Colors.borderTertiary, paddingHorizontal: 14, paddingTop: 12, paddingBottom: 10 },
  pageText: { fontSize: 13, lineHeight: 26, color: Colors.textSecondary },
  pagePlain: { color: Colors.textSecondary, fontWeight: '500' },
  pageHL: { backgroundColor: Colors.amberLight, color: Colors.amberDark, fontWeight: '800', borderRadius: 4, overflow: 'hidden' },
  pageFooter: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 10 },
  pageFooterDot: { width: 5, height: 5, borderRadius: 3 },
  pageFooterTxt: { fontSize: 10, color: Colors.textTertiary, fontWeight: '500' },
});
