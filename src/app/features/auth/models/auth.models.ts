import { PronunciationSystem } from '../../guided-reader/models/guided-reader.models';

export interface SignInPayload {
  email: string;
  password: string;
}

export interface SignUpPayload {
  fullName: string;
  email: string;
  password: string;
  preferredPronunciation: PronunciationSystem;
}

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  preferredPronunciation: PronunciationSystem;
}
