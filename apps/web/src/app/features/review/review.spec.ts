import { TestBed } from '@angular/core/testing';
import { ContextReviewViewComponent } from './components/context-review-view/context-review-view.component';
import { DEFAULT_REVIEW_SESSION } from './data/review-session.mock';
import { ReviewResultEvent } from './models/review.models';

describe('ContextReviewViewComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContextReviewViewComponent],
    }).compileComponents();
  });

  it('shows active recall prompt first, toggles transliteration, and reveals answer', async () => {
    const fixture = TestBed.createComponent(ContextReviewViewComponent);
    fixture.componentRef.setInput('session', DEFAULT_REVIEW_SESSION);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('João 1:3 — Lido hoje');
    expect(el.textContent).toContain('ἐγένετο');
    expect(el.textContent).not.toContain('“Todas as coisas foram feitas por meio dele”');

    const translitBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Transliteração'),
    );
    translitBtn?.click();
    await fixture.whenStable();
    expect(el.textContent).toContain('eyéneto');

    el.querySelector<HTMLButtonElement>('.review-reveal-btn')?.click();
    await fixture.whenStable();
    expect(el.textContent).toContain('“Todas as coisas foram feitas por meio dele”');
    expect(el.querySelectorAll('.review-rating-btn').length).toBe(4);
  });

  it('requeues level 1 cards and advances with XP on levels 2–4 until complete', async () => {
    const singleCardSession = {
      ...DEFAULT_REVIEW_SESSION,
      cards: [DEFAULT_REVIEW_SESSION.cards[0]],
    };
    const fixture = TestBed.createComponent(ContextReviewViewComponent);
    fixture.componentRef.setInput('session', singleCardSession);
    await fixture.whenStable();

    const events: ReviewResultEvent[] = [];
    fixture.componentInstance.cardRated.subscribe((ev) => events.push(ev));

    const el = fixture.nativeElement as HTMLElement;

    // Reveal and rate 1 (Rever logo) -> stays in queue, 0 XP
    el.querySelector<HTMLButtonElement>('.review-reveal-btn')?.click();
    await fixture.whenStable();
    el.querySelector<HTMLButtonElement>('.review-rating-btn--level-1')?.click();
    await fixture.whenStable();
    expect(events[0]).toMatchObject({ lexiconId: 'egeneto', rating: 1, xpAwarded: 0 });
    expect(el.textContent).toContain('Vamos rever esta frase ainda nesta sessão.');
    expect(el.textContent).toContain('+15 XP');

    // Reveal and rate 3 (Lembrei bem) -> awards XP and completes session
    el.querySelector<HTMLButtonElement>('.review-reveal-btn')?.click();
    await fixture.whenStable();
    el.querySelector<HTMLButtonElement>('.review-rating-btn--level-3')?.click();
    await fixture.whenStable();
    expect(events[1]).toMatchObject({ lexiconId: 'egeneto', rating: 3, xpAwarded: 5 });
    expect(el.textContent).toContain('Fixação concluída!');
    expect(el.textContent).toContain('+20 XP');
  });
});
