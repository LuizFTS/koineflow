import { Injectable } from '@angular/core';
import { JOHN_1_1_5_LESSON } from '../data/john-1-1-5.mock';
import { GuidedReadingLesson } from '../models/guided-reader.models';

@Injectable({ providedIn: 'root' })
export class GuidedReaderService {
  private readonly lessons: Record<string, GuidedReadingLesson> = {
    [JOHN_1_1_5_LESSON.id]: JOHN_1_1_5_LESSON,
  };

  getDefaultLessonId(): string {
    return JOHN_1_1_5_LESSON.id;
  }

  getLessonById(lessonId: string): GuidedReadingLesson | null {
    return this.lessons[lessonId] ?? null;
  }

  listLessons(): GuidedReadingLesson[] {
    return Object.values(this.lessons);
  }
}
