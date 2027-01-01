import {
  ACCENT_LABELS,
  KEY_MEANINGS,
  UI_COPY,
  type AccentPreset,
} from '../data/portfolio';
import { showToast } from './toast';

export const ACCENT_STORAGE_KEY = 'portfolio_accent';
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
     2. MOBILE DRAWER, MARQUEE PAUSE & COPY EMAIL
     ========================================================================= */
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');

  /** Panel tertutup dibuat inert; fokus di dalamnya dipulangkan ke tombol pemicunya. */
  const setPanelOpen = (panel: HTMLElement, trigger: HTMLElement, open: boolean): void => {
    if (!open && panel.contains(document.activeElement)) trigger.focus({ preventScroll: true });
    panel.classList.toggle('is-open', open);
    panel.inert = !open;
    trigger.setAttribute('aria-expanded', String(open));
  };

  const setDrawerOpen = (open: boolean): void => {
    if (!mobileDrawer || !mobileMenuBtn) return;
    setPanelOpen(mobileDrawer, mobileMenuBtn, open);
    mobileMenuBtn.textContent = open ? UI_COPY.nav.mobileMenuClose : UI_COPY.nav.mobileMenuOpen;
  };

  mobileMenuBtn?.addEventListener('click', () => {
    setDrawerOpen(!mobileDrawer?.classList.contains('is-open'));
  });

  mobileDrawer?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setDrawerOpen(false));
  });

  const marqueeBand = document.getElementById('marqueeBand');
  const marqueeToggle = document.getElementById('marqueeToggle');
  marqueeToggle?.addEventListener('click', () => {
    const isPaused = marqueeBand?.classList.toggle('is-paused');
    marqueeToggle.setAttribute(
      'aria-label',
      isPaused ? UI_COPY.marquee.playAria : UI_COPY.marquee.pauseAria,
    );
  });

  const copyEmailBtn = document.getElementById('copyEmailBtn');
  let copyResetTimer: number | null = null;
  copyEmailBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(copyEmailBtn.dataset.email ?? '');
      copyEmailBtn.textContent = UI_COPY.contact.copiedEmail;
      copyEmailBtn.classList.add('is-copied');
      if (copyResetTimer !== null) window.clearTimeout(copyResetTimer);
      copyResetTimer = window.setTimeout(() => {
        copyEmailBtn.textContent = UI_COPY.contact.copyEmail;
        copyEmailBtn.classList.remove('is-copied');
        copyResetTimer = null;
      }, 1800);
      showToast(UI_COPY.toast.emailCopied);
    } catch {
      // Izin ditolak atau halaman tidak dibuka lewat HTTPS
      showToast(UI_COPY.toast.emailCopyFailed);
    }
  });

  /* =========================================================================
     3. INTERACTIVE 3D R-E-N-O KEYCAPS & { } CODE POPOVER
     ========================================================================= */
  const hitKeys = new Set<string>();
  const meaningBadge = document.getElementById('meaningBadge');
  const codePopover = document.getElementById('codePopover');
  const closePopover = document.getElementById('closePopover');
  const braceKey = document.querySelector<HTMLElement>('.iso-key[data-key="BRACE"]');
  let meaningTimer: number | null = null;

  const setPopoverOpen = (open: boolean): void => {
    if (codePopover && braceKey) setPanelOpen(codePopover, braceKey, open);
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
     4. UNIFIED KEYDOWN ROUTER
     ========================================================================= */
  document.addEventListener('keydown', (e: KeyboardEvent) => {
    // Detail proyek terbuka: Esc diurus <dialog>, keycap R-E-N-O tidak ikut bunyi
    if (document.querySelector('dialog[open]')) return;

    const isTyping = isTypingTarget(e.target);

    // Escape closes the code popover and mobile drawer
    if (e.key === 'Escape') {
      if (codePopover?.classList.contains('is-open')) setPopoverOpen(false);
      setDrawerOpen(false);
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
