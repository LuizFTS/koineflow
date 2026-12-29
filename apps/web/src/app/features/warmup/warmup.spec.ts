import { TestBed } from '@angular/core/testing';
import { WarmupViewComponent } from './components/warmup-view/warmup-view.component';
import { DEFAULT_WARMUP_SESSION } from './data/warmup-session.mock';
import { WarmupAnswerEvent } from './models/warmup.models';

describe('WarmupViewComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WarmupViewComponent],
    }).compileComponents();
  });

  it('renders step 4 de 6 with scene image and hides hint by default', async () => {
    const fixture = TestBed.createComponent(WarmupViewComponent);
    fixture.componentRef.setInput('session', DEFAULT_WARMUP_SESSION);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('4 de 6');
    expect(el.textContent).toContain('+25 XP');
    expect(el.textContent).toContain('τί ἀνοίγει ὁ μαθητής;');
    expect(el.querySelector('img.warmup-scene-img')?.getAttribute('src')).toBe(
      '/images/warmup/scene-1.jpg',
    );
    expect(el.textContent).not.toContain('“O discípulo abre o livro na luz.”');

    el.querySelector<HTMLButtonElement>('.warmup-hint-btn')?.click();
    await fixture.whenStable();
    expect(el.textContent).toContain('“O discípulo abre o livro na luz.”');
  });

  it('toggles transliteration on sentence, question, and options', async () => {
    const fixture = TestBed.createComponent(WarmupViewComponent);
    fixture.componentRef.setInput('session', DEFAULT_WARMUP_SESSION);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.warmup-translit').length).toBe(0);

    const translitBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Transliteração'),
    );
    translitBtn?.click();
    await fixture.whenStable();

    expect(translitBtn?.getAttribute('aria-pressed')).toBe('true');
    expect(el.textContent).toContain('aníyi');
    expect(el.textContent).toContain('ti aníyi o mathitís?');
    expect(el.textContent).toContain('to vivlíon');
  });

  it('gives constructive feedback on wrong answer, awards XP once on correct, and advances', async () => {
    const fixture = TestBed.createComponent(WarmupViewComponent);
    fixture.componentRef.setInput('session', DEFAULT_WARMUP_SESSION);
    await fixture.whenStable();

    const events: WarmupAnswerEvent[] = [];
    fixture.componentInstance.answerSubmitted.subscribe((ev) => events.push(ev));

    const el = fixture.nativeElement as HTMLElement;
    const options = Array.from(el.querySelectorAll<HTMLButtonElement>('.warmup-option'));

    // Wrong option
    options[1]?.click();
    await fixture.whenStable();
    expect(el.querySelector('.warmup-feedback--wrong')).toBeTruthy();
    expect(el.textContent).toContain('Quase lá! Observe a cena novamente');
    expect(el.textContent).toContain('+25 XP');
    expect(events[0]?.isCorrect).toBe(false);
    expect(events[0]?.xpAwarded).toBe(0);

    // Correct option
    options[0]?.click();
    await fixture.whenStable();
    expect(el.querySelector('.warmup-feedback--correct')).toBeTruthy();
    expect(el.textContent).toContain('Ἀληθῶς! Resposta certa (+5 XP)');
    expect(el.textContent).toContain('+30 XP');
    expect(events[1]?.xpAwarded).toBe(5);

    // Re-clicking correct doesn't double-award XP
    options[0]?.click();
    await fixture.whenStable();
    expect(el.textContent).toContain('+30 XP');

    // Advance to step 5 de 6
    el.querySelector<HTMLButtonElement>('.warmup-feedback .kf-btn--success')?.click();
    await fixture.whenStable();
    expect(el.textContent).toContain('5 de 6');
  });
});
