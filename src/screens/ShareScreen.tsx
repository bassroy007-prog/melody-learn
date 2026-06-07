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

export default function ShareScreen() {
  const nav = useNavigation<Nav>();
  const [shared, setShared] = useState(false);

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity onPress={() => nav.goBack()}>
            <Ionicons name="close" size={20} color={Colors.textSecondary} />
          </TouchableOpacity>
          <Text style={s.title}>Share this moment</Text>
          <View style={{ width: 20 }} />
        </View>

        {/* Share card */}
        <View style={s.shareCard}>
          <View style={s.cardTop}>
            <View style={s.appBadge}>
              <Ionicons name="musical-notes" size={13} color="#fff" />
              <Text style={s.appBadgeTxt}> Melody Learn</Text>
            </View>
            <View style={s.scienceBadge}>
              <Text style={s.scienceTxt}>Science</Text>
            </View>
          </View>

          <Text style={s.cardTitle}>Arjun learned today! 🎉</Text>
          <Text style={s.cardSub}>Plants & Photosynthesis · Mom's voice</Text>

          <View style={s.statsRow}>
            {[['⭐', '4/5', 'Stars'], ['🎯', '82%', 'Accuracy'], ['🔥', '7', 'Streak']].map(([e, v, l], i) => (
              <View key={i} style={s.statBox}>
                <Text style={{ fontSize: 16 }}>{e}</Text>
                <Text style={s.statVal}>{v}</Text>
                <Text style={s.statLbl}>{l}</Text>
              </View>
            ))}
          </View>

          <Text style={s.starsEmoji}>⭐⭐⭐⭐☆</Text>

          <View style={s.quoteBox}>
            <Text style={s.quoteTxt}>
              ❤️ "Learning in mom's voice is 40% more effective" — emotional voice connection boosts memory retention.
            </Text>
          </View>
        </View>

        {/* Share button */}
        <TouchableOpacity
          style={[s.btn, s.btnPurple]}
          onPress={() => setShared(true)}
        >
          <Ionicons name="share-social-outline" size={16} color="#fff" />
          <Text style={s.btnTxtW}>{shared ? '✓ Shared!' : ' Share learning moment'}</Text>
        </TouchableOpacity>

        {/* Social buttons */}
        <View style={s.socialRow}>
          <TouchableOpacity style={[s.socialBtn, { backgroundColor: '#25D366' }]}>
            <Text style={s.socialTxt}>💬 WhatsApp</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[s.socialBtn, { backgroundColor: '#E1306C' }]}>
            <Text style={s.socialTxt}>📸 Instagram</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={[s.btn, s.btnOutline]} onPress={() => nav.navigate('Referral')}>
          <Ionicons name="gift-outline" size={16} color={Colors.textPrimary} />
          <Text style={s.btnTxtD}> Invite 2 friends → get 1 week free</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.skipBtn} onPress={() => nav.navigate('MainTabs')}>
          <Text style={s.skipTxt}>Skip for now</Text>
        </TouchableOpacity>

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg },
  scroll: { flex: 1, paddingHorizontal: 18 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  title: { fontWeight: '900', fontSize: 15, color: Colors.textPrimary },
  shareCard: { backgroundColor: Colors.purple, borderRadius: 22, padding: 22, marginBottom: 18 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  appBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 },
  appBadgeTxt: { fontSize: 12, color: '#fff', fontWeight: '700' },
  scienceBadge: { backgroundColor: Colors.amber, borderRadius: 20, paddingHorizontal: 11, paddingVertical: 4 },
  scienceTxt: { fontSize: 11, color: '#fff', fontWeight: '800' },
  cardTitle: { fontSize: 20, fontWeight: '900', color: '#fff', marginBottom: 3 },
  cardSub: { fontSize: 12, color: 'rgba(255,255,255,0.75)', marginBottom: 14 },
  statsRow: { flexDirection: 'row', gap: 7, marginBottom: 14 },
  statBox: { flex: 1, backgroundColor: 'rgba(255,255,255,0.16)', borderRadius: 11, paddingVertical: 9, alignItems: 'center', gap: 2 },
  statVal: { fontSize: 15, fontWeight: '900', color: '#fff' },
  statLbl: { fontSize: 10, color: 'rgba(255,255,255,0.7)' },
  starsEmoji: { fontSize: 22, marginBottom: 12 },
  quoteBox: { backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 12, padding: 12 },
  quoteTxt: { fontSize: 12, color: '#fff', fontWeight: '600', lineHeight: 18 },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 13, borderRadius: 14, marginBottom: 9 },
  btnPurple: { backgroundColor: Colors.purple },
  btnOutline: { borderWidth: 0.5, borderColor: Colors.borderSecondary },
  btnTxtW: { color: '#fff', fontSize: 13, fontWeight: '800' },
  btnTxtD: { color: Colors.textPrimary, fontSize: 13, fontWeight: '800' },
  socialRow: { flexDirection: 'row', gap: 9, marginBottom: 9 },
  socialBtn: { flex: 1, borderRadius: 14, padding: 13, alignItems: 'center' },
  socialTxt: { color: '#fff', fontSize: 13, fontWeight: '800' },
  skipBtn: { alignItems: 'center', padding: 10 },
  skipTxt: { color: Colors.textSecondary, fontSize: 13, fontWeight: '700' },
});
