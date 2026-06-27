import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { Colors } from '../constants/Colors';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const HOW_IT_WORKS = [
  { emoji: '🔗', title: 'Share your code', sub: 'Send to a parent friend via WhatsApp or Instagram' },
  { emoji: '✅', title: 'Friend signs up', sub: 'They get 7 days Premium free automatically' },
  { emoji: '🎁', title: 'You both win', sub: 'Invite 2 friends and you get 1 week free' },
];

export default function ReferralScreen() {
  const nav = useNavigation<Nav>();
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);

  const copy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity onPress={() => nav.goBack()} style={s.backBtn}>
            <Ionicons name="arrow-back" size={20} color={Colors.textSecondary} />
          </TouchableOpacity>
          <Text style={s.title}>Invite friends</Text>
          <View style={{ width: 36 }} />
        </View>

        {/* Gradient hero */}
        <LinearGradient
          colors={['#5B4FE9', '#7C6CF0', '#A89AF8']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={s.heroCard}
        >
          <View style={s.heroIconRing}>
            <Ionicons name="gift" size={36} color="#fff" />
          </View>
          <Text style={s.heroTitle}>Invite 2 parents,{'\n'}get 1 week FREE!</Text>
          <Text style={s.heroSub}>Friends also get 7 days premium when they join!</Text>
          <View style={s.heroPill}>
            <Ionicons name="people-outline" size={13} color="#fff" />
            <Text style={s.heroPillTxt}>347 parents joined this week</Text>
          </View>
        </LinearGradient>

        {/* Invite code card */}
        <View style={s.codeCard}>
          <Text style={s.codeLbl}>Your invite code</Text>
          <Text style={s.code}>ML7X4K</Text>
          <View style={s.codeActions}>
            <TouchableOpacity
              style={[s.copyBtn, copied && s.copyBtnDone]}
              onPress={copy}
            >
              <Ionicons
                name={copied ? 'checkmark-circle' : 'copy-outline'}
                size={15}
                color={copied ? Colors.tealDark : Colors.purple}
              />
              <Text style={[s.copyTxt, copied && { color: Colors.tealDark }]}>
                {copied ? 'Copied!' : 'Copy code'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.qrBtn}>
              <Ionicons name="qr-code-outline" size={15} color={Colors.textSecondary} />
              <Text style={s.qrTxt}>QR code</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Progress card */}
        <View style={s.card}>
          <View style={s.progressRow}>
            <Text style={s.progressLabel}>Invites accepted</Text>
            <Text style={s.progressCount}>1 / 2</Text>
          </View>
          <View style={s.progTrack}>
            <View style={[s.progFill, { width: '50%' }]} />
          </View>
          <Text style={s.progressHint}>1 more invite = 1 free week unlocked!</Text>
          <View style={s.inviteSlots}>
            <View style={s.inviteSlotDone}>
              <Ionicons name="checkmark-circle" size={18} color={Colors.teal} />
              <Text style={s.inviteSlotTxtDone}>Priya joined ✓</Text>
            </View>
            <View style={s.inviteSlotPending}>
              <Ionicons name="person-add-outline" size={18} color={Colors.textTertiary} />
              <Text style={s.inviteSlotTxtPending}>Waiting…</Text>
            </View>
          </View>
        </View>

        {/* How it works */}
        <Text style={s.secTitle}>How it works</Text>
        {HOW_IT_WORKS.map((item, i) => (
          <View key={i} style={s.howRow}>
            <View style={s.howEmoji}>
              <Text style={{ fontSize: 22 }}>{item.emoji}</Text>
            </View>
            <View style={s.howInfo}>
              <Text style={s.howTitle}>{item.title}</Text>
              <Text style={s.howSub}>{item.sub}</Text>
            </View>
          </View>
        ))}

        {/* Share buttons */}
        <TouchableOpacity
          style={s.btnPurple}
          onPress={() => setShared(true)}
        >
          <Ionicons name="share-social-outline" size={16} color="#fff" />
          <Text style={s.btnTxtW}>{shared ? '✓ Shared!' : ' Share invite message'}</Text>
        </TouchableOpacity>

        <View style={s.socialRow}>
          <TouchableOpacity style={[s.socialBtn, { backgroundColor: '#25D366' }]}>
            <Text style={s.socialTxt}>💬 WhatsApp</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[s.socialBtn, { backgroundColor: '#E1306C' }]}>
            <Text style={s.socialTxt}>📸 Instagram</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 28 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg },
  scroll: { flex: 1, paddingHorizontal: 18 },

  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  backBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.bgSecondary, alignItems: 'center', justifyContent: 'center' },
  title: { fontWeight: '900', fontSize: 16, color: Colors.textPrimary },

  // Gradient hero
  heroCard: {
    borderRadius: 24, padding: 24, marginBottom: 18, alignItems: 'center', gap: 10,
  },
  heroIconRing: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.35)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 4,
  },
  heroTitle: {
    fontSize: 24, fontWeight: '900', color: '#fff',
    textAlign: 'center', lineHeight: 32, letterSpacing: -0.4,
  },
  heroSub: { fontSize: 13, color: 'rgba(255,255,255,0.82)', textAlign: 'center', lineHeight: 20 },
  heroPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)',
    marginTop: 4,
  },
  heroPillTxt: { fontSize: 12, fontWeight: '700', color: '#fff' },

  // Code card
  codeCard: {
    backgroundColor: Colors.white,
    borderRadius: 20, borderWidth: 1, borderColor: Colors.borderTertiary,
    padding: 20, marginBottom: 14, alignItems: 'center',
    shadowColor: Colors.textPrimary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
  },
  codeLbl: {
    fontSize: 11, color: Colors.textSecondary, fontWeight: '700',
    textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8,
  },
  code: {
    fontSize: 36, fontWeight: '900', letterSpacing: 8,
    color: Colors.purple, marginBottom: 16,
  },
  codeActions: { flexDirection: 'row', gap: 9, width: '100%' },
  copyBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: Colors.purpleLight, borderRadius: 14,
    paddingVertical: 11,
  },
  copyBtnDone: { backgroundColor: Colors.tealLight },
  copyTxt: { fontSize: 13, fontWeight: '800', color: Colors.purple },
  qrBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: Colors.bgSecondary,
    borderRadius: 14, paddingVertical: 11,
    borderWidth: 1.5, borderColor: Colors.borderTertiary,
  },
  qrTxt: { fontSize: 13, fontWeight: '700', color: Colors.textSecondary },

  // Progress card
  card: {
    backgroundColor: Colors.white,
    borderRadius: 20, borderWidth: 1, borderColor: Colors.borderTertiary,
    padding: 18, marginBottom: 22,
    shadowColor: Colors.textPrimary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  progressLabel: { fontWeight: '800', fontSize: 13, color: Colors.textPrimary },
  progressCount: { fontWeight: '900', color: Colors.purple, fontSize: 16 },
  progTrack: { height: 8, backgroundColor: Colors.bgTertiary, borderRadius: 4, overflow: 'hidden', marginBottom: 8 },
  progFill: { height: '100%', borderRadius: 4, backgroundColor: Colors.purple },
  progressHint: { fontSize: 12, fontWeight: '700', color: Colors.purple, marginBottom: 14 },
  inviteSlots: { flexDirection: 'row', gap: 9 },
  inviteSlotDone: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: Colors.tealLight, padding: 12, borderRadius: 14,
    borderWidth: 1, borderColor: `${Colors.teal}30`,
  },
  inviteSlotTxtDone: { fontSize: 12, fontWeight: '800', color: Colors.tealDark },
  inviteSlotPending: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: Colors.bgSecondary, padding: 12, borderRadius: 14,
    borderWidth: 1, borderColor: Colors.borderTertiary,
  },
  inviteSlotTxtPending: { fontSize: 12, fontWeight: '700', color: Colors.textTertiary },

  // How it works
  secTitle: { fontWeight: '900', fontSize: 14, color: Colors.textPrimary, marginBottom: 12, letterSpacing: -0.2 },
  howRow: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: Colors.white, borderRadius: 18,
    padding: 14, marginBottom: 10,
    borderWidth: 1, borderColor: Colors.borderTertiary,
    shadowColor: Colors.textPrimary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 5,
    elevation: 1,
  },
  howEmoji: {
    width: 48, height: 48, borderRadius: 15,
    backgroundColor: Colors.purpleLight,
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  howInfo: { flex: 1 },
  howTitle: { fontSize: 13, fontWeight: '800', color: Colors.textPrimary },
  howSub: { fontSize: 11, color: Colors.textSecondary, marginTop: 2, lineHeight: 16 },

  // Action buttons
  btnPurple: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 14, borderRadius: 16, marginBottom: 10,
    backgroundColor: Colors.purple,
    shadowColor: Colors.purple,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    elevation: 5,
  },
  btnTxtW: { color: '#fff', fontSize: 13, fontWeight: '800' },
  socialRow: { flexDirection: 'row', gap: 9 },
  socialBtn: { flex: 1, borderRadius: 16, paddingVertical: 13, alignItems: 'center' },
  socialTxt: { color: '#fff', fontSize: 13, fontWeight: '800' },
});
