import { SITE_META } from '../data/portfolio';

export type Theme = 'light' | 'dark';

/** Dipakai juga oleh skrip inline di BaseLayout yang memasang tema sebelum halaman tampil. */
export const THEME_STORAGE_KEY = 'portfolio_theme';

function hasStoredTheme(): boolean {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return stored === 'light' || stored === 'dark';
  } catch {
    return false;
  }
}

function writeStoredTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // localStorage tidak tersedia
  }
}

export function initTheme(): void {
  const root = document.documentElement;
  const themeColorMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  const toggles = document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]');
  const reducedMotionMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current: Theme = root.dataset.theme === 'dark' ? 'dark' : 'light';
  let activeTransition: ViewTransition | null = null;

  const applyTheme = (theme: Theme): void => {
    current = theme;
    root.dataset.theme = theme;
    if (themeColorMeta) themeColorMeta.content = SITE_META.themeColors[theme];
    toggles.forEach((toggle) => {
      toggle.setAttribute('aria-pressed', String(theme === 'dark'));
    });
  };

  /** Tema baru menyebar sebagai lingkaran dari tombol; animasinya ada di tokens.css. */
  const revealTheme = (theme: Theme, origin: HTMLElement): void => {
    if (reducedMotionMQ.matches || !('startViewTransition' in document)) {
      applyTheme(theme);
      return;
    }

    const rect = origin.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );
    root.style.setProperty('--reveal-x', `${x}px`);
    root.style.setProperty('--reveal-y', `${y}px`);
    root.style.setProperty('--reveal-r', `${Math.ceil(radius)}px`);

    // Dicatat sekarang karena callback di bawah baru berjalan pada frame berikutnya
    current = theme;
    const transition = document.startViewTransition(() => {
      root.classList.add('is-theme-switching');
      applyTheme(theme);
    });
    activeTransition = transition;

    // Ditolak bila transisi dilewati (klik beruntun, tab tersembunyi); temanya tetap terpasang
    transition.ready.catch(() => {});
    void transition.finished.then(() => {
      if (activeTransition !== transition) return;
      activeTransition = null;
      root.classList.remove('is-theme-switching');
    });
  };

  applyTheme(current);

  toggles.forEach((toggle) => {
    toggle.addEventListener('click', () => {
      const next: Theme = current === 'dark' ? 'light' : 'dark';
      writeStoredTheme(next);
      revealTheme(next, toggle);
    });
  });

  // Ikuti perangkat selama pengunjung belum memilih sendiri
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (event) => {
    if (!hasStoredTheme()) applyTheme(event.matches ? 'dark' : 'light');
  });
}
