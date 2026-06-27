import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { Colors } from '../constants/Colors';
import { SENTS } from '../constants/Data';
import { hasVoice, type VoiceOwner } from '../state/voiceProfiles';
import { useApp } from '../context/AppContext';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Mode = 'melody' | 'reading' | 'normal' | 'mom' | 'dad';


export default function LearnScreen() {
  const nav = useNavigation<Nav>();
  const { touchStreak } = useApp();
  const [mode, setMode] = useState<Mode>('melody');
  const [curSent, setCurSent] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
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
    setWordIdx(-1);
    if (playTimerRef.current) clearTimeout(playTimerRef.current);
    Speech.stop();
    stopPulse();
  }, [stopPulse]);

  useEffect(() => () => { stopAll(); }, []);

  useFocusEffect(useCallback(() => { touchStreak(); }, [touchStreak]));

  const spk = (text: string, pitch: number, rate: number, cb: () => void) => {
    Speech.speak(text, { pitch, rate, volume: 0.95, onDone: cb, onError: cb, onStopped: cb });
  };

  const startMelSent = (si: number) => {
    if (!isPlayingRef.current) return;
    spk(SENTS[si], 1.18, 0.40, () => {
      if (!isPlayingRef.current) return;
      playTimerRef.current = setTimeout(() => {
        if (!isPlayingRef.current) return;
        if (si < SENTS.length - 1) {
          const next = si + 1;
          setCurSent(next);
          playTimerRef.current = setTimeout(() => {
            if (isPlayingRef.current) startMelSent(next);
          }, 450);
        } else {
          isPlayingRef.current = false;
          setIsPlaying(false);
          stopPulse();
        }
      }, 320);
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
      if (mode === 'melody') startMelSent(curSent);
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
      if (mode === 'melody') startMelSent(curSent);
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

        {/* Sentence card — scanned text only, with melody audio treatment */}
        <View style={s.sentCard}>
          <View style={s.sentCardHeader}>
            <View style={s.sentCardBadgeRow}>
              <Text style={s.sentCardLabel}>📄 Scanned sentence</Text>
              <View style={s.sentNumBadge}>
                <Text style={s.sentNumBadgeTxt}>{curSent + 1} / {SENTS.length}</Text>
              </View>
            </View>
            {mode === 'melody' && (
              <View style={s.melodyActivePill}>
                <Text style={s.melodyActiveTxt}>🎵 Melody mode</Text>
              </View>
            )}
          </View>

          <View style={s.sentCardBody}>
            {mode === 'reading' ? (
              <Text style={s.sentCardText}>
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
              <Text style={s.sentCardText}>{SENTS[curSent]}</Text>
            )}
          </View>

          {isPlaying && mode === 'melody' && (
            <View style={s.melodyPlayingRow}>
              {[0,1,2,3,4].map(i => (
                <View key={i} style={[s.melBar, { animationDelay: `${i * 0.12}s` } as any]} />
              ))}
              <Text style={s.melodyPlayingTxt}>Playing in melody…</Text>
            </View>
          )}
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

  // Top bar
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingBottom: 8, paddingTop: 4, gap: 10 },
  backBtn: { padding: 4 },
  titleTxt: { flex: 1, fontWeight: '800', fontSize: 14, color: Colors.textPrimary, letterSpacing: -0.2 },
  voiceBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5 },
  voiceDot: { width: 6, height: 6, borderRadius: 3 },
  voiceTxt: { fontSize: 11, fontWeight: '700' },

  // Progress
  progWrap: { paddingHorizontal: 18, marginBottom: 10 },
  progTrack: { height: 8, backgroundColor: Colors.bgTertiary, borderRadius: 4, overflow: 'hidden', marginBottom: 5 },
  progFill: { height: '100%', borderRadius: 4, backgroundColor: Colors.purple },
  progTxt: {
    textAlign: 'center', fontSize: 11, color: Colors.textSecondary,
    fontWeight: '700', letterSpacing: 0.2,
  },

  // Mode selector
  modeSel: {
    flexDirection: 'row',
    backgroundColor: Colors.bgSecondary,
    borderRadius: 32,
    padding: 4,
    gap: 2,
    marginHorizontal: 18,
    marginBottom: 10,
    minWidth: '100%',
  },
  modeBtn: {
    paddingVertical: 9, paddingHorizontal: 11,
    borderRadius: 28, alignItems: 'center',
    flexDirection: 'row', justifyContent: 'center', gap: 5,
  },
  modeBtnA: {
    backgroundColor: Colors.white,
    shadowColor: Colors.textPrimary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  modeTxt: { fontSize: 11, fontWeight: '800', color: Colors.textSecondary },
  modeTxtA: { color: Colors.purple },
  voiceReadyBadge: { borderRadius: 20, paddingHorizontal: 5, paddingVertical: 1 },
  voiceReadyBadgeTxt: { fontSize: 9, fontWeight: '900' },
  premLockBadge: {
    width: 14, height: 14, borderRadius: 7,
    backgroundColor: Colors.bgTertiary,
    alignItems: 'center', justifyContent: 'center',
  },

  // Voice status card
  voiceStatusCard: { borderRadius: 18, borderWidth: 0.5, padding: 14, marginBottom: 14 },
  voiceStatusRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  voiceStatusEmoji: { fontSize: 30 },
  voiceStatusTitle: { fontSize: 13, fontWeight: '800', marginBottom: 2 },
  voiceStatusSub: { fontSize: 11, opacity: 0.75 },
  voiceSetupBtn: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7 },
  voiceSetupBtnTxt: { fontSize: 11, fontWeight: '800', color: '#fff' },

  scroll: { flex: 1, paddingHorizontal: 18 },

  // Mascot
  mascotRow: { alignItems: 'center', gap: 10, marginBottom: 14 },
  mascot: { fontSize: 48 },
  bubble: {
    backgroundColor: Colors.bgSecondary,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 11,
    maxWidth: 270,
    borderWidth: 1,
    borderColor: Colors.borderTertiary,
  },
  bubbleTxt: { fontSize: 12, fontWeight: '600', color: Colors.textPrimary, textAlign: 'center', lineHeight: 19 },

  // Sentence card (replaces old two-section memory card)
  sentCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    borderWidth: 1, borderColor: Colors.borderTertiary,
    marginBottom: 14,
    overflow: 'hidden',
    shadowColor: Colors.textPrimary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  sentCardHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: 13, paddingBottom: 10,
    borderBottomWidth: 1, borderBottomColor: Colors.borderTertiary,
  },
  sentCardBadgeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sentCardLabel: { fontSize: 10, fontWeight: '800', color: Colors.textTertiary, textTransform: 'uppercase', letterSpacing: 0.5 },
  sentNumBadge: { backgroundColor: Colors.amberLight, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3 },
  sentNumBadgeTxt: { fontSize: 10, fontWeight: '800', color: Colors.amberDark },
  melodyActivePill: {
    backgroundColor: Colors.purpleLight, borderRadius: 20,
    paddingHorizontal: 10, paddingVertical: 3,
  },
  melodyActiveTxt: { fontSize: 10, fontWeight: '800', color: Colors.purpleDark },
  sentCardBody: {
    borderLeftWidth: 3, borderLeftColor: Colors.purple,
    marginHorizontal: 16, marginVertical: 16,
    paddingLeft: 14,
  },
  sentCardText: { fontSize: 16, fontWeight: '600', color: Colors.textPrimary, lineHeight: 30 },
  rSpoken: { backgroundColor: Colors.purpleLight, color: Colors.purpleDark, borderRadius: 4, overflow: 'hidden' },
  rCurrent: { backgroundColor: Colors.purple, color: '#fff', borderRadius: 4, overflow: 'hidden' },
  melodyPlayingRow: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 16, paddingBottom: 14,
  },
  melBar: {
    width: 3, height: 14, borderRadius: 2,
    backgroundColor: Colors.purple, opacity: 0.5,
  },
  melodyPlayingTxt: { fontSize: 11, fontWeight: '700', color: Colors.purple, marginLeft: 4 },

  // Sentence list
  sentItem: {
    padding: 12, borderRadius: 14, marginBottom: 7,
    flexDirection: 'row', gap: 8, alignItems: 'flex-start',
    borderWidth: 0.5, borderColor: 'transparent',
  },
  sentActive: { backgroundColor: Colors.purpleLight, borderColor: `${Colors.purple}33` },
  sentIdle: { backgroundColor: Colors.bgSecondary },
  sentAccent: {
    width: 3, minHeight: 18, borderRadius: 2,
    backgroundColor: Colors.purple, alignSelf: 'stretch',
    marginTop: 2, flexShrink: 0,
  },
  sentTxt: { fontSize: 13, lineHeight: 20, flex: 1 },

  // Playback controls
  controls: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 14, paddingHorizontal: 18, paddingVertical: 10,
  },
  ctrlBtn: {
    width: 50, height: 50, borderRadius: 25,
    backgroundColor: Colors.bgSecondary,
    borderWidth: 1, borderColor: Colors.borderTertiary,
    alignItems: 'center', justifyContent: 'center',
  },
  playBtn: {
    width: 72, height: 72, borderRadius: 36,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: Colors.purple,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },

  // Action row
  actionRow: {
    flexDirection: 'row', gap: 10,
    paddingHorizontal: 18, paddingTop: 6, paddingBottom: 16,
  },
  actionBtn: {
    flex: 1, paddingVertical: 13,
    borderRadius: 16, alignItems: 'center', justifyContent: 'center',
  },
  actionOutline: { borderWidth: 1.5, borderColor: Colors.borderTertiary, backgroundColor: Colors.bgSecondary },
  actionPurple: { backgroundColor: Colors.purple },
  actionDark: { fontSize: 13, fontWeight: '800', color: Colors.textPrimary },
  actionWhite: { fontSize: 13, fontWeight: '800', color: '#fff' },

  // Source page card
  pageCard: {
    backgroundColor: Colors.white,
    borderRadius: 18, borderWidth: 0.5,
    borderColor: Colors.borderTertiary,
    marginBottom: 14, overflow: 'hidden',
  },
  pageHeader: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14, paddingVertical: 12,
  },
  pageHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  pageIcon: { fontSize: 22 },
  pageTitle: { fontSize: 12, fontWeight: '800', color: Colors.textPrimary },
  pageSub: { fontSize: 10, color: Colors.textTertiary, marginTop: 1 },
  pageToggleRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  pageHLBadge: {
    fontSize: 10, fontWeight: '800', color: Colors.amberDark,
    backgroundColor: Colors.amberLight, borderRadius: 20,
    paddingHorizontal: 8, paddingVertical: 2,
  },
  pageBody: {
    borderTopWidth: 0.5, borderTopColor: Colors.borderTertiary,
    paddingHorizontal: 14, paddingTop: 12, paddingBottom: 12,
  },
  pageText: { fontSize: 13, lineHeight: 26, color: Colors.textSecondary },
  pagePlain: { color: Colors.textSecondary, fontWeight: '500' },
  pageHL: {
    backgroundColor: Colors.amberLight, color: Colors.amberDark,
    fontWeight: '800', borderRadius: 4, overflow: 'hidden',
  },
  pageFooter: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 10 },
  pageFooterDot: { width: 5, height: 5, borderRadius: 3 },
  pageFooterTxt: { fontSize: 10, color: Colors.textTertiary, fontWeight: '500' },
});
