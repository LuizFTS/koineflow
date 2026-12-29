import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HubPageComponent } from './pages/hub-page/hub-page.component';

describe('HubPageComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HubPageComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('renders logo, daily steps, NT reach gauge, and updates preview popover on word click', async () => {
    const fixture = TestBed.createComponent(HubPageComponent);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('img.hub-logo')?.getAttribute('src')).toBe('/logo-horizontal.svg');
    expect(el.textContent).toContain('Roteiro de Hoje (15 min)');
    expect(el.textContent).toContain('78%');
    expect(el.textContent).toContain('310 de 1000 palavras essenciais');
    expect(el.querySelector('.hub-preview-popover')?.textContent).toContain('ἡ ἀρχή');

    const logosBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('.hub-preview-word')).find(
      (b) => b.textContent?.trim() === 'λόγος',
    );
    logosBtn?.click();
    await fixture.whenStable();

    expect(el.querySelector('.hub-preview-popover')?.textContent).toContain('ὁ λόγος');
  });

  it('toggles pronunciation mode in the sidebar', async () => {
    const fixture = TestBed.createComponent(HubPageComponent);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    const radios = Array.from(el.querySelectorAll<HTMLButtonElement>('.hub-pron-btn'));
    expect(radios[0]?.getAttribute('aria-checked')).toBe('true');

    radios[1]?.click();
    await fixture.whenStable();
    expect(radios[1]?.getAttribute('aria-checked')).toBe('true');
  });
});
