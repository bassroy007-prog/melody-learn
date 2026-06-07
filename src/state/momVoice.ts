// In-memory store for Mom's recorded sentence URIs.
// key = sentence index (0–4), value = local file URI from expo-av.
// In production this would persist to AsyncStorage.

const uris: Record<number, string> = {};

export const setMomVoice = (si: number, uri: string) => { uris[si] = uri; };
export const getMomVoice = (si: number): string | undefined => uris[si];
export const hasMomVoice = (si: number): boolean => !!uris[si];
export const getMomVoiceCount = (): number => Object.keys(uris).length;
export const getMomVoiceTotal = (): number => 5; // matches SENTS.length
