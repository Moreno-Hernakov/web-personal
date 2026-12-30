import { UI_COPY, type ExperienceItem } from '../data/portfolio';

type CascadeConfig = {
  offsetX: number;
  offsetY: number;
  maxVisible: number;
  tiltDeg: number;
  tiltTotalDeg: number;
  stepVh: number;
  /** Bagian awal tiap segmen yang menahan kartu diam agar nyaman dibaca. */
  plateau: number;
  /** 1 = ease-in-out penuh; makin kecil, makin langsung mengikuti jari. */
  easing: number;
};

/**
 * Cascade right-down stack, scrub-linked to native page scroll.
 * No wheel lock, no preventDefault, no scroll-snap: window.scrollY is the only driver.
 *
 * Scroll mapping: progress 0..TOTAL-1 over stepPx = 100svh * stepVh.
 * A rAF loop lerps currentProgress toward targetProgress; transforms use the
 * continuous value (never rounded), rounding is only used for labels/pills.
 *
 * When a card's content does not fit (high zoom, very short windows) the section
 * switches to list mode: cards flow in the page and none of the above runs.
 */

// Nilainya di tokens.css, jadi ikut berganti bersama night mode
const LAYER_COLORS = [0, 1, 2, 3, 4].map((layer) => `var(--layer-${layer})`);
const CARD_SHADOW = 'var(--card-shadow)';
const SCALE_STEP = 0.03;
const LERP = 0.1;
const FRAME_MS = 1000 / 60;
const SETTLE_EPS = 0.0005;
const EDGE_BUFFER_MAX = 120;
/** Pindah sejauh ini (dalam tinggi layar) dalam satu event berarti lompatan, bukan scroll. */
const JUMP_SCREENS = 1.5;
const SNAP_IDLE_MS = 170;
const HAS_SCROLL_END = 'onscrollend' in window;

const getConfig = (height: number): CascadeConfig => {
  const width = window.innerWidth;
  const short = height <= 780;
  const desktop = { stepVh: 0.55, plateau: 0.28, easing: 1 };

  if (width >= 1024) {
    return short
      ? { ...desktop, offsetX: 36, offsetY: 14, maxVisible: 3, tiltDeg: 0.9, tiltTotalDeg: 2.4 }
      : { ...desktop, offsetX: 36, offsetY: 23, maxVisible: 4, tiltDeg: 1, tiltTotalDeg: 2.4 };
  }
  if (width >= 860) {
    return short
      ? { ...desktop, offsetX: 26, offsetY: 12, maxVisible: 3, tiltDeg: 0.8, tiltTotalDeg: 2 }
      : { ...desktop, offsetX: 26, offsetY: 18, maxVisible: 3, tiltDeg: 0.9, tiltTotalDeg: 2.2 };
  }
  return { offsetX: 12, offsetY: 12, maxVisible: 2, tiltDeg: 0, tiltTotalDeg: 0, stepVh: 0.7, plateau: 0.14, easing: 0.5 };
};

