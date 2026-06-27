import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { Colors } from '../constants/Colors';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const FEATURES = [
  { emoji: '👩', title: "Mom's Voice",          sub: "Record a 20s sample · AI clones her voice for every lesson",  bg: Colors.pinkLight },
  { emoji: '👨', title: "Dad's Voice",           sub: "Record a 20s sample · AI clones his voice too",              bg: Colors.blueLight },
  { emoji: '🧑‍🏫', title: 'Teacher Voice',        sub: "Professional, calm teaching style · ElevenLabs AI",         bg: Colors.purpleLight },
  { emoji: '📷', title: 'Unlimited page scans',  sub: 'No limits on textbook pages',                                bg: Colors.purpleLight },
  { emoji: '🎵', title: 'All 5 learning modes',  sub: 'Melody · Reading · Normal · Mom · Dad',                     bg: Colors.purpleLight },
  { emoji: '📊', title: 'Parent dashboard',      sub: 'Accuracy charts, voice usage, daily reports',                bg: Colors.tealLight },
  { emoji: '🤖', title: 'AI performance eval',   sub: 'Record yourself · get accuracy & fluency scores',            bg: Colors.tealLight },
  { emoji: '🎁', title: 'Invite 2 = 1 week free', sub: 'Share with other parents, both benefit',                   bg: Colors.amberLight },
];

