import { Injectable } from '@angular/core';
import { DEFAULT_REVIEW_SESSION } from '../data/review-session.mock';
import { ReviewResultEvent, ReviewSession } from '../models/review.models';

@Injectable({ providedIn: 'root' })
export class ReviewService {
  private readonly sessions: Record<string, ReviewSession> = {
    [DEFAULT_REVIEW_SESSION.id]: DEFAULT_REVIEW_SESSION,
  };

  private readonly pendingRatings: ReviewResultEvent[] = [];

  getDefaultSessionId(): string {
    return DEFAULT_REVIEW_SESSION.id;
  }

  getSessionById(sessionId: string): ReviewSession | null {
    return this.sessions[sessionId] ?? null;
  }

  recordRating(event: ReviewResultEvent): void {
    this.pendingRatings.push(event);
  }

  getPendingRatings(): readonly ReviewResultEvent[] {
    return this.pendingRatings;
  }
}
