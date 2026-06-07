import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { Colors } from '../constants/Colors';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function ScanScreen() {
  const nav = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<'single' | 'multi'>('single');
  const glowAnim = useRef(new Animated.Value(0)).current;
  const scanAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 1100, useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0, duration: 1100, useNativeDriver: true }),
      ])
    ).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(scanAnim, { toValue: 1, duration: 2200, useNativeDriver: true }),
        Animated.timing(scanAnim, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const scanY = scanAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 200] });
  const shutterScale = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.05] });

  return (
    <View style={[s.container, { paddingTop: insets.top }]}>
      {/* Top bar */}
      <View style={s.topBar}>
        <TouchableOpacity style={s.iconBtn} onPress={() => nav.goBack()}>
          <Ionicons name="arrow-back" size={18} color="#fff" />
        </TouchableOpacity>
        <Text style={s.title}>Scan page</Text>
        <TouchableOpacity style={s.iconBtn}>
          <Ionicons name="flash-outline" size={17} color="rgba(255,255,255,0.7)" />
        </TouchableOpacity>
      </View>

      {/* Mode toggle */}
      <View style={s.modeRow}>
        {(['single', 'multi'] as const).map(m => (
          <TouchableOpacity
            key={m}
            style={[s.modeBtn, mode === m && s.modeBtnActive]}
            onPress={() => setMode(m)}
          >
            <Text style={[s.modeTxt, mode === m && s.modeTxtActive]}>
              {m === 'single' ? 'Single page' : 'Multi-page'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Viewfinder */}
      <View style={s.viewfinderArea}>
        <View style={s.frameOuter}>
          {/* Simulated page texture */}
          <View style={s.pageLines}>
            {[0, 1, 2, 3, 4, 5, 6, 7].map(i => (
              <View key={i} style={[s.pageLine, { width: `${65 + (i * 4 % 28)}%` as any, marginBottom: 8 + (i % 3) * 4 }]} />
            ))}
          </View>
          {/* Scan beam */}
          <Animated.View style={[s.scanBeam, { transform: [{ translateY: scanY }] }]} />
          {/* Hint */}
          <View style={s.hint}>
            <Text style={s.hintTxt}>Point at textbook page</Text>
          </View>
          {/* Corner markers */}
          <View style={[s.corner, s.cornerTL]} />
          <View style={[s.corner, s.cornerTR]} />
          <View style={[s.corner, s.cornerBL]} />
          <View style={[s.corner, s.cornerBR]} />
        </View>
      </View>

      {/* AI info */}
      <View style={s.aiRow}>
        <View style={s.aiBadge}>
          <Ionicons name="information-circle-outline" size={13} color="rgba(255,255,255,0.7)" />
          <Text style={s.aiTxt}>AI reads text automatically</Text>
        </View>
      </View>

      {/* Bottom controls */}
      <View style={[s.controls, { paddingBottom: insets.bottom + 16 }]}>
        <View style={s.ctrlRow}>
          <TouchableOpacity style={s.sideBtn} onPress={() => nav.navigate('Process')}>
            <Ionicons name="image-outline" size={22} color="#fff" />
            <Text style={s.sideBtnTxt}>Gallery</Text>
          </TouchableOpacity>

          <Animated.View style={{ transform: [{ scale: shutterScale }] }}>
            <TouchableOpacity style={s.shutterOuter} onPress={() => nav.navigate('Process')}>
              <View style={s.shutterInner}>
                <Ionicons name="camera" size={26} color={Colors.black} />
              </View>
            </TouchableOpacity>
          </Animated.View>

          <TouchableOpacity style={s.demoBtn} onPress={() => nav.navigate('Process')}>
            <Ionicons name="sparkles" size={22} color={Colors.purple} />
            <Text style={s.demoBtnTxt}>Demo</Text>
          </TouchableOpacity>
        </View>

        {/* Recent scans */}
        <View style={s.recentRow}>
          {['📚', '🌊', '🔢'].map((e, i) => (
            <TouchableOpacity key={i} style={s.recentItem} onPress={() => nav.navigate('Process')}>
              <Text style={{ fontSize: 20 }}>{e}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={s.recentLbl}>Recent scans</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#070612' },
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8, gap: 10 },
  iconBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, textAlign: 'center', fontSize: 15, fontWeight: '800', color: '#fff' },
  modeRow: { flexDirection: 'row', justifyContent: 'center', gap: 8, paddingBottom: 12 },
  modeBtn: { paddingHorizontal: 16, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)' },
  modeBtnActive: { backgroundColor: 'rgba(255,255,255,0.15)', borderColor: 'transparent' },
  modeTxt: { fontSize: 12, fontWeight: '800', color: 'rgba(255,255,255,0.6)' },
  modeTxtActive: { color: '#fff' },
  viewfinderArea: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  frameOuter: { width: '100%', aspectRatio: 3 / 4, backgroundColor: '#0f0d1e', borderRadius: 18, overflow: 'hidden', position: 'relative', alignItems: 'center', justifyContent: 'flex-end' },
  pageLines: { position: 'absolute', top: 18, left: 18, right: 18 },
  pageLine: { height: 3, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 2 },
  scanBeam: { position: 'absolute', left: 8, right: 8, height: 2, backgroundColor: Colors.purple, top: 0 },
  hint: { backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 20, paddingHorizontal: 13, paddingVertical: 5, marginBottom: 12 },
  hintTxt: { fontSize: 11, fontWeight: '700', color: 'rgba(255,255,255,0.8)' },
  corner: { position: 'absolute', width: 26, height: 26, borderColor: Colors.purple, borderWidth: 3 },
  cornerTL: { top: -2, left: -2, borderRightWidth: 0, borderBottomWidth: 0, borderTopLeftRadius: 4 },
  cornerTR: { top: -2, right: -2, borderLeftWidth: 0, borderBottomWidth: 0, borderTopRightRadius: 4 },
  cornerBL: { bottom: -2, left: -2, borderRightWidth: 0, borderTopWidth: 0, borderBottomLeftRadius: 4 },
  cornerBR: { bottom: -2, right: -2, borderLeftWidth: 0, borderTopWidth: 0, borderBottomRightRadius: 4 },
  aiRow: { alignItems: 'center', paddingVertical: 10 },
  aiBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(124,111,224,0.2)', borderRadius: 20, paddingHorizontal: 13, paddingVertical: 5, borderWidth: 0.5, borderColor: 'rgba(124,111,224,0.3)' },
  aiTxt: { fontSize: 11, fontWeight: '700', color: 'rgba(255,255,255,0.7)' },
  controls: { paddingHorizontal: 24 },
  ctrlRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  sideBtn: { alignItems: 'center', gap: 5, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 16, paddingHorizontal: 18, paddingVertical: 11 },
  sideBtnTxt: { fontSize: 11, fontWeight: '700', color: 'rgba(255,255,255,0.75)' },
  shutterOuter: { width: 76, height: 76, borderRadius: 38, borderWidth: 3, borderColor: 'rgba(255,255,255,0.35)', alignItems: 'center', justifyContent: 'center' },
  shutterInner: { width: 58, height: 58, borderRadius: 29, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  demoBtn: { alignItems: 'center', gap: 5, backgroundColor: 'rgba(124,111,224,0.25)', borderRadius: 16, paddingHorizontal: 18, paddingVertical: 11, borderWidth: 1, borderColor: 'rgba(124,111,224,0.4)' },
  demoBtnTxt: { fontSize: 11, fontWeight: '700', color: 'rgba(200,195,240,0.9)' },
  recentRow: { flexDirection: 'row', gap: 8, justifyContent: 'center', marginBottom: 7 },
  recentItem: { width: 48, height: 48, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  recentLbl: { textAlign: 'center', fontSize: 10, fontWeight: '700', color: 'rgba(255,255,255,0.3)' },
});
