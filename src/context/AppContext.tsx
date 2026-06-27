import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import * as storage from '../services/storage';
import { setVoiceSample } from '../state/voiceProfiles';
import type { VoiceOwner } from '../state/voiceProfiles';

const DEFAULT_TOGGLES: Record<string, boolean> = {
  sfx: true, melody: true, auto: true, daily: true, streak: true, parent: true, quiz: false,
};

interface AppCtxType {
  apiKey: string;
  readSpd: number;
  normSpd: number;
  toggles: Record<string, boolean>;
  saveApiKey: (key: string) => void;
  updateReadSpd: (v: number) => void;
  updateNormSpd: (v: number) => void;
  updateToggle: (key: string, val: boolean) => void;
  streakCount: number;
  touchStreak: () => void;
  momReady: boolean;
  dadReady: boolean;
  markVoiceReady: (owner: VoiceOwner, uri: string) => void;
  ready: boolean;
}

const AppCtx = createContext<AppCtxType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [apiKey, setApiKey] = useState('');
  const [readSpd, setReadSpdState] = useState(2);
  const [normSpd, setNormSpdState] = useState(2);
  const [toggles, setToggles] = useState<Record<string, boolean>>(DEFAULT_TOGGLES);
  const [streakCount, setStreakCount] = useState(0);
  const [momReady, setMomReady] = useState(false);
  const [dadReady, setDadReady] = useState(false);
  const [ready, setReady] = useState(false);

  // Refs always hold current values — prevents stale closures in callbacks
  const apiKeyRef = useRef('');
  const readSpdRef = useRef(2);
  const normSpdRef = useRef(2);
  const togglesRef = useRef<Record<string, boolean>>(DEFAULT_TOGGLES);
  const streakCountRef = useRef(0);
  const lastDateRef = useRef<string | null>(null);
  const momUriRef = useRef<string | null>(null);
  const dadUriRef = useRef<string | null>(null);
  const momReadyRef = useRef(false);
  const dadReadyRef = useRef(false);

  useEffect(() => {
    Promise.all([
      storage.loadSettings(),
      storage.loadStreak(),
      storage.loadVoiceProfiles(),
    ]).then(([s, streak, voices]) => {
      if (s) {
        apiKeyRef.current = s.apiKey ?? '';
        readSpdRef.current = s.readSpd ?? 2;
        normSpdRef.current = s.normSpd ?? 2;
        togglesRef.current = { ...DEFAULT_TOGGLES, ...(s.toggles ?? {}) };
        setApiKey(apiKeyRef.current);
        setReadSpdState(readSpdRef.current);
        setNormSpdState(normSpdRef.current);
        setToggles(togglesRef.current);
      }
      if (streak) {
        streakCountRef.current = streak.count;
        lastDateRef.current = streak.lastDate;
        setStreakCount(streak.count);
      }
      if (voices) {
        if (voices.mom.ready && voices.mom.uri) {
          momUriRef.current = voices.mom.uri;
          momReadyRef.current = true;
          setMomReady(true);
          setVoiceSample('mom', voices.mom.uri);
        }
        if (voices.dad.ready && voices.dad.uri) {
          dadUriRef.current = voices.dad.uri;
          dadReadyRef.current = true;
          setDadReady(true);
          setVoiceSample('dad', voices.dad.uri);
        }
      }
    }).catch(() => {}).finally(() => setReady(true));
  }, []);

  const persistSettings = useCallback(() => {
    storage.saveSettings({
      apiKey: apiKeyRef.current,
      readSpd: readSpdRef.current,
      normSpd: normSpdRef.current,
      toggles: togglesRef.current,
    });
  }, []);

  const saveApiKey = useCallback((key: string) => {
    apiKeyRef.current = key;
    setApiKey(key);
    persistSettings();
  }, [persistSettings]);

  const updateReadSpd = useCallback((v: number) => {
    readSpdRef.current = v;
    setReadSpdState(v);
    persistSettings();
  }, [persistSettings]);

  const updateNormSpd = useCallback((v: number) => {
    normSpdRef.current = v;
    setNormSpdState(v);
    persistSettings();
  }, [persistSettings]);

  const updateToggle = useCallback((key: string, val: boolean) => {
    const next = { ...togglesRef.current, [key]: val };
    togglesRef.current = next;
    setToggles(next);
    persistSettings();
  }, [persistSettings]);

  const touchStreak = useCallback(() => {
    const today = new Date().toISOString().split('T')[0];
    if (lastDateRef.current === today) return;

    const yesterday = new Date(Date.now() - 86_400_000).toISOString().split('T')[0];
    const newCount = lastDateRef.current === yesterday
      ? streakCountRef.current + 1
      : 1;

    streakCountRef.current = newCount;
    lastDateRef.current = today;
    setStreakCount(newCount);
    storage.saveStreak({ count: newCount, lastDate: today });
  }, []);

  const markVoiceReady = useCallback((owner: VoiceOwner, uri: string) => {
    setVoiceSample(owner, uri);
    if (owner === 'mom') {
      momUriRef.current = uri;
      momReadyRef.current = true;
      setMomReady(true);
    } else {
      dadUriRef.current = uri;
      dadReadyRef.current = true;
      setDadReady(true);
    }
    storage.saveVoiceProfiles({
      mom: { uri: momUriRef.current, ready: momReadyRef.current },
      dad: { uri: dadUriRef.current, ready: dadReadyRef.current },
    });
  }, []);

  return (
    <AppCtx.Provider value={{
      apiKey, readSpd, normSpd, toggles,
      saveApiKey, updateReadSpd, updateNormSpd, updateToggle,
      streakCount, touchStreak,
      momReady, dadReady, markVoiceReady,
      ready,
    }}>
      {children}
    </AppCtx.Provider>
  );
}

export function useApp(): AppCtxType {
  const ctx = useContext(AppCtx);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