export function initExperienceCascade(experiences: ExperienceItem[]): void {
  const reducedMotionMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  const navbar = document.querySelector<HTMLElement>('.navbar');

  const expSection = document.getElementById('experience');
  const expSticky = document.getElementById('expSticky');
  const expStage = document.getElementById('expStage');
  const expProgressFill = document.getElementById('expProgressFill');
  const expLiveReadout = document.getElementById('expLiveReadout');
  const expAnnouncer = document.getElementById('expAnnouncer');
  const expPrevBtn = document.getElementById('expPrevBtn') as HTMLButtonElement | null;
  const expNextBtn = document.getElementById('expNextBtn') as HTMLButtonElement | null;
  const expCards = Array.from(document.querySelectorAll<HTMLElement>('.exp-card'))
    .filter((card) => expStage?.contains(card))
    .sort((a, b) => Number(a.dataset.expIdx ?? 0) - Number(b.dataset.expIdx ?? 0));
  const stepPills = Array.from(document.querySelectorAll<HTMLButtonElement>('.step-pill'));
  const cardBodies = expCards.flatMap((card) => card.querySelector<HTMLElement>('.exp-card-body') ?? []);

  const total = experiences.length;
  const lastIndex = Math.max(0, total - 1);
  const maxProgress = Math.max(0, total - 1);
  const totalFormatted = String(total).padStart(2, '0');

  // Cache paint-only props so the rAF loop only touches layout-affecting styles each frame
  const cardPaint = expCards.map(() => ({ background: '', boxShadow: '', visibility: '', pointerEvents: '' }));

  let config = getConfig(window.innerHeight);
  let sectionHeight = 0;
  let stepPx = 0;
  let edgeBuffer = 0;
  let expStartY = 0;
  let lastNavHeight = -1;
  let lastWinHeight = -1;
  let lastWinWidth = -1;
  let listMode = false;
  let listIndex = 0;
  let listTop = 0;
  let isInView = false;
  let lastFitWidth = -1;
  let lastFitHeight = -1;

  let targetProgress = 0;
  let currentProgress = 0;
  let rafId: number | null = null;
  let lastFrameTs = 0;
  let activeIndex = -1;
  let announcedIndex = 0;
  let lastReadoutIndex = -1;
  let lastProgressRendered = -1;
  let idleTimer = 0;
  let isTouching = false;
  let isScrolling = false;
  let isAutoScrolling = false;
  let lastScrollY = window.scrollY;
  let scrollingDown = true;

  const clampProgress = (value: number): number =>
    Math.max(0, Math.min(maxProgress, Number.isFinite(value) ? value : 0));

  /** Awal tiap segmen diam (plateau baca), lalu kartu bergerak pada sisanya. */
  const computeEased = (progress: number): number => {
    const clamped = clampProgress(progress);
    if (maxProgress === 0) return 0;
    if (clamped >= maxProgress - 0.005) return maxProgress;

    const stepIdx = Math.floor(clamped);
    const localT = clamped - stepIdx;
    const { plateau, easing } = config;
    if (localT <= plateau) return stepIdx;

    const u = (localT - plateau) / (1 - plateau);
    const eased = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    return stepIdx + u + (eased - u) * easing;
  };

  const updateControls = (idx: number): void => {
    if (idx === activeIndex) return;
    activeIndex = idx;
    const focused = document.activeElement;

    expCards.forEach((card, i) => {
      card.classList.toggle('is-active', i === idx);
      card.setAttribute('aria-hidden', String(i !== idx));
    });
    stepPills.forEach((pill, i) => {
      const isActive = i === idx;
      pill.classList.toggle('is-active', isActive);
      pill.setAttribute('aria-selected', String(isActive));
      pill.tabIndex = isActive ? 0 : -1;
    });

    if (expPrevBtn) {
      const isDisabled = idx <= 0;
      expPrevBtn.disabled = isDisabled;
      expPrevBtn.setAttribute('aria-disabled', String(isDisabled));
    }
    if (expNextBtn) {
      const isDisabled = idx >= lastIndex;
      expNextBtn.disabled = isDisabled;
      expNextBtn.setAttribute('aria-disabled', String(isDisabled));
    }
    // Tombol panah yang baru dinonaktifkan akan membuang fokus keyboard
    if (focused instanceof HTMLButtonElement && focused.disabled) {
      stepPills[idx]?.focus({ preventScroll: true });
    }

    if (lastReadoutIndex !== idx && expLiveReadout && experiences[idx]) {
      lastReadoutIndex = idx;
      const cur = experiences[idx];
      expLiveReadout.textContent = `${cur.id} / ${totalFormatted} · ${UI_COPY.experience.readoutActivePrefix}: ${cur.company}`;
    }
  };

  const render = (progress: number): void => {
    const eased = computeEased(progress);
    const { offsetX, offsetY, maxVisible, tiltDeg, tiltTotalDeg } = config;

    expCards.forEach((card, i) => {
      const rel = i - eased;
      const paint = cardPaint[i];
      card.style.zIndex = String(total - i);

      if (rel < 0) {
        // Kartu yang sudah dilewati terkelupas keluar satu arah ke kiri
        const peel = -rel;
        card.style.transform = `translate3d(${-peel * 116}%, 0, 0) scale(${Math.max(0, 1 - peel * SCALE_STEP)}) rotate(0deg)`;
        card.style.opacity = String(Math.max(0, 1 - peel * 1.18));

        const hidden = peel >= 1.02;
        const visibility = hidden ? 'hidden' : 'visible';
        if (visibility !== paint.visibility) {
          paint.visibility = visibility;
          card.style.visibility = visibility;
        }
        if (paint.background !== LAYER_COLORS[0]) {
          paint.background = LAYER_COLORS[0];
          card.style.background = LAYER_COLORS[0];
        }
        const shadow = peel < 0.15 ? CARD_SHADOW : 'none';
        if (shadow !== paint.boxShadow) {
          paint.boxShadow = shadow;
          card.style.boxShadow = shadow;
        }
        if (paint.pointerEvents !== 'none') {
          paint.pointerEvents = 'none';
          card.style.pointerEvents = 'none';
        }
      } else {
        // Tumpukan menunggu di kanan-bawah; depth 0 = kartu aktif lurus sempurna
        const depth = rel;
        const layerIdx = Math.min(LAYER_COLORS.length - 1, Math.floor(depth + 0.05));
        const tx = depth * offsetX;
        const ty = depth * offsetY;
        const scale = Math.max(0.75, 1 - depth * SCALE_STEP);
        const rotation = Math.min(depth * tiltDeg, tiltTotalDeg);
        const opacity = depth > maxVisible ? Math.max(0, 1 - (depth - maxVisible) * 4) : 1;
        const hidden = !(depth <= maxVisible + 0.1 && opacity > 0.01);

        card.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale}) rotate(${rotation}deg)`;
        card.style.opacity = String(opacity);

        const visibility = hidden ? 'hidden' : 'visible';
        if (visibility !== paint.visibility) {
          paint.visibility = visibility;
          card.style.visibility = visibility;
        }
        const background = LAYER_COLORS[layerIdx];
        if (background !== paint.background) {
          paint.background = background;
          card.style.background = background;
        }
        const shadow = depth < 0.18 ? CARD_SHADOW : 'none';
        if (shadow !== paint.boxShadow) {
          paint.boxShadow = shadow;
          card.style.boxShadow = shadow;
        }
        const pointerEvents = depth < 0.25 ? 'auto' : 'none';
        if (pointerEvents !== paint.pointerEvents) {
          paint.pointerEvents = pointerEvents;
          card.style.pointerEvents = pointerEvents;
        }
      }
    });

    if (expProgressFill && Math.abs(eased - lastProgressRendered) > 0.0001) {
      lastProgressRendered = eased;
      // Eased: kontinu saat bergerak, tapi tepat di indeks saat kartu diam di plateau
      const ratio = maxProgress > 0 ? clampProgress(eased) / maxProgress : 0;
      expProgressFill.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    updateControls(Math.min(lastIndex, Math.max(0, Math.round(eased))));
  };

  const tick = (timestamp: number): void => {
    rafId = null;
    const dt = lastFrameTs > 0 ? Math.min(64, timestamp - lastFrameTs) : FRAME_MS;
    lastFrameTs = timestamp;

    // Normalisasi lerp 60fps agar feel sama di 120Hz; nilai mentah tidak pernah di-reset
    const alpha = 1 - Math.pow(1 - LERP, dt / FRAME_MS);
    currentProgress += (targetProgress - currentProgress) * alpha;

    const settled = Math.abs(targetProgress - currentProgress) < SETTLE_EPS;
    if (settled) currentProgress = targetProgress;

    render(currentProgress);

    if (!settled) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      lastFrameTs = 0;
      // Setelah lerp benar-benar diam, tarik scroll ke plateau kartu terdekat
      scheduleSnap();
    }
  };

  let scheduleSnap = (): void => {};

  const requestRender = (): void => {
    if (reducedMotionMQ.matches) {
      currentProgress = targetProgress;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastFrameTs = 0;
      render(currentProgress);
      return;
    }
    if (rafId === null) rafId = window.requestAnimationFrame(tick);
  };

  const progressFromScroll = (): number => {
    if (stepPx <= 0) return 0;
    return clampProgress((window.scrollY - expStartY - edgeBuffer) / stepPx);
  };

  const scrollYForProgress = (progress: number): number =>
    expStartY + edgeBuffer + clampProgress(progress) * stepPx;

  const scrollToCard = (idx: number): void => {
    isAutoScrolling = true;
    // Tengah plateau: kartu sudah lurus dan masih punya margin sebelum mulai bergerak
    window.scrollTo({
      top: Math.max(0, scrollYForProgress(Math.max(0, Math.min(lastIndex, idx)) + config.plateau / 2)),
      behavior: reducedMotionMQ.matches ? 'auto' : 'smooth',
    });
  };

  /** Umumkan kartu ke pembaca layar sekali setelah diam, dan hanya saat section terlihat. */
  const announceActiveCard = (): void => {
    const cur = experiences[activeIndex];
    if (activeIndex === announcedIndex || !cur || !expAnnouncer || !expSection) return;

    const rect = expSection.getBoundingClientRect();
    const middle = window.innerHeight / 2;
    if (rect.top > middle || rect.bottom < middle) return;

    announcedIndex = activeIndex;
    const { announceCard, announceOf } = UI_COPY.experience;
    expAnnouncer.textContent = `${announceCard} ${activeIndex + 1} ${announceOf} ${total}: ${cur.role}, ${cur.company}`;
  };

  /**
   * Bila berhenti di luar plateau, lanjutkan ke kartu berikutnya searah scroll terakhir.
   * Selama jari menempel atau halaman masih bergerak, scroll sepenuhnya milik pengunjung;
   * touchend, scrollend, dan akhir lerp masing-masing menjadwalkan ulang.
   */
  const snapToPlateau = (): void => {
    idleTimer = 0;
    if (isTouching || isScrolling || currentProgress !== targetProgress) return;

    // Browser membulatkan scrollY, jadi posisi kartu terakhir bisa terbaca sedikit di bawah indeksnya
    const current = Math.floor(targetProgress + 0.01);
    if (reducedMotionMQ.matches || targetProgress - current <= config.plateau) {
      announceActiveCard();
      return;
    }

    const desired = clampProgress(current + (scrollingDown ? 1 : 0) + config.plateau / 2);
    targetProgress = desired;
    isAutoScrolling = true;
    window.scrollTo({ top: Math.max(0, scrollYForProgress(desired)), behavior: 'smooth' });
  };

  scheduleSnap = (): void => {
    if (idleTimer !== 0) window.clearTimeout(idleTimer);
    idleTimer = window.setTimeout(snapToPlateau, SNAP_IDLE_MS);
  };

  /** Kembalikan kartu ke gaya CSS murni, lalu pasang semantik mode yang baru. */
  const applyMode = (): void => {
    if (rafId !== null) window.cancelAnimationFrame(rafId);
    if (idleTimer !== 0) window.clearTimeout(idleTimer);
    rafId = null;
    idleTimer = 0;
    lastFrameTs = 0;
    activeIndex = -1;
    lastWinHeight = -1;

    expCards.forEach((card, i) => {
      card.removeAttribute('style');
      Object.assign(cardPaint[i], { background: '', boxShadow: '', visibility: '', pointerEvents: '' });
      if (listMode) {
        card.classList.add('is-active');
        card.removeAttribute('aria-hidden');
        card.removeAttribute('role');
        card.removeAttribute('aria-labelledby');
      } else {
        card.setAttribute('role', 'tabpanel');
        card.setAttribute('aria-labelledby', stepPills[i].id);
      }
    });
  };

  /**
   * Pilih tumpukan atau daftar berdasarkan muat tidaknya isi kartu.
   * Mengembalikan indeks kartu yang posisinya perlu dipulihkan, atau -1.
   */
  const updateListMode = (section: HTMLElement, force: boolean): number => {
    // Tinggi ini umumnya tidak ikut berubah saat bilah browser ponsel naik-turun
    const { clientWidth, clientHeight } = document.documentElement;
    if (!force && clientWidth === lastFitWidth && clientHeight === lastFitHeight) return -1;
    lastFitWidth = clientWidth;
    lastFitHeight = clientHeight;

    let reading = -1;
    if (isInView) reading = listMode ? listIndex : activeIndex;

    // Tahan tinggi daftar agar posisi scroll tidak bergeser selama mengukur
    if (listMode) section.style.height = `${section.offsetHeight}px`;
    section.classList.remove('is-list');
    const next = cardBodies.some((body) => body.scrollHeight > body.clientHeight + 1);
    section.classList.toggle('is-list', next);
    if (next) section.style.height = '';
    if (next === listMode) return reading;

    listMode = next;
    listTop = (navbar?.offsetHeight ?? 64) + 12;
    applyMode();
    return reading;
  };

  const recalcGeometry = (forceFit = false): void => {
    if (!expSection || !expSticky || !expStage) return;

    const reading = updateListMode(expSection, forceFit);
    if (listMode) {
      if (reading >= 0) {
        const shift = expCards[reading].getBoundingClientRect().top - listTop;
        window.scrollBy({ top: shift, behavior: 'instant' });
      }
      return;
    }

    const navHeight = navbar?.getBoundingClientRect().height || 64;
    // Dari 100svh di CSS, bukan innerHeight: tidak berubah saat bilah alamat ponsel naik-turun
    const stickyHeight = expSticky.offsetHeight;
    const winHeight = stickyHeight + navHeight;
    const winWidth = window.innerWidth;
    config = getConfig(winHeight);

    if (navHeight === lastNavHeight && winHeight === lastWinHeight && winWidth === lastWinWidth && sectionHeight > 0) {
      expStartY = expSection.getBoundingClientRect().top + window.scrollY - navHeight;
      return;
    }

    lastNavHeight = navHeight;
    lastWinHeight = winHeight;
    lastWinWidth = winWidth;

    stepPx = Math.max(240, Math.round(winHeight * config.stepVh));
    edgeBuffer = Math.round(Math.min(EDGE_BUFFER_MAX, winHeight * 0.12));
    sectionHeight = Math.round(stickyHeight + stepPx * maxProgress + edgeBuffer * 2);

    expSection.style.height = `${sectionHeight}px`;
    expStartY = expSection.getBoundingClientRect().top + window.scrollY - navHeight;

    if (reading >= 0) {
      window.scrollTo({ top: scrollYForProgress(reading + config.plateau / 2), behavior: 'instant' });
    }
    targetProgress = progressFromScroll();
    if (reducedMotionMQ.matches || reading >= 0) currentProgress = targetProgress;
    render(currentProgress);
  };

  /** Catat kartu yang sedang dibaca, supaya posisinya bisa dipulihkan saat mode berganti. */
  const trackReading = (): void => {
    // Layar baru berubah ukuran: tata letaknya sudah bergeser, jadi pakai catatan terakhir
    const { clientWidth, clientHeight } = document.documentElement;
    if (!expSection || clientWidth !== lastFitWidth || clientHeight !== lastFitHeight) return;
    const middle = window.innerHeight / 2;
    if (!listMode) {
      const offset = window.scrollY + middle - expStartY - lastNavHeight;
      isInView = offset >= 0 && offset <= sectionHeight;
      return;
    }
    const rect = expSection.getBoundingClientRect();
    isInView = rect.top <= middle && rect.bottom >= middle;
    if (isInView) {
      const tops = expCards.map((card) => card.getBoundingClientRect().top);
      listIndex = Math.max(0, tops.filter((top) => top <= middle).length - 1);
      listTop = tops[listIndex];
    }
  };
  const onScroll = (): void => {
    trackReading();
    if (listMode) return;
    const scrollY = window.scrollY;
    const jumped = Math.abs(scrollY - lastScrollY) > window.innerHeight * JUMP_SCREENS;
    if (scrollY !== lastScrollY) {
      isScrolling = HAS_SCROLL_END;
      scrollingDown = scrollY > lastScrollY;
      lastScrollY = scrollY;
    }
    targetProgress = progressFromScroll();

    // Setelah lompatan, kartu langsung di posisi akhir; tanpa ini semuanya berkelebat mengejar
    if (reducedMotionMQ.matches || jumped) {
      currentProgress = targetProgress;
      render(currentProgress);
      scheduleSnap();
      return;
    }

    requestRender();
    scheduleSnap();
  };

  const goToCard = (idx: number): void => {
    const target = Math.max(0, Math.min(lastIndex, idx));
    if (idleTimer !== 0) {
      window.clearTimeout(idleTimer);
      idleTimer = 0;
    }
    scrollToCard(target);
  };

  let resizeRafId: number | null = null;
  const onResize = (): void => {
    if (resizeRafId !== null) return;
    resizeRafId = window.requestAnimationFrame(() => {
      resizeRafId = null;
      recalcGeometry();
      onScroll();
    });
  };

  stepPills.forEach((pill, idx) => {
    pill.addEventListener('click', () => goToCard(idx));
    pill.addEventListener('keydown', (event) => {
      const target = {
        ArrowLeft: Math.max(0, idx - 1),
        ArrowRight: Math.min(lastIndex, idx + 1),
        Home: 0,
        End: lastIndex,
      }[event.key];
      if (target === undefined || event.ctrlKey || event.metaKey || event.altKey) return;

      event.preventDefault();
      stepPills[target]?.focus({ preventScroll: true });
      goToCard(target);
    });
  });

  expPrevBtn?.addEventListener('click', () => goToCard(activeIndex - 1));
  expNextBtn?.addEventListener('click', () => goToCard(activeIndex + 1));

  const onTouch = (event: TouchEvent): void => {
    isTouching = event.touches.length > 0;
    // Browser tidak menghentikan scroll buatan skrip saat layar disentuh
    if (isTouching && isAutoScrolling) window.scrollTo({ top: window.scrollY, behavior: 'instant' });
    isAutoScrolling = false;
    if (!listMode && !isTouching) scheduleSnap();
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('scrollend', () => {
    isScrolling = false;
    isAutoScrolling = false;
    if (!listMode) scheduleSnap();
  });
  window.addEventListener('touchstart', onTouch, { passive: true });
  window.addEventListener('touchend', onTouch, { passive: true });
  window.addEventListener('touchcancel', onTouch, { passive: true });
  window.addEventListener('resize', onResize);
  window.addEventListener('load', () => {
    recalcGeometry(true);
    onScroll();
  });
  reducedMotionMQ.addEventListener('change', () => {
    recalcGeometry();
    onScroll();
  });

  if (document.fonts?.ready) {
    void document.fonts.ready.then(() => {
      recalcGeometry(true);
      onScroll();
    });
  }

  recalcGeometry();
  onScroll();
}
