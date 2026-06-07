export type VoiceOwner = 'mom' | 'dad';
export type VoiceStatus = 'none' | 'ready';

interface VoiceProfile {
  sampleUri: string | null;
  status: VoiceStatus;
}

const profiles: Record<VoiceOwner, VoiceProfile> = {
  mom: { sampleUri: null, status: 'none' },
  dad: { sampleUri: null, status: 'none' },
};

export const setVoiceSample = (owner: VoiceOwner, uri: string) => {
  profiles[owner] = { sampleUri: uri, status: 'ready' };
};

export const getVoiceProfile = (owner: VoiceOwner): VoiceProfile => ({ ...profiles[owner] });
export const hasVoice = (owner: VoiceOwner): boolean => profiles[owner].status === 'ready';
export const getReadyVoices = (): VoiceOwner[] =>
  (Object.keys(profiles) as VoiceOwner[]).filter(o => profiles[o].status === 'ready');
export const getReadyCount = (): number => getReadyVoices().length;
