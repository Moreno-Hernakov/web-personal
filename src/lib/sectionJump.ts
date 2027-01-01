/** Navigation API belum ada di tipe DOM TypeScript 5.9; hanya bagian yang dipakai. */
type WindowWithNavigation = Window & { navigation?: EventTarget };
type NavigateEventLike = Event & { navigationType?: string };

/** Lewat sejauh ini (dalam tinggi layar) di dalam Experience masih digulir halus. */
const SMOOTH_LIMIT = 0.5;
/** Waktu bagi browser untuk memulihkan posisi setelah tombol kembali/maju. */
const RESTORE_MS = 300;

/**
 * Perpindahan antar-section dari tautan `#id` dan tombol kembali ke atas.
 *
 * Bila jalurnya melewati section Experience, kelima kartunya akan berkelebat selama
 * scroll halus. Perpindahan seperti itu diganti lompatan dengan transisi memudar
 * (animasinya di tokens.css). Jalur lain tetap memakai scroll halus bawaan browser.
 */
export function initSectionJump(): void {
  const root = document.documentElement;
  const experience = document.getElementById('experience');
  const reducedMotionMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  let activeTransition: ViewTransition | null = null;

  const pageTop = (element: HTMLElement): number => {
    const margin = Number.parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
    return element.getBoundingClientRect().top + window.scrollY - margin;
  };

  /** Seberapa jauh jalur ke `targetY` berada di rentang saat kartu Experience bergerak. */
  const crossesExperience = (targetY: number): boolean => {
    if (!experience || experience.dataset.stickyActive !== 'true') return false;
    const start = pageTop(experience);
    const end = start + experience.offsetHeight - window.innerHeight;
    const from = Math.min(window.scrollY, targetY);
    const to = Math.max(window.scrollY, targetY);
    return Math.min(to, end) - Math.max(from, start) > window.innerHeight * SMOOTH_LIMIT;
  };

  const jump = (move: () => void): void => {
    const moveInstantly = (): void => {
      root.style.scrollBehavior = 'auto';
      move();
    };
    const finish = (): void => {
      root.style.scrollBehavior = '';
      root.classList.remove('is-jumping');
    };

    if (!('startViewTransition' in document)) {
      moveInstantly();
      window.requestAnimationFrame(finish);
      return;
    }

    // Dipasang sebelum tampilan lama direkam, supaya navbar ikut terekam terpisah
    root.classList.add('is-jumping');
    const transition = document.startViewTransition(moveInstantly);
    activeTransition = transition;

    // Ditolak bila transisi dilewati (tab tersembunyi); halamannya tetap berpindah
    transition.ready.catch(() => {});
    void transition.finished.then(() => {
      if (activeTransition !== transition) return;
      activeTransition = null;
      finish();
    });
  };

  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
    const target = link ? document.getElementById(link.hash.slice(1)) : null;
    if (!link || !target || reducedMotionMQ.matches || !crossesExperience(pageTop(target))) return;

    event.preventDefault();
    const { hash } = link;
    jump(() => {
      // Lewat location.hash supaya riwayat browser dan titik awal Tab sama seperti tautan biasa
      if (window.location.hash !== hash) window.location.hash = hash;
      target.scrollIntoView({ behavior: 'instant', block: 'start' });
    });
  });

  document.getElementById('backToTopBtn')?.addEventListener('click', () => {
    if (reducedMotionMQ.matches || !crossesExperience(0)) {
      window.scrollTo({ top: 0, behavior: reducedMotionMQ.matches ? 'instant' : 'smooth' });
      return;
    }
    jump(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  });

  // Tombol kembali/maju browser: posisi dipulihkan langsung, tidak digulir halus
  const { navigation } = window as WindowWithNavigation;
  navigation?.addEventListener('navigate', (event: NavigateEventLike) => {
    if (event.navigationType !== 'traverse') return;
    root.style.scrollBehavior = 'auto';
    window.setTimeout(() => {
      if (!activeTransition) root.style.scrollBehavior = '';
    }, RESTORE_MS);
  });
}
