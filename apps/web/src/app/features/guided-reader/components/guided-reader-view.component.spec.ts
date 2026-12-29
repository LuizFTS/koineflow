import { TestBed } from '@angular/core/testing';
import { JOHN_1_1_5_LESSON } from '../data/john-1-1-5.mock';
import { FamiliarityRatingEvent } from '../models/guided-reader.models';
import { GuidedReaderViewComponent } from './guided-reader-view/guided-reader-view.component';

describe('GuidedReaderViewComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GuidedReaderViewComponent],
    }).compileComponents();
  });

  it('renders all 5 verses in a single continuous paragraph with every word clickable', async () => {
    const fixture = TestBed.createComponent(GuidedReaderViewComponent);
    fixture.componentRef.setInput('lesson', JOHN_1_1_5_LESSON);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    const paragraphs = el.querySelectorAll('.reader-paragraph');
    const verses = el.querySelectorAll('.reader-verse');
    const totalTokens = JOHN_1_1_5_LESSON.paragraphs
      .flatMap((p) => p.verses)
      .flatMap((v) => v.tokens).length;

    expect(paragraphs.length).toBe(1);
    expect(verses.length).toBe(5);
    expect(el.querySelectorAll('.reader-token').length).toBe(totalTokens);
    expect(el.querySelector('h1')?.textContent).toContain('Leitor Guiado: João 1:1–5');
  });

  it('toggles transliteration and updates variants with pronunciation system', async () => {
    const fixture = TestBed.createComponent(GuidedReaderViewComponent);
    fixture.componentRef.setInput('lesson', JOHN_1_1_5_LESSON);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.reader-translit').length).toBe(0);

    const buttons = Array.from(el.querySelectorAll('button'));
    const translitBtn = buttons.find((b) => b.textContent?.includes('Transliteração'));
    const pronBtn = buttons.find((b) => b.textContent?.includes('Pronúncia'));

    translitBtn?.click();
    await fixture.whenStable();
    expect(translitBtn?.textContent).toContain('ON');
    expect(el.textContent).toContain('katélaven');

    pronBtn?.click();
    await fixture.whenStable();
    expect(pronBtn?.textContent).toContain('Erasmiana');
    expect(el.textContent).toContain('katélaben');
  });

  it('highlights unknown words in amber, shows context sentence, and rates familiarity 1–4', async () => {
    const fixture = TestBed.createComponent(GuidedReaderViewComponent);
    fixture.componentRef.setInput('lesson', JOHN_1_1_5_LESSON);
    await fixture.whenStable();

    const events: FamiliarityRatingEvent[] = [];
    fixture.componentInstance.familiarityRated.subscribe((ev) => events.push(ev));

    const el = fixture.nativeElement as HTMLElement;
    const unknownBtn = Array.from(
      el.querySelectorAll<HTMLButtonElement>('.reader-token--unknown'),
    ).find((b) => b.textContent?.trim() === 'κατέλαβεν');

    expect(unknownBtn).toBeTruthy();
    const initialCoverageText = el.querySelector('.reader-coverage')?.textContent ?? '';

    unknownBtn?.click();
    await fixture.whenStable();

    const dialog = el.querySelector('[role="dialog"]');
    expect(dialog).toBeTruthy();
    expect(dialog?.textContent).toContain('Nova palavra');
    expect(dialog?.textContent).toContain('Na frase · João 1:5');
    expect(dialog?.textContent).toContain('σκοτία');
    // Layer 2 starts collapsed
    expect(dialog?.textContent).not.toContain('“compreendeu / venceu / alcançou”');

    // Expand Layer 2 to verify word & sentence translation
    dialog?.querySelector<HTMLButtonElement>('.word-modal-layer-toggle')?.click();
    await fixture.whenStable();
    expect(dialog?.textContent).toContain('“compreendeu / venceu / alcançou”');
    expect(dialog?.textContent).toContain('A luz resplandece nas trevas');

    // Rate level 3 (Familiar)
    const level3Btn = dialog?.querySelector<HTMLButtonElement>('.word-modal-rating-btn--level-3');
    level3Btn?.click();
    await fixture.whenStable();

    expect(level3Btn?.getAttribute('aria-checked')).toBe('true');
    expect(dialog?.textContent).toContain('Registrado: 3 · Familiar');
    expect(events[events.length - 1]).toMatchObject({
      lexiconId: 'katelaben',
      level: 3,
      verseReference: 'João 1:5',
    });

    // No longer highlighted as unknown after rating >= 2
    expect(unknownBtn?.classList.contains('reader-token--unknown')).toBe(false);
    expect(el.querySelector('.reader-coverage')?.textContent).not.toBe(initialCoverageText);

    // Rating level 1 puts it back in amber as unknown
    const level1Btn = dialog?.querySelector<HTMLButtonElement>('.word-modal-rating-btn--level-1');
    level1Btn?.click();
    await fixture.whenStable();
    expect(unknownBtn?.classList.contains('reader-token--unknown')).toBe(true);
  });

  it('toggles grammar colors independently of unknown word highlight', async () => {
    const fixture = TestBed.createComponent(GuidedReaderViewComponent);
    fixture.componentRef.setInput('lesson', JOHN_1_1_5_LESSON);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    const grammarBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Cores Gramaticais'),
    );

    expect(grammarBtn?.getAttribute('aria-pressed')).toBe('true');
    grammarBtn?.click();
    await fixture.whenStable();
    expect(grammarBtn?.getAttribute('aria-pressed')).toBe('false');
    expect(grammarBtn?.textContent).toContain('OFF');
    // Unknown amber cue stays visible even with grammar colors off
    expect(el.querySelectorAll('.reader-token--unknown').length).toBeGreaterThan(0);
  });
});
