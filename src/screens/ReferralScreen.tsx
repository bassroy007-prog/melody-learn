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

type Nav = NativeStackNavigationProp<RootStackParamList>;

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
        </View>

        {/* Hero card */}
        <View style={s.heroCard}>
          <Ionicons name="gift" size={48} color="rgba(255,255,255,0.9)" style={{ marginBottom: 12 }} />
          <Text style={s.heroTitle}>Invite 2 parents{'\n'}get 1 week FREE!</Text>
          <Text style={s.heroSub}>Friends also get 7 days premium free when they sign up!</Text>
        </View>

        {/* Code card */}
        <View style={s.codeCard}>
          <Text style={s.codeLbl}>Your invite code</Text>
          <Text style={s.code}>ML7X4K</Text>
          <TouchableOpacity
            style={[s.copyBtn, copied && s.copyBtnDone]}
            onPress={copy}
          >
            <Ionicons name={copied ? 'checkmark' : 'copy-outline'} size={14} color={copied ? Colors.tealDark : Colors.purpleDark} />
            <Text style={[s.copyTxt, copied && { color: Colors.tealDark }]}>
              {copied ? 'Copied!' : ' Copy code'}
            </Text>
          </TouchableOpacity>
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
          <View style={s.inviteSlots}>
            <View style={[s.inviteSlot, { backgroundColor: Colors.tealLight, borderColor: 'rgba(29,158,117,0.2)' }]}>
              <Ionicons name="checkmark-circle" size={20} color={Colors.teal} />
              <Text style={[s.inviteSlotTxt, { color: Colors.tealDark }]}>Priya joined</Text>
            </View>
            <View style={[s.inviteSlot, { backgroundColor: Colors.bgSecondary, borderColor: Colors.borderTertiary }]}>
              <Ionicons name="time-outline" size={20} color={Colors.textTertiary} />
              <Text style={[s.inviteSlotTxt, { color: Colors.textTertiary }]}>Waiting...</Text>
            </View>
          </View>
        </View>

        {/* Share buttons */}
        <TouchableOpacity style={[s.btn, s.btnPurple]} onPress={() => setShared(true)}>
          <Ionicons name="share-social-outline" size={16} color="#fff" />
          <Text style={s.btnTxtW}>{shared ? '✓ Shared!' : ' Share invite message'}</Text>
        </TouchableOpacity>

        <View style={s.socialRow}>
          <TouchableOpacity style={[s.socialBtn, { backgroundColor: '#25D366' }]}>
            <Text style={s.socialTxt}>WhatsApp</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[s.socialBtn, { backgroundColor: '#E1306C' }]}>
            <Text style={s.socialTxt}>Instagram</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg },
  scroll: { flex: 1, paddingHorizontal: 18 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  backBtn: { padding: 4 },
  title: { fontWeight: '900', fontSize: 16, color: Colors.textPrimary },
  heroCard: { backgroundColor: Colors.purple, borderRadius: 22, padding: 22, marginBottom: 16, alignItems: 'center' },
  heroTitle: { fontSize: 23, fontWeight: '900', color: '#fff', textAlign: 'center', lineHeight: 30, marginBottom: 8 },
  heroSub: { fontSize: 13, color: 'rgba(255,255,255,0.82)', textAlign: 'center', lineHeight: 20 },
  codeCard: { backgroundColor: Colors.bg, borderRadius: 16, borderWidth: 0.5, borderColor: Colors.borderTertiary, padding: 16, marginBottom: 14, alignItems: 'center' },
  codeLbl: { fontSize: 11, color: Colors.textSecondary, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 },
  code: { fontSize: 28, fontWeight: '900', letterSpacing: 5, color: Colors.purple, marginBottom: 12 },
  copyBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.purpleLight, borderRadius: 20, paddingHorizontal: 15, paddingVertical: 7 },
  copyBtnDone: { backgroundColor: Colors.tealLight },
  copyTxt: { fontSize: 12, fontWeight: '800', color: Colors.purpleDark },
  card: { backgroundColor: Colors.bg, borderRadius: 16, borderWidth: 0.5, borderColor: Colors.borderTertiary, padding: 16, marginBottom: 14 },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  progressLabel: { fontWeight: '800', fontSize: 13, color: Colors.textPrimary },
  progressCount: { fontWeight: '900', color: Colors.purple, fontSize: 15 },
  progTrack: { height: 5, backgroundColor: Colors.bgSecondary, borderRadius: 3, overflow: 'hidden', marginBottom: 12 },
  progFill: { height: '100%', borderRadius: 3, backgroundColor: Colors.purple },
  inviteSlots: { flexDirection: 'row', gap: 9 },
  inviteSlot: { flex: 1, alignItems: 'center', padding: 11, borderRadius: 12, borderWidth: 0.5, gap: 5 },
  inviteSlotTxt: { fontSize: 11, fontWeight: '800' },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 13, borderRadius: 14, marginBottom: 9 },
  btnPurple: { backgroundColor: Colors.purple },
  btnTxtW: { color: '#fff', fontSize: 13, fontWeight: '800' },
  socialRow: { flexDirection: 'row', gap: 9 },
  socialBtn: { flex: 1, borderRadius: 14, padding: 13, alignItems: 'center' },
  socialTxt: { color: '#fff', fontSize: 13, fontWeight: '800' },
});
