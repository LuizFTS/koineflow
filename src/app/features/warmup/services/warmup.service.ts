import { Injectable } from '@angular/core';
import { DEFAULT_WARMUP_SESSION } from '../data/warmup-session.mock';
import { WarmupSession } from '../models/warmup.models';

@Injectable({ providedIn: 'root' })
export class WarmupService {
  private readonly sessions: Record<string, WarmupSession> = {
    [DEFAULT_WARMUP_SESSION.id]: DEFAULT_WARMUP_SESSION,
  };

  getDefaultSessionId(): string {
    return DEFAULT_WARMUP_SESSION.id;
  }

  getSessionById(sessionId: string): WarmupSession | null {
    return this.sessions[sessionId] ?? null;
  }
}
