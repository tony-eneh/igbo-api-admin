import { Document } from 'mongoose';

export interface PaywallData {
  totalExampleSuggestions: number;
  totalExamples: number;
  totalAudioPronunciations: number;
  totalBytes: number;
  firebaseId: string;
  projectId: string;
}

export interface Paywall extends Document, PaywallData {}
