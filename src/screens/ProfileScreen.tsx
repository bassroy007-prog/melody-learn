import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { Colors } from '../constants/Colors';
import { hasVoice, getReadyCount, type VoiceOwner } from '../state/voiceProfiles';

type Nav = NativeStackNavigationProp<RootStackParamList>;

type VoiceOption = {
  id: string;
  emoji: string;
  name: string;
  sub: string;
  premium: boolean;
  owner?: VoiceOwner;
};

const VOICES: VoiceOption[] = [
  { id: 'ai',      emoji: '🤖',  name: 'AI Voice',       sub: 'Clear, friendly tutor · Always free',         premium: false },
  { id: 'mom',     emoji: '👩',  name: "Mom's Voice",    sub: 'AI-synthesized in Mom\'s voice · Record sample', premium: true, owner: 'mom' },
  { id: 'dad',     emoji: '👨',  name: "Dad's Voice",    sub: 'AI-synthesized in Dad\'s voice · Record sample', premium: true, owner: 'dad' },
  { id: 'teacher', emoji: '🧑‍🏫', name: 'Teacher Voice',  sub: 'Professional, calm teaching style',            premium: true },
];

const METRICS = [
  { icon: 'book', color: Colors.purple, value: '12', label: 'Lessons done' },
  { icon: 'flame', color: Colors.coral, value: '7', label: 'Day streak' },
  { icon: 'checkmark-circle', color: Colors.teal, value: '84%', label: 'Accuracy' },
  { icon: 'star', color: Colors.amber, value: '48', label: 'Stars earned' },
];

