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
          <TouchableOpacity onPress={() => nav.goBack()}>
            <Text style={s.closeTxt}>✕ Close</Text>
          </TouchableOpacity>
        </View>

        {/* Hero */}
        <View style={s.hero}>
          <Text style={s.heroEmoji}>⭐</Text>
          <Text style={s.heroTitle}>Unlock Premium</Text>
          <Text style={s.heroSub}>Your child learns in your voice ❤️{'\n'}Track every lesson, every day.</Text>
        </View>

        {/* Price */}
        <View style={s.priceRow}>
          <View style={s.priceBadge}>
            <Text style={s.priceAmt}>₹99</Text>
            <Text style={s.pricePer}>/month</Text>
          </View>
          <Text style={s.priceFine}>7-day free trial  ·  Cancel anytime</Text>
        </View>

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
  closeRow: { alignItems: 'flex-end', marginBottom: 4 },
  closeTxt: { fontSize: 13, fontWeight: '800', color: Colors.textSecondary, padding: 4 },
  hero: { alignItems: 'center', marginBottom: 18, gap: 6 },
  heroEmoji: { fontSize: 60, marginBottom: 4 },
  heroTitle: { fontSize: 23, fontWeight: '900', color: Colors.textPrimary },
  heroSub: { fontSize: 13, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22 },
  priceRow: { alignItems: 'center', marginBottom: 18, gap: 6 },
  priceBadge: { flexDirection: 'row', alignItems: 'baseline', gap: 6, backgroundColor: Colors.amberLight, borderRadius: 22, paddingHorizontal: 22, paddingVertical: 10, borderWidth: 0.5, borderColor: 'rgba(186,117,23,0.2)' },
  priceAmt: { fontSize: 28, fontWeight: '900', color: Colors.amberDark },
  pricePer: { fontSize: 13, fontWeight: '700', color: Colors.amberDark },
  priceFine: { fontSize: 11, color: Colors.textTertiary, fontWeight: '700' },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 13, marginBottom: 7, backgroundColor: Colors.bg, borderWidth: 0.5, borderColor: Colors.borderTertiary },
  featureIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  featureInfo: { flex: 1 },
  featureTitle: { fontWeight: '800', fontSize: 13, color: Colors.textPrimary },
  featureSub: { fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
  testimonial: { backgroundColor: Colors.bgSecondary, borderRadius: 14, padding: 16, marginVertical: 14, borderWidth: 0.5, borderColor: Colors.borderTertiary },
  testimonialStars: { fontSize: 14, marginBottom: 6 },
  testimonialTxt: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary, lineHeight: 20, fontStyle: 'italic' },
  testimonialBy: { fontSize: 11, color: Colors.textSecondary, marginTop: 6, fontWeight: '700' },
  ctaBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: Colors.amber, borderRadius: 14, padding: 15, marginBottom: 10 },
  ctaTxt: { color: '#fff', fontSize: 15, fontWeight: '800' },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 13, borderRadius: 14, marginBottom: 9 },
  btnOutline: { borderWidth: 0.5, borderColor: Colors.borderSecondary },
  btnTxtD: { color: Colors.textPrimary, fontSize: 13, fontWeight: '800' },
  legal: { textAlign: 'center', fontSize: 11, color: Colors.textTertiary, lineHeight: 18, fontWeight: '600' },
});
