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

const STATS: [string, string, string][] = [
  ['⭐', '4/5', 'Stars'],
  ['🎯', '82%', 'Accuracy'],
  ['🔥', '7', 'Streak'],
];

export default function ShareScreen() {
  const nav = useNavigation<Nav>();
  const [shared, setShared] = useState(false);

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity style={s.closeBtn} onPress={() => nav.goBack()}>
            <Ionicons name="close" size={18} color={Colors.textSecondary} />
          </TouchableOpacity>
          <Text style={s.title}>Share this moment</Text>
          <View style={{ width: 36 }} />
        </View>

        {/* Gradient share card */}
        <LinearGradient
          colors={['#5B4FE9', '#7C6CF0', '#A89AF8']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={s.shareCard}
        >
          {/* Card header row */}
          <View style={s.cardTop}>
            <View style={s.appBadge}>
              <Ionicons name="musical-notes" size={12} color="#fff" />
              <Text style={s.appBadgeTxt}> Melody Learn</Text>
            </View>
            <View style={s.scienceBadge}>
              <Text style={s.scienceTxt}>🔬 Science</Text>
            </View>
          </View>

          {/* Achievement headline */}
          <Text style={s.cardTitle}>Arjun learned today! 🎉</Text>
          <Text style={s.cardSub}>Plants & Photosynthesis · Mom's voice</Text>

          {/* Frosted stat boxes */}
          <View style={s.statsRow}>
            {STATS.map(([e, v, l], i) => (
              <View key={i} style={s.statBox}>
                <Text style={s.statEmoji}>{e}</Text>
                <Text style={s.statVal}>{v}</Text>
                <Text style={s.statLbl}>{l}</Text>
              </View>
            ))}
          </View>

          {/* Stars */}
          <Text style={s.starsEmoji}>⭐⭐⭐⭐☆</Text>

          {/* Science fact quote */}
          <View style={s.quoteBox}>
            <Ionicons name="heart" size={14} color="rgba(255,255,255,0.9)" />
            <Text style={s.quoteTxt}>
              Learning in mom's voice is 40% more effective — emotional voice connection boosts memory retention.
            </Text>
          </View>
        </LinearGradient>

        {/* Primary share button */}
        <TouchableOpacity
          style={s.btnPurple}
          onPress={() => setShared(true)}
        >
          <Ionicons name="share-social-outline" size={16} color="#fff" />
          <Text style={s.btnTxtW}>{shared ? '✓ Shared!' : ' Share learning moment'}</Text>
        </TouchableOpacity>

        {/* Social platforms */}
        <View style={s.socialRow}>
          <TouchableOpacity style={[s.socialBtn, { backgroundColor: '#25D366' }]}>
            <Text style={s.socialTxt}>💬 WhatsApp</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[s.socialBtn, { backgroundColor: '#E1306C' }]}>
            <Text style={s.socialTxt}>📸 Instagram</Text>
          </TouchableOpacity>
        </View>

        {/* Referral CTA */}
        <TouchableOpacity style={s.btnOutline} onPress={() => nav.navigate('Referral')}>
          <Ionicons name="gift-outline" size={16} color={Colors.purple} />
          <Text style={s.btnTxtP}> Invite 2 friends → get 1 week free</Text>
        </TouchableOpacity>

        {/* Skip */}
        <TouchableOpacity style={s.skipBtn} onPress={() => nav.navigate('MainTabs')}>
          <Text style={s.skipTxt}>Skip for now</Text>
        </TouchableOpacity>

        <View style={{ height: 28 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg },
  scroll: { flex: 1, paddingHorizontal: 18 },

  header: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 18,
  },
  closeBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.bgSecondary,
    alignItems: 'center', justifyContent: 'center',
  },
  title: { fontWeight: '900', fontSize: 15, color: Colors.textPrimary },

  // Gradient card
  shareCard: {
    borderRadius: 24, padding: 22, marginBottom: 18, gap: 12,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  appBadge: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.28)',
  },
  appBadgeTxt: { fontSize: 12, color: '#fff', fontWeight: '700' },
  scienceBadge: {
    backgroundColor: Colors.amber,
    borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4,
  },
  scienceTxt: { fontSize: 11, color: '#fff', fontWeight: '800' },

  cardTitle: { fontSize: 22, fontWeight: '900', color: '#fff', letterSpacing: -0.4 },
  cardSub: { fontSize: 12, color: 'rgba(255,255,255,0.78)', marginTop: -4 },

  // Frosted stat row
  statsRow: { flexDirection: 'row', gap: 8 },
  statBox: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 16, paddingVertical: 10, alignItems: 'center', gap: 3,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
  },
  statEmoji: { fontSize: 17 },
  statVal: { fontSize: 16, fontWeight: '900', color: '#fff', letterSpacing: -0.3 },
  statLbl: { fontSize: 10, color: 'rgba(255,255,255,0.72)', fontWeight: '700' },

  starsEmoji: { fontSize: 22, letterSpacing: 2 },

  quoteBox: {
    flexDirection: 'row', gap: 8, alignItems: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 16, padding: 13,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
  },
  quoteTxt: { flex: 1, fontSize: 12, color: '#fff', fontWeight: '600', lineHeight: 18 },

  // Buttons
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
  btnOutline: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 13, borderRadius: 16, marginBottom: 10,
    backgroundColor: Colors.purpleLight,
    borderWidth: 1.5, borderColor: `${Colors.purple}30`,
  },
  btnTxtW: { color: '#fff', fontSize: 13, fontWeight: '800' },
  btnTxtP: { color: Colors.purple, fontSize: 13, fontWeight: '800' },
  socialRow: { flexDirection: 'row', gap: 9, marginBottom: 10 },
  socialBtn: { flex: 1, borderRadius: 16, paddingVertical: 13, alignItems: 'center' },
  socialTxt: { color: '#fff', fontSize: 13, fontWeight: '800' },

  skipBtn: { alignItems: 'center', paddingVertical: 10 },
  skipTxt: { color: Colors.textTertiary, fontSize: 13, fontWeight: '700' },
});
