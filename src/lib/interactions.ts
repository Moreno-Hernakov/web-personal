import {
  ACCENT_LABELS,
  EMAIL,
  KEY_MEANINGS,
  UI_COPY,
  type AccentPreset,
} from '../data/portfolio';
import { copyText } from './clipboard';
import { showToast } from './toast';

const ACCENT_STORAGE_KEY = 'portfolio_accent';
const VALID_ACCENTS: ReadonlySet<AccentPreset> = new Set(['mint', 'amber', 'blue', 'lavender']);

export interface InteractionDeps {
  playSwitchClick: () => void;
  launchConfetti: () => void;
}

function isValidAccent(value: string | null | undefined): value is AccentPreset {
  return value !== null && value !== undefined && VALID_ACCENTS.has(value as AccentPreset);
}

function readStoredAccent(): AccentPreset {
  try {
    const stored = window.localStorage.getItem(ACCENT_STORAGE_KEY);
    if (isValidAccent(stored)) return stored;
  } catch {
    // localStorage tidak tersedia
  }
  return 'mint';
}

function writeStoredAccent(preset: AccentPreset): void {
  try {
    window.localStorage.setItem(ACCENT_STORAGE_KEY, preset);
  } catch {
    // localStorage tidak tersedia
  }
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return (
    tag === 'input' ||
    tag === 'textarea' ||
    tag === 'select' ||
    target.isContentEditable ||
    target.closest('[contenteditable="true"]') !== null
  );
}

export function initInteractions(deps: InteractionDeps): void {
  const { playSwitchClick, launchConfetti } = deps;
  const reducedMotionMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  /* =========================================================================
     1. ACCENT COLOR SWITCHER (persisted via localStorage)
     ========================================================================= */
  const accentDots = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-set-accent]'));

  const setAccent = (preset: AccentPreset, notify = true): void => {
    document.documentElement.setAttribute('data-accent', preset);
    accentDots.forEach((dot) => {
      const isMatch = dot.dataset.setAccent === preset;
      dot.classList.toggle('is-active', isMatch);
      dot.setAttribute('aria-pressed', String(isMatch));
    });
    writeStoredAccent(preset);
    if (notify) {
      showToast(`${UI_COPY.toast.themePrefix} ${ACCENT_LABELS[preset]}`);
    }
  };

  setAccent(readStoredAccent(), false);
  accentDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const preset = dot.dataset.setAccent;
      if (isValidAccent(preset)) {
        setAccent(preset, true);
      }
    });
  });

  /* =========================================================================
     2. MOBILE DRAWER & BACK TO TOP
     ========================================================================= */
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');

  const closeDrawer = (): void => {
    mobileDrawer?.classList.remove('is-open');
    mobileMenuBtn?.setAttribute('aria-expanded', 'false');
    if (mobileMenuBtn) {
      mobileMenuBtn.textContent = UI_COPY.nav.mobileMenuOpen;
    }
  };

  mobileMenuBtn?.addEventListener('click', () => {
    if (!mobileDrawer) return;
    const isOpen = mobileDrawer.classList.toggle('is-open');
    mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    mobileMenuBtn.textContent = isOpen ? UI_COPY.nav.mobileMenuClose : UI_COPY.nav.mobileMenuOpen;
  });

  mobileDrawer?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeDrawer);
  });

  document.getElementById('backToTopBtn')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reducedMotionMQ.matches ? 'auto' : 'smooth' });
  });

  /* =========================================================================
     3. MORPHING COPY EMAIL BUTTONS
     ========================================================================= */
  document.querySelectorAll<HTMLButtonElement>('[data-copy-email]').forEach((btn) => {
    let timer: number | null = null;
    btn.addEventListener('click', () => {
      const targetEmail = btn.dataset.copyEmail || EMAIL;
      void copyText(targetEmail).then(() => {
        playSwitchClick();
        btn.classList.add('is-copied');
        if (timer !== null) {
          window.clearTimeout(timer);
        }
        timer = window.setTimeout(() => {
          btn.classList.remove('is-copied');
          timer = null;
        }, 2100);
      });
    });
  });

  /* =========================================================================
     4. INTERACTIVE 3D R-E-N-O KEYCAPS & { } CODE POPOVER
     ========================================================================= */
  const hitKeys = new Set<string>();
  const meaningBadge = document.getElementById('meaningBadge');
  const codePopover = document.getElementById('codePopover');
  const closePopover = document.getElementById('closePopover');
  const braceKey = document.querySelector<HTMLElement>('.iso-key[data-key="BRACE"]');
  let meaningTimer: number | null = null;

  const setPopoverOpen = (open: boolean): void => {
    codePopover?.classList.toggle('is-open', open);
    braceKey?.setAttribute('aria-expanded', String(open));
  };

  const activateKey = (rawKey: string): void => {
    if (rawKey === 'BRACE') {
      playSwitchClick();
      braceKey?.classList.add('is-pressed');
      window.setTimeout(() => braceKey?.classList.remove('is-pressed'), 140);
      const nextOpen = !codePopover?.classList.contains('is-open');
      setPopoverOpen(nextOpen);
      return;
    }

    if (rawKey !== 'R' && rawKey !== 'E' && rawKey !== 'N' && rawKey !== 'O') return;
    const meaning = KEY_MEANINGS[rawKey];
    playSwitchClick();

    const svgKey = document.querySelector<HTMLElement>(`.iso-key[data-key="${rawKey}"]`);
    svgKey?.classList.add('is-pressed');
    window.setTimeout(() => svgKey?.classList.remove('is-pressed'), 140);

    hitKeys.add(rawKey);

    if (meaningBadge) {
      meaningBadge.textContent = meaning;
      meaningBadge.classList.add('is-show');
      if (meaningTimer !== null) {
        window.clearTimeout(meaningTimer);
      }
      meaningTimer = window.setTimeout(() => {
        meaningBadge.classList.remove('is-show');
        meaningTimer = null;
      }, 1900);
    }

    if (hitKeys.size === 4) {
      launchConfetti();
      showToast(UI_COPY.toast.renoUnlock);
      window.setTimeout(() => {
        hitKeys.clear();
      }, 1800);
    }
  };

  document.querySelectorAll<HTMLElement>('.iso-key[data-key]').forEach((el) => {
    const key = el.dataset.key;
    if (!key) return;
    el.addEventListener('click', () => activateKey(key));
    el.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activateKey(key);
      }
    });
  });

  closePopover?.addEventListener('click', () => setPopoverOpen(false));

  /* =========================================================================
     5. UNIFIED KEYDOWN ROUTER
     ========================================================================= */
  document.addEventListener('keydown', (e: KeyboardEvent) => {
    const isTyping = isTypingTarget(e.target);

    // Escape closes the code popover and mobile drawer
    if (e.key === 'Escape') {
      if (codePopover?.classList.contains('is-open')) setPopoverOpen(false);
      closeDrawer();
      return;
    }

    // R / E / N / O keycaps when not typing and without modifiers
    if (!isTyping && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const upper = e.key.toUpperCase();
      if (upper === 'R' || upper === 'E' || upper === 'N' || upper === 'O') {
        activateKey(upper);
      }
    }
  });

}