export default function ProfileScreen() {
  const nav = useNavigation<Nav>();
  const [selectedVoice, setSelectedVoice] = useState('ai');
  const [, forceRefresh] = useState(0);

  useFocusEffect(React.useCallback(() => {
    forceRefresh(n => n + 1);
  }, []));

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}>
        {/* Avatar hero */}
        <LinearGradient
          colors={['#5B4FE9', '#7C6CF0', '#A89AF8']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={s.avatarSection}
        >
          <View style={s.avatar}>
            <Text style={{ fontSize: 36 }}>👦</Text>
          </View>
          <Text style={s.name}>Arjun</Text>
          <Text style={s.subName}>Age 9 · Science lover</Text>
          <TouchableOpacity style={s.upgradeBtn} onPress={() => nav.navigate('Paywall')}>
            <Ionicons name="star" size={13} color={Colors.amber} />
            <Text style={s.upgradeTxt}>Upgrade to Premium</Text>
          </TouchableOpacity>
        </LinearGradient>

        {/* Metrics grid */}
        <View style={s.metricsGrid}>
          {METRICS.map((m, i) => (
            <View key={i} style={s.metCard}>
              <Ionicons name={m.icon as any} size={18} color={m.color} />
              <Text style={[s.metNum, { color: m.color }]}>{m.value}</Text>
              <Text style={s.metLbl}>{m.label}</Text>
            </View>
          ))}
        </View>

        {/* Voice selection */}
        <Text style={s.sectionTitle}>Voice 🎙</Text>
        {VOICES.map(v => {
          const isActive = selectedVoice === v.id;
          const isFamilyVoice = v.owner === 'mom' || v.owner === 'dad';
          const ready = isFamilyVoice && v.owner ? hasVoice(v.owner) : false;
          const isMom = v.owner === 'mom';
          const vColor = isMom ? Colors.pink : v.owner === 'dad' ? Colors.blue : Colors.purple;
          const vLight = isMom ? Colors.pinkLight : v.owner === 'dad' ? Colors.blueLight : Colors.purpleLight;
          const vDark = isMom ? Colors.pinkDark : v.owner === 'dad' ? Colors.blueDark : Colors.purpleDark;

          return (
            <TouchableOpacity
              key={v.id}
              style={[s.voiceRow, isActive && { backgroundColor: vLight, borderColor: `${vColor}55`, borderWidth: 1.5 }]}
              onPress={() => {
                if (!v.premium) { setSelectedVoice(v.id); return; }
                if (isFamilyVoice && v.owner) {
                  if (ready) setSelectedVoice(v.id);
                  else nav.navigate('VoiceRec', { owner: v.owner });
                } else {
                  nav.navigate('Paywall');
                }
              }}
            >
              <Text style={{ fontSize: 22 }}>{v.emoji}</Text>
              <View style={s.voiceInfo}>
                <View style={s.voiceNameRow}>
                  <Text style={s.voiceName}>{v.name}</Text>
                  {!v.premium && (
                    <View style={s.freeTag}><Text style={s.freeTagTxt}>FREE</Text></View>
                  )}
                </View>
                <Text style={s.voiceSub}>{v.sub}</Text>
                {isFamilyVoice && (
                  <Text style={[s.voiceStatus, { color: ready ? Colors.tealDark : Colors.textTertiary }]}>
                    {ready ? '✓ Voice sample recorded' : '○ Sample not recorded'}
                  </Text>
                )}
              </View>
              {isActive ? (
                <View style={[s.tagActive, { backgroundColor: vLight }]}>
                  <Ionicons name="checkmark" size={11} color={vDark} />
                  <Text style={[s.tagActiveTxt, { color: vDark }]}> Active</Text>
                </View>
              ) : v.premium && !isFamilyVoice ? (
                <TouchableOpacity style={s.tagPremium} onPress={() => nav.navigate('Paywall')}>
                  <Ionicons name="lock-closed" size={11} color={Colors.amberDark} />
                  <Text style={s.tagPremiumTxt}> Upgrade</Text>
                </TouchableOpacity>
              ) : isFamilyVoice && !ready ? (
                <TouchableOpacity
                  style={[s.tagSetup, { backgroundColor: vLight }]}
                  onPress={() => v.owner && nav.navigate('VoiceRec', { owner: v.owner })}
                >
                  <Text style={[s.tagSetupTxt, { color: vDark }]}>Set up →</Text>
                </TouchableOpacity>
              ) : (
                <View style={s.tagSelect}><Text style={s.tagSelectTxt}>Select</Text></View>
              )}
            </TouchableOpacity>
          );
        })}

        {getReadyCount() > 0 && (
          <View style={s.familyBanner}>
            <Text style={s.familyBannerEmoji}>{getReadyCount() === 2 ? '👨‍👩‍👦' : hasVoice('mom') ? '👩' : '👨'}</Text>
            <Text style={s.familyBannerTxt}>
              {getReadyCount() === 2 ? 'Both Mom & Dad voices are ready!' : `${hasVoice('mom') ? "Mom's" : "Dad's"} voice is ready!`}
              {' '}Switch modes in Learn to use them.
            </Text>
          </View>
        )}

        {/* Actions */}
        <TouchableOpacity style={[s.btn, s.btnTeal]} onPress={() => nav.navigate('Parent')}>
          <Ionicons name="bar-chart" size={16} color="#fff" />
          <Text style={s.btnTxtW}> Parent dashboard</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[s.btn, s.btnOutline]} onPress={() => nav.navigate('Referral')}>
          <Ionicons name="gift-outline" size={16} color={Colors.textPrimary} />
          <Text style={s.btnTxtD}> Invite 2 friends → 1 week free</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[s.btn, s.btnOutline]} onPress={() => nav.navigate('Settings')}>
          <Ionicons name="settings-outline" size={16} color={Colors.textPrimary} />
          <Text style={s.btnTxtD}> Settings</Text>
        </TouchableOpacity>

        <View style={{ height: 24 }} />
      </ScrollView>

      {/* Bottom nav */}
      <View style={s.bnav}>
        {[
          { icon: 'home-outline', label: 'Home', onPress: () => nav.navigate('MainTabs') },
          { icon: 'book-outline', label: 'Learn', onPress: () => nav.navigate('MainTabs', { screen: 'Learn' }) },
          { icon: 'game-controller-outline', label: 'Practice', onPress: () => nav.navigate('MainTabs', { screen: 'Practice' }) },
          { icon: 'person', label: 'Profile', onPress: () => {} },
        ].map((item, i) => (
          <TouchableOpacity key={i} style={s.bni} onPress={item.onPress}>
            <View style={[s.bniIcon, i === 3 && { backgroundColor: Colors.purpleLight }]}>
              <Ionicons name={item.icon as any} size={20} color={i === 3 ? Colors.purple : Colors.textTertiary} />
            </View>
            <Text style={[s.bniLbl, i === 3 && { color: Colors.purple }]}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg },
  scroll: { flex: 1, paddingHorizontal: 18 },

  // Avatar hero
  avatarSection: {
    alignItems: 'center',
    paddingTop: 30, paddingBottom: 26,
    gap: 6,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    marginBottom: 20,
  },
  avatar: {
    width: 84, height: 84, borderRadius: 42,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderWidth: 3, borderColor: 'rgba(255,255,255,0.5)',
    alignItems: 'center', justifyContent: 'center', marginBottom: 4,
  },
  name: { fontSize: 22, fontWeight: '900', color: '#fff', letterSpacing: -0.3 },
  subName: { fontSize: 13, color: 'rgba(255,255,255,0.75)', fontWeight: '600' },
  upgradeBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: Colors.amber,
    borderRadius: 22, paddingHorizontal: 20, paddingVertical: 9, marginTop: 8,
  },
  upgradeTxt: { color: '#fff', fontSize: 13, fontWeight: '800' },

  // Metrics grid
  metricsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 22 },
  metCard: {
    width: '47%',
    backgroundColor: Colors.white,
    borderRadius: 16, padding: 16,
    alignItems: 'center', gap: 4,
    shadowColor: Colors.textPrimary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  metNum: { fontSize: 26, fontWeight: '900', letterSpacing: -0.5 },
  metLbl: { fontSize: 11, fontWeight: '600', color: Colors.textSecondary },

  sectionTitle: {
    fontWeight: '900', fontSize: 14,
    color: Colors.textPrimary, letterSpacing: -0.2,
    marginBottom: 10, marginTop: 4,
  },

  // Voice rows
  voiceRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 14, borderRadius: 16, marginBottom: 9,
    borderWidth: 1, borderColor: Colors.borderTertiary,
    backgroundColor: Colors.white,
    shadowColor: Colors.textPrimary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  voiceInfo: { flex: 1, gap: 3 },
  voiceNameRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  voiceName: { fontWeight: '800', fontSize: 13, color: Colors.textPrimary },
  voiceSub: { fontSize: 11, color: Colors.textSecondary },
  voiceStatus: { fontSize: 10, fontWeight: '700' },
  freeTag: {
    backgroundColor: Colors.tealLight,
    borderRadius: 20, paddingHorizontal: 8, paddingVertical: 2,
  },
  freeTagTxt: { fontSize: 9, fontWeight: '900', color: Colors.tealDark },
  tagActive: { flexDirection: 'row', alignItems: 'center', borderRadius: 20, paddingHorizontal: 9, paddingVertical: 4 },
  tagActiveTxt: { fontSize: 11, fontWeight: '800' },
  tagPremium: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.amberLight,
    borderRadius: 20, paddingHorizontal: 9, paddingVertical: 4,
  },
  tagPremiumTxt: { fontSize: 11, fontWeight: '800', color: Colors.amberDark },
  tagSetup: { borderRadius: 20, paddingHorizontal: 11, paddingVertical: 5 },
  tagSetupTxt: { fontSize: 11, fontWeight: '800' },
  tagSelect: {
    backgroundColor: Colors.purpleLight,
    borderRadius: 20, paddingHorizontal: 9, paddingVertical: 4,
  },
  tagSelectTxt: { fontSize: 11, fontWeight: '800', color: Colors.purpleDark },

  familyBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: Colors.pinkLight, borderRadius: 16,
    padding: 14, marginBottom: 18,
    borderWidth: 1, borderColor: `${Colors.pink}30`,
  },
  familyBannerEmoji: { fontSize: 28 },
  familyBannerTxt: { fontSize: 12, fontWeight: '700', color: Colors.pinkDark, flex: 1, lineHeight: 19 },

  // Action buttons
  btn: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 8,
    paddingVertical: 14, borderRadius: 16, marginBottom: 10,
  },
  btnTeal: { backgroundColor: Colors.teal },
  btnOutline: {
    borderWidth: 1.5, borderColor: Colors.borderTertiary,
    backgroundColor: Colors.bgSecondary,
  },
  btnTxtW: { color: '#fff', fontSize: 13, fontWeight: '800' },
  btnTxtD: { color: Colors.textPrimary, fontSize: 13, fontWeight: '800' },

  // Bottom nav
  bnav: {
    flexDirection: 'row',
    borderTopWidth: 0,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 10,
    backgroundColor: Colors.white,
    paddingBottom: 14, paddingTop: 9,
  },
  bni: { flex: 1, alignItems: 'center', gap: 3, paddingVertical: 5 },
  bniIcon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  bniLbl: { fontSize: 10, fontWeight: '700', color: Colors.textTertiary },
});