export default function PaywallScreen() {
  const nav = useNavigation<Nav>();
  const [upgrading, setUpgrading] = useState(false);
  const [done, setDone] = useState(false);
  const [restored, setRestored] = useState(false);

  const doUpgrade = () => {
    setUpgrading(true);
    setTimeout(() => { setUpgrading(false); setDone(true); }, 1800);
  };

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}>
        {/* Close */}
        <View style={s.closeRow}>
          <TouchableOpacity onPress={() => nav.goBack()} style={s.closeBtn}>
            <Ionicons name="close" size={18} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Gradient Hero */}
        <LinearGradient
          colors={['#F59E0B', '#F97316', '#EF4444']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={s.hero}
        >
          <Text style={s.heroEmoji}>⭐</Text>
          <Text style={s.heroTitle}>Unlock Premium</Text>
          <Text style={s.heroSub}>Your child learns in your voice ❤️{'\n'}Track every lesson, every day.</Text>
          <View style={s.priceBadge}>
            <Text style={s.priceAmt}>₹99</Text>
            <Text style={s.pricePer}>/month</Text>
          </View>
          <Text style={s.priceFine}>7-day free trial  ·  Cancel anytime</Text>
        </LinearGradient>

        {/* Features */}
        {FEATURES.map((f, i) => (
          <View key={i} style={s.featureRow}>
            <View style={[s.featureIcon, { backgroundColor: f.bg }]}>
              <Text style={{ fontSize: 19 }}>{f.emoji}</Text>
            </View>
            <View style={s.featureInfo}>
              <Text style={s.featureTitle}>{f.title}</Text>
              <Text style={s.featureSub}>{f.sub}</Text>
            </View>
            <Ionicons name="checkmark-circle" size={20} color={Colors.teal} />
          </View>
        ))}

        {/* Testimonial */}
        <View style={s.testimonial}>
          <Text style={s.testimonialStars}>⭐⭐⭐⭐⭐</Text>
          <Text style={s.testimonialTxt}>
            "My son sings his science lessons on the way to school. Best ₹99 I've spent!"
          </Text>
          <Text style={s.testimonialBy}>— Priya M., parent of Class 4 student</Text>
        </View>

        {/* CTA */}
        <TouchableOpacity style={[s.ctaBtn, done && { backgroundColor: Colors.teal }]} onPress={doUpgrade} disabled={done}>
          <Ionicons name="star" size={16} color="#fff" />
          <Text style={s.ctaTxt}>
            {done ? '✓ Premium activated! Welcome!' : upgrading ? 'Processing…' : 'Start free trial → ₹99/month'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={[s.btn, s.btnOutline]} onPress={() => nav.navigate('Referral')}>
          <Ionicons name="gift-outline" size={16} color={Colors.textPrimary} />
          <Text style={s.btnTxtD}> Invite 2 friends instead (free week)</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[s.btn, s.btnOutline]} onPress={() => setRestored(true)}>
          <Ionicons name="refresh-outline" size={16} color={Colors.textPrimary} />
          <Text style={s.btnTxtD}>{restored ? '✓ Purchase restored' : ' Restore purchase'}</Text>
        </TouchableOpacity>

        <Text style={s.legal}>
          Secure payment via Google Play / App Store{'\n'}Auto-renews at ₹99/month · Cancel in app anytime
        </Text>

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg },
  scroll: { flex: 1, paddingHorizontal: 18 },
  closeRow: { alignItems: 'flex-end', paddingTop: 8, marginBottom: 2 },
  closeBtn: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: Colors.bgSecondary,
    borderWidth: 1, borderColor: Colors.borderTertiary,
    alignItems: 'center', justifyContent: 'center',
  },

  // Gradient hero
  hero: {
    alignItems: 'center',
    borderRadius: 28,
    paddingTop: 28, paddingBottom: 24, paddingHorizontal: 20,
    gap: 8,
    marginBottom: 22,
  },
  heroEmoji: { fontSize: 60, marginBottom: 2 },
  heroTitle: { fontSize: 26, fontWeight: '900', color: '#fff', letterSpacing: -0.5 },
  heroSub: { fontSize: 13, color: 'rgba(255,255,255,0.85)', textAlign: 'center', lineHeight: 22, fontWeight: '600' },
  priceBadge: {
    flexDirection: 'row', alignItems: 'baseline', gap: 4,
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: 24, paddingHorizontal: 24, paddingVertical: 10,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)',
    marginTop: 4,
  },
  priceAmt: { fontSize: 30, fontWeight: '900', color: '#fff' },
  pricePer: { fontSize: 14, fontWeight: '700', color: 'rgba(255,255,255,0.85)' },
  priceFine: { fontSize: 11, color: 'rgba(255,255,255,0.7)', fontWeight: '700' },

  // Features
  featureRow: {
    flexDirection: 'row', alignItems: 'center', gap: 13,
    padding: 13, borderRadius: 15, marginBottom: 8,
    backgroundColor: Colors.white,
    borderWidth: 1, borderColor: Colors.borderTertiary,
    shadowColor: Colors.textPrimary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  featureIcon: {
    width: 42, height: 42, borderRadius: 13,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  featureInfo: { flex: 1 },
  featureTitle: { fontWeight: '800', fontSize: 13, color: Colors.textPrimary },
  featureSub: { fontSize: 11, color: Colors.textSecondary, marginTop: 2, lineHeight: 16 },

  // Testimonial
  testimonial: {
    backgroundColor: Colors.purpleLight,
    borderRadius: 18, padding: 18,
    marginVertical: 14,
    borderWidth: 1, borderColor: `${Colors.purple}25`,
  },
  testimonialStars: { fontSize: 16, marginBottom: 8, letterSpacing: 2 },
  testimonialTxt: {
    fontSize: 13, fontWeight: '600',
    color: Colors.purpleDark, lineHeight: 21, fontStyle: 'italic',
  },
  testimonialBy: { fontSize: 11, color: Colors.purpleDark, marginTop: 8, fontWeight: '700', opacity: 0.7 },

  // CTA
  ctaBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, backgroundColor: Colors.amber,
    borderRadius: 16, paddingVertical: 16, marginBottom: 10,
    shadowColor: Colors.amber,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  ctaTxt: { color: '#fff', fontSize: 15, fontWeight: '900' },

  btn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 7, paddingVertical: 13, borderRadius: 16, marginBottom: 9,
  },
  btnOutline: {
    borderWidth: 1.5, borderColor: Colors.borderTertiary,
    backgroundColor: Colors.bgSecondary,
  },
  btnTxtD: { color: Colors.textPrimary, fontSize: 13, fontWeight: '800' },
  legal: { textAlign: 'center', fontSize: 11, color: Colors.textTertiary, lineHeight: 18, fontWeight: '600' },
});
