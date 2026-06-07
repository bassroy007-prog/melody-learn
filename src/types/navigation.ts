export type RootStackParamList = {
  MainTabs: { screen?: keyof TabParamList } | undefined;
  Scan: undefined;
  Process: undefined;
  Feedback: undefined;
  Quiz: undefined;
  Parent: undefined;
  VoiceRec: { owner: 'mom' | 'dad' };
  Share: undefined;
  Paywall: undefined;
  Settings: undefined;
  Streak: undefined;
  Referral: undefined;
};

export type TabParamList = {
  Home: undefined;
  Learn: undefined;
  Practice: undefined;
  Profile: undefined;
};
