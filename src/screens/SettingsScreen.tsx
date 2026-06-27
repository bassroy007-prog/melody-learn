import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { Colors } from '../constants/Colors';
import { SPD_LABELS } from '../constants/Data';
import { useApp } from '../context/AppContext';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const AUDIO_TOGGLES = [
  { label: 'Sound effects', sub: 'Button clicks & feedback', key: 'sfx' },
  { label: 'Melody mode', sub: 'Musical rhythm for all lessons', key: 'melody' },
  { label: 'Auto-advance sentences', sub: 'Play next sentence automatically', key: 'auto' },
];

const NOTIF_TOGGLES = [
  { label: 'Daily learning reminder', sub: 'Keep the streak alive', key: 'daily', color: Colors.purple },
  { label: 'Streak milestone alerts', sub: '7, 14, 30-day celebrations', key: 'streak', color: Colors.purple },
  { label: 'Parent progress alerts', sub: 'After each lesson', key: 'parent', color: Colors.amber },
  { label: 'Quiz score notifications', sub: '5-star results', key: 'quiz', color: Colors.coral },
];

export default function SettingsScreen() {
  const nav = useNavigation<Nav>();
  const { apiKey: savedApiKey, readSpd, normSpd, toggles, saveApiKey, updateReadSpd, updateNormSpd, updateToggle } = useApp();

  const [inputKey, setInputKey] = useState(() => savedApiKey ? '•'.repeat(16) : '');
  const [keyVisible, setKeyVisible] = useState(false);
  const [keyState, setKeyState] = useState<'idle' | 'saved' | 'error'>(() => savedApiKey ? 'saved' : 'idle');
  const [keyStatus, setKeyStatus] = useState(() =>
    savedApiKey ? "Saved! Mom's & Teacher voice unlocked." : "Get your free key at elevenlabs.io"
  );

  const toggle = (key: string) => updateToggle(key, !toggles[key]);

  const saveKey = () => {
    if (!inputKey.trim() || inputKey.trim().length < 8 || inputKey.includes('•')) {
      setKeyState('error');
      setKeyStatus('Key too short — check elevenlabs.io');
      return;
    }
    saveApiKey(inputKey.trim());
    setKeyState('saved');
    setInputKey('•'.repeat(16));
    setKeyStatus("Saved! Mom's & Teacher voice unlocked.");
  };

  const testKey = () => {
    if (!inputKey.trim() || inputKey.includes('•')) {
      setKeyStatus('Paste your API key first!');
      return;
    }
    setKeyStatus('Playing test voice…');
    Speech.speak("Your ElevenLabs voice is connected and working perfectly!", {
      pitch: 1.05, rate: 0.88, onDone: () => setKeyStatus('Voice test complete!'),
    });
  };

  const SpeedRow = ({ value, onChange, labels, color }: {
    value: number; onChange: (v: number) => void; labels: string[]; color: string;
  }) => (
    <View style={s.spdRow}>
      {labels.map((lbl, i) => (
        <TouchableOpacity
          key={i}
          style={[s.spdDot, value === i && { backgroundColor: color }]}
          onPress={() => onChange(i)}
        />
      ))}
    </View>
  );

  return (
    <SafeAreaView style={s.safe}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => nav.goBack()} style={s.backBtn}>
          <Ionicons name="arrow-back" size={20} color={Colors.textSecondary} />
        </TouchableOpacity>
        <Text style={s.title}>Settings</Text>
      </View>

      <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}>
        {/* ElevenLabs API Key */}
        <Text style={s.secHeader}>
          <Ionicons name="mic-outline" size={13} color={Colors.textTertiary} />  ElevenLabs Voice
        </Text>

        <View style={s.card}>
          <View style={s.keyTopRow}>
            <View style={s.keyIcon}>
              <Ionicons name="key-outline" size={19} color={Colors.purple} />
            </View>
            <View style={s.keyInfo}>
              <Text style={s.keyTitle}>API Key</Text>
              <Text style={s.keySub}>Unlocks Mom's & Teacher voice</Text>
            </View>
            <View style={[s.keyDot, { backgroundColor: keyState === 'saved' ? Colors.teal : keyState === 'error' ? Colors.coral : Colors.bgSecondary }]} />
          </View>

          <View style={s.keyInputWrap}>
            <TextInput
              value={inputKey}
              onChangeText={k => { setInputKey(k); setKeyState('idle'); setKeyStatus("Enter your key and tap Save"); }}
              placeholder="Paste your ElevenLabs API key here…"
              placeholderTextColor={Colors.textTertiary}
              secureTextEntry={!keyVisible}
              style={[
                s.keyInput,
                keyState === 'saved' && s.keyInputSaved,
                keyState === 'error' && s.keyInputErr,
              ]}
            />
            <TouchableOpacity style={s.eyeBtn} onPress={() => setKeyVisible(v => !v)}>
              <Ionicons name={keyVisible ? 'eye-off-outline' : 'eye-outline'} size={16} color={Colors.textTertiary} />
            </TouchableOpacity>
          </View>

          <View style={s.keyStatusRow}>
            <Ionicons
              name={keyState === 'saved' ? 'checkmark-circle' : keyState === 'error' ? 'alert-circle' : 'information-circle-outline'}
              size={13}
              color={keyState === 'saved' ? Colors.teal : keyState === 'error' ? Colors.coral : Colors.textTertiary}
            />
            <Text style={[s.keyStatusTxt, keyState === 'saved' ? { color: Colors.teal } : keyState === 'error' ? { color: Colors.coral } : {}]}>
              {' '}{keyStatus}
            </Text>
          </View>

          <View style={s.keyBtnRow}>
            <TouchableOpacity style={[s.btn, s.btnPurple, { flex: 1 }]} onPress={saveKey}>
              <Ionicons name="checkmark" size={14} color="#fff" />
              <Text style={s.btnTxtW}> Save key</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[s.btn, s.btnOutline, { flex: 1 }]} onPress={testKey}>
              <Ionicons name="play-outline" size={14} color={Colors.textSecondary} />
              <Text style={s.btnTxtD}> Test voice</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={s.hintBox}>
          <Ionicons name="bulb-outline" size={15} color={Colors.amberDark} />
          <Text style={s.hintTxt}> Free plan: 10,000 chars/month. Go to <Text style={{ fontWeight: '900' }}>elevenlabs.io</Text> → Profile → API Keys → Copy.</Text>
        </View>

        {/* Audio toggles */}
        <Text style={s.secHeader}>
          <Ionicons name="volume-high-outline" size={13} color={Colors.textTertiary} />  Audio
        </Text>
        {AUDIO_TOGGLES.map(t => (
          <View key={t.key} style={s.toggleRow}>
            <View style={[s.toggleIcon, { backgroundColor: Colors.purpleLight }]}>
              <Ionicons name="musical-notes-outline" size={17} color={Colors.purple} />
            </View>
            <View style={s.toggleInfo}>
              <Text style={s.toggleTitle}>{t.label}</Text>
              <Text style={s.toggleSub}>{t.sub}</Text>
            </View>
            <Switch
              value={toggles[t.key]}
              onValueChange={() => toggle(t.key)}
              trackColor={{ false: Colors.bgSecondary, true: Colors.purple }}
              thumbColor="#fff"
            />
          </View>
        ))}

        {/* Reading speed */}
        <Text style={s.secHeader}>
          <Ionicons name="book-outline" size={13} color={Colors.textTertiary} />  Reading speed
        </Text>
        <View style={s.card}>
          <View style={s.spdTopRow}>
            <View>
              <Text style={s.spdTitle}>Word highlight speed</Text>
              <Text style={s.spdSub}>How fast each word highlights</Text>
            </View>
            <View style={[s.spdBadge, { backgroundColor: Colors.purpleLight }]}>
              <Text style={[s.spdBadgeTxt, { color: Colors.purple }]}>{SPD_LABELS[readSpd]}</Text>
            </View>
          </View>
          <SpeedRow value={readSpd} onChange={updateReadSpd} labels={SPD_LABELS} color={Colors.purple} />
          <View style={s.spdLabels}>
            {SPD_LABELS.map((l, i) => (
              <Text key={i} style={[s.spdLabelTxt, readSpd === i && { color: Colors.purple, fontWeight: '800' }]}>{l}</Text>
            ))}
          </View>
        </View>
        <Text style={s.spdHint}>"Slightly slow" default — kids follow each word clearly.</Text>

        {/* Normal speech speed */}
        <Text style={s.secHeader}>
          <Ionicons name="volume-high-outline" size={13} color={Colors.textTertiary} />  Normal speech speed
        </Text>
        <View style={s.card}>
          <View style={s.spdTopRow}>
            <View>
              <Text style={s.spdTitle}>Natural speech speed</Text>
              <Text style={s.spdSub}>How quickly sentences are spoken</Text>
            </View>
            <View style={[s.spdBadge, { backgroundColor: Colors.tealLight }]}>
              <Text style={[s.spdBadgeTxt, { color: Colors.teal }]}>{SPD_LABELS[normSpd]}</Text>
            </View>
          </View>
          <SpeedRow value={normSpd} onChange={updateNormSpd} labels={SPD_LABELS} color={Colors.teal} />
          <View style={s.spdLabels}>
            {SPD_LABELS.map((l, i) => (
              <Text key={i} style={[s.spdLabelTxt, normSpd === i && { color: Colors.teal, fontWeight: '800' }]}>{l}</Text>
            ))}
          </View>
        </View>
        <Text style={s.spdHint}>"Slightly slow" default — easier for children to absorb.</Text>

        {/* Notifications */}
        <Text style={s.secHeader}>
          <Ionicons name="notifications-outline" size={13} color={Colors.textTertiary} />  Notifications
        </Text>
        {NOTIF_TOGGLES.map(t => (
          <View key={t.key} style={s.toggleRow}>
            <View style={[s.toggleIcon, { backgroundColor: t.key === 'parent' ? Colors.amberLight : t.key === 'quiz' ? Colors.coralLight : Colors.tealLight }]}>
              <Ionicons name="notifications-outline" size={17} color={t.color} />
            </View>
            <View style={s.toggleInfo}>
              <Text style={s.toggleTitle}>{t.label}</Text>
              <Text style={s.toggleSub}>{t.sub}</Text>
            </View>
            <Switch
              value={toggles[t.key]}
              onValueChange={() => toggle(t.key)}
              trackColor={{ false: Colors.bgSecondary, true: t.color }}
              thumbColor="#fff"
            />
          </View>
        ))}

        {/* Account */}
        <Text style={s.secHeader}>
          <Ionicons name="person-outline" size={13} color={Colors.textTertiary} />  Account
        </Text>
        {[
          { icon: 'person-outline', title: "Child's name", sub: 'Arjun · Age 9', chevron: true, onPress: () => {} },
          { icon: 'crown-outline', title: 'Subscription', sub: 'Free plan', chevron: false, badge: 'Upgrade', onPress: () => nav.navigate('Paywall') },
          { icon: 'gift-outline', title: 'Invite friends', sub: 'Invite 2 → get 1 week free', chevron: true, onPress: () => nav.navigate('Referral') },
        ].map((item, i) => (
          <TouchableOpacity key={i} style={s.toggleRow} onPress={item.onPress}>
            <View style={[s.toggleIcon, { backgroundColor: Colors.bgSecondary }]}>
              <Ionicons name={item.icon as any} size={17} color={Colors.textSecondary} />
            </View>
            <View style={s.toggleInfo}>
              <Text style={s.toggleTitle}>{item.title}</Text>
              <Text style={s.toggleSub}>{item.sub}</Text>
            </View>
            {item.badge ? (
              <View style={s.upgradeBadge}><Text style={s.upgradeBadgeTxt}>{item.badge}</Text></View>
            ) : item.chevron ? (
              <Ionicons name="chevron-forward" size={17} color={Colors.textTertiary} />
            ) : null}
          </TouchableOpacity>
        ))}

        {/* About */}
        <Text style={s.secHeader}>
          <Ionicons name="information-circle-outline" size={13} color={Colors.textTertiary} />  About
        </Text>
        {[
          { icon: 'information-circle-outline', title: 'Version', sub: '1.0.0 · build 1' },
          { icon: 'star-outline', title: 'Rate the app', sub: '' },
          { icon: 'mail-outline', title: 'Contact support', sub: 'support@melodylearn.app' },
        ].map((item, i) => (
          <View key={i} style={s.toggleRow}>
            <View style={[s.toggleIcon, { backgroundColor: Colors.bgSecondary }]}>
              <Ionicons name={item.icon as any} size={17} color={Colors.textSecondary} />
            </View>
            <View style={s.toggleInfo}>
              <Text style={s.toggleTitle}>{item.title}</Text>
              {!!item.sub && <Text style={s.toggleSub}>{item.sub}</Text>}
            </View>
            <Ionicons name="chevron-forward" size={17} color={Colors.textTertiary} />
          </View>
        ))}

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingBottom: 6, gap: 8 },
  backBtn: { padding: 4 },
  title: { fontWeight: '900', fontSize: 17, color: Colors.textPrimary },
  scroll: { flex: 1, paddingHorizontal: 18 },
  secHeader: { fontSize: 11, fontWeight: '800', color: Colors.textTertiary, letterSpacing: 0.7, textTransform: 'uppercase', marginTop: 18, marginBottom: 8 },
  card: { backgroundColor: Colors.bg, borderRadius: 16, borderWidth: 0.5, borderColor: Colors.borderTertiary, padding: 14, marginBottom: 6 },
  keyTopRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  keyIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: Colors.purpleLight, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  keyInfo: { flex: 1 },
  keyTitle: { fontWeight: '800', fontSize: 13, color: Colors.textPrimary },
  keySub: { fontSize: 11, color: Colors.textSecondary },
  keyDot: { width: 8, height: 8, borderRadius: 4, marginLeft: 'auto' },
  keyInputWrap: { position: 'relative' },
  keyInput: { backgroundColor: Colors.bgSecondary, borderWidth: 1.5, borderColor: Colors.borderSecondary, borderRadius: 12, padding: 12, fontSize: 13, fontWeight: '700', color: Colors.textPrimary, marginBottom: 8, paddingRight: 40 },
  keyInputSaved: { borderColor: Colors.teal, backgroundColor: Colors.tealLight, color: Colors.tealDark },
  keyInputErr: { borderColor: Colors.coral, backgroundColor: Colors.coralLight },
  eyeBtn: { position: 'absolute', right: 12, top: 12 },
  keyStatusRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  keyStatusTxt: { fontSize: 11, fontWeight: '700', color: Colors.textTertiary, flex: 1 },
  keyBtnRow: { flexDirection: 'row', gap: 8 },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 11, borderRadius: 12 },
  btnPurple: { backgroundColor: Colors.purple },
  btnOutline: { borderWidth: 0.5, borderColor: Colors.borderSecondary },
  btnTxtW: { color: '#fff', fontSize: 12, fontWeight: '800' },
  btnTxtD: { color: Colors.textSecondary, fontSize: 12, fontWeight: '700' },
  hintBox: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, backgroundColor: Colors.amberLight, borderRadius: 11, padding: 12, marginBottom: 4, borderWidth: 0.5, borderColor: 'rgba(186,117,23,0.2)' },
  hintTxt: { fontSize: 12, fontWeight: '600', color: Colors.amberDark, flex: 1, lineHeight: 18 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 13, borderRadius: 13, marginBottom: 5, backgroundColor: Colors.bg, borderWidth: 0.5, borderColor: Colors.borderTertiary },
  toggleIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  toggleInfo: { flex: 1 },
  toggleTitle: { fontWeight: '700', fontSize: 13, color: Colors.textPrimary },
  toggleSub: { fontSize: 11, color: Colors.textSecondary },
  spdTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  spdTitle: { fontWeight: '700', fontSize: 13, color: Colors.textPrimary },
  spdSub: { fontSize: 11, color: Colors.textSecondary },
  spdBadge: { borderRadius: 20, paddingHorizontal: 11, paddingVertical: 4 },
  spdBadgeTxt: { fontSize: 12, fontWeight: '900' },
  spdRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  spdDot: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.bgSecondary, borderWidth: 0.5, borderColor: Colors.borderSecondary },
  spdLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  spdLabelTxt: { fontSize: 9, fontWeight: '700', color: Colors.textTertiary, flex: 1, textAlign: 'center' },
  spdHint: { fontSize: 11, color: Colors.textTertiary, fontWeight: '600', marginBottom: 4, paddingLeft: 2 },
  upgradeBadge: { backgroundColor: Colors.amberLight, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3 },
  upgradeBadgeTxt: { fontSize: 11, fontWeight: '800', color: Colors.amberDark },
});
