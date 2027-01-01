import { UI_COPY, type ExperienceItem } from '../data/portfolio';

export interface ExperienceCascadeOptions {
  playSwitchClick?: () => void;
}

const LERP = 0.22;
const FRAME_MS = 1000 / 60;
const SETTLE_EPS = 0.0005;
const EDGE_BUFFER_MAX = 56;
const JUMP_SCREENS = 1.5;
const SNAP_IDLE_MS = 150;
const SNAP_THRESHOLD = 0.42;
const PLATEAU = 0.1;
const STEP_VH = 0.44;
const DESKTOP_MIN_WIDTH = 860;
const ACCORDION_TRANSITION_MS = 260;
const ACCORDION_SETTLE_MS = 280;
const HAS_SCROLL_END = 'onscrollend' in window;

type ProgrammaticAnim = {
  startTs: number;
  duration: number;
  startProgress: number;
  endProgress: number;
  startScrollY: number;
  endScrollY: number;
};

type MobileSpineAnim = {
  startTs: number;
  duration: number;
  startFillPx: number;
  endFillPx: number;
};

/**
 * Controller Pinned Vertical Split Timeline untuk section Experience:
 * - Desktop (>= 860px): sticky scroll vertikal dengan garis progres spine di rail kiri
 *   dan kartu detail meluncur naik/turun via GPU transform (`translate3d`, `scale`, `opacity`).
 * - Klik node rail / panah ↑ ↓ memakai satu animasi rAF monotonik (`easeInOutCubic`),
 *   dibatalkan seketika saat pengguna menggerakkan wheel/touch.
 * - Mobile (< 860px): Unified Spine Timeline dengan accordion eksklusif (1 kartu terbuka),
 *   garis progres vertikal mengikuti dot aktif, dan scroll anchoring agar judul selalu terlihat.
 * - Overflow / zoom 200% desktop: otomatis beralih ke mode daftar `.is-list` tanpa scrollbar internal.
 */
export function initExperienceCascade(
  experiences: ExperienceItem[],
  options: ExperienceCascadeOptions = {},
): void {
  const { playSwitchClick } = options;
  const reducedMotionMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  const navbar = document.querySelector<HTMLElement>('.navbar');

  const expSection = document.getElementById('experience');
  const expSticky = document.getElementById('expSticky');
  const expHeaderCounter = document.getElementById('expHeaderCounter');
  const expAnnouncer = document.getElementById('expAnnouncer');
  const expPrevBtn = document.getElementById('expPrevBtn') as HTMLButtonElement | null;
  const expNextBtn = document.getElementById('expNextBtn') as HTMLButtonElement | null;

  if (!expSection || !expSticky) return;

  // Desktop elements
  const stageZoomEl = expSection.querySelector<HTMLElement>('[data-stage-zoom]');
  const timelineGrid = expSection.querySelector<HTMLElement>('.timeline-grid');
  const timelineRail = document.getElementById('timelineRail');
  const railProgressTrack = expSection.querySelector<HTMLElement>('.rail-progress-track');
  const timelineRailProgress = document.getElementById('timelineRailProgress');

  const timelineTabs = Array.from(
    expSection.querySelectorAll<HTMLButtonElement>('[data-timeline-tab]'),
  ).sort((a, b) => Number(a.dataset.timelineTab ?? 0) - Number(b.dataset.timelineTab ?? 0));
  const timelineCards = Array.from(
    expSection.querySelectorAll<HTMLElement>('[data-timeline-card]'),
  ).sort((a, b) => Number(a.dataset.timelineCard ?? 0) - Number(b.dataset.timelineCard ?? 0));
  const timelineShadows = timelineCards.map((c) =>
    c.querySelector<HTMLElement>('.timeline-card-shadow'),
  );

  // Mobile unified spine accordion elements
  const careerSpine = document.getElementById('careerSpine');
  const mobileSpineTrack = expSection.querySelector<HTMLElement>('.mobile-spine-track');
  const mobileSpineFill = document.getElementById('mobileSpineFill');
  const spineItems = Array.from(
    expSection.querySelectorAll<HTMLElement>('[data-spine-item]'),
  ).sort((a, b) => Number(a.dataset.spineItem ?? 0) - Number(b.dataset.spineItem ?? 0));
  const spineTriggers = Array.from(
    expSection.querySelectorAll<HTMLButtonElement>('[data-spine-trigger]'),
  ).sort((a, b) => Number(a.dataset.spineTrigger ?? 0) - Number(b.dataset.spineTrigger ?? 0));
  const spineCollapses = spineItems.map((item) =>
    item.querySelector<HTMLElement>('.spine-collapse'),
  );

  const total = experiences.length;
  const lastIndex = Math.max(0, total - 1);
  const totalFormatted = String(total).padStart(2, '0');

  let listMode = false;
  let isStickyMode = false;
  let activeIndex = 0;
  let mobileOpenIndex = 0;
  let announcedIndex = 0;
  let lastEntranceScale = -1;

  let sectionHeight = 0;
  let stepPx = 0;
  let edgeBuffer = 0;
  let targetProgress = 0;
  let currentProgress = 0;
  let targetEntranceScale = 1;
  let currentEntranceScale = 1;

  let rafId: number | null = null;
  let lastFrameTs = 0;
  let idleTimer = 0;
  let mobileSyncTimer = 0;
  let anchorTimer = 0;
  let currentMobileFillPx = 0;
  let mobileSpineRafId: number | null = null;
  let mobileSpineAnim: MobileSpineAnim | null = null;
  let lockedTargetIdx: number | null = null;
  let progAnim: ProgrammaticAnim | null = null;
  let isTouching = false;
  let isScrolling = false;
  let scrollingDown = true;
  let lastScrollY = window.scrollY;

  const clampProgress = (value: number): number =>
    Math.max(0, Math.min(lastIndex, Number.isFinite(value) ? value : 0));

  const clampIndex = (idx: number): number => Math.max(0, Math.min(lastIndex, idx));

  const easeInOutQuad = (u: number): number =>
    u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;

  const easeInOutCubic = (t: number): number =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3);

  const computeEased = (progress: number): number => {
    const c = clampProgress(progress);
    if (lastIndex === 0) return 0;
    if (c >= lastIndex - 0.004) return lastIndex;
    const stepIdx = Math.floor(c);
    const localT = c - stepIdx;
    if (localT <= PLATEAU) return stepIdx;
    const u = (localT - PLATEAU) / (1 - PLATEAU);
    return stepIdx + u + (easeInOutQuad(u) - u) * 0.72;
  };

  const getNavHeight = (): number => navbar?.getBoundingClientRect().height || 64;

  const getExpStartY = (): number =>
    expSection.getBoundingClientRect().top + window.scrollY - getNavHeight();

  const announce = (idx: number, force = false): void => {
    const cur = experiences[idx];
    if (!cur || !expAnnouncer) return;
    if (!force && idx === announcedIndex) return;

    if (!force) {
      const rect = expSection.getBoundingClientRect();
      const middle = window.innerHeight / 2;
      if (rect.top > middle || rect.bottom < middle) return;
    }

    announcedIndex = idx;
    const { announceCard, announceOf } = UI_COPY.experience;
    expAnnouncer.textContent = `${announceCard} ${idx + 1} ${announceOf} ${total}: ${cur.role}, ${cur.company}`;
  };

  const updateControls = (idx: number): void => {
    activeIndex = idx;
    const cur = experiences[idx];
    const focused = document.activeElement;

    if (expHeaderCounter && cur) {
      expHeaderCounter.textContent = `${cur.id} / ${totalFormatted}`;
    }

    if (expPrevBtn) {
      const disabled = idx <= 0;
      expPrevBtn.disabled = disabled;
      expPrevBtn.setAttribute('aria-disabled', String(disabled));
    }
    if (expNextBtn) {
      const disabled = idx >= lastIndex;
      expNextBtn.disabled = disabled;
      expNextBtn.setAttribute('aria-disabled', String(disabled));
    }

    if (focused instanceof HTMLButtonElement && focused.disabled) {
      timelineTabs[idx]?.focus({ preventScroll: true });
    }
  };

  /* =========================================================================
     DESKTOP SPINE & TRANSFORMS (>= 860px)
     ========================================================================= */
  const syncDesktopSpine = (): void => {
    if (!isStickyMode || !timelineRail || !railProgressTrack) return;
    const firstDot = timelineTabs[0]?.querySelector<HTMLElement>('.rail-dot');
    const lastDot = timelineTabs[lastIndex]?.querySelector<HTMLElement>('.rail-dot');
    if (!firstDot || !lastDot) return;

    const railRect = timelineRail.getBoundingClientRect();
    const scaleY = timelineRail.offsetHeight > 0 ? railRect.height / timelineRail.offsetHeight : 1;
    const firstRect = firstDot.getBoundingClientRect();
    const lastRect = lastDot.getBoundingClientRect();
    const topPx = (firstRect.top + firstRect.height / 2 - railRect.top) / scaleY;
    const bottomPx = (lastRect.top + lastRect.height / 2 - railRect.top) / scaleY;
    const heightPx = Math.max(0, bottomPx - topPx);

    railProgressTrack.style.top = `${topPx.toFixed(1)}px`;
    railProgressTrack.style.height = `${heightPx.toFixed(1)}px`;
    railProgressTrack.style.bottom = 'auto';
  };

  const applyDesktopState = (idx: number): void => {
    timelineTabs.forEach((tab, i) => {
      const on = i === idx;
      tab.classList.toggle('is-active', on);
      tab.dataset.railState = on ? 'active' : i < idx ? 'past' : 'upcoming';
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
    });

    timelineCards.forEach((card, i) => {
      const on = i === idx;
      card.classList.toggle('is-active', on);
      card.setAttribute('aria-hidden', String(!on));
    });
  };

  const renderTimelineTransforms = (progress: number, direct = false): void => {
    if (!isStickyMode) return;
    const eased = direct ? clampProgress(progress) : computeEased(progress);

    timelineCards.forEach((card, i) => {
      const rel = i - eased;
      const absRel = Math.abs(rel);
      const shadowEl = timelineShadows[i];

      if (absRel > 1.1) {
        card.style.visibility = 'hidden';
        card.style.opacity = '0';
        card.style.pointerEvents = 'none';
        if (shadowEl) shadowEl.style.opacity = '0';
        return;
      }

      const ty = rel * 104;
      const scale = Math.max(0.95, 1 - absRel * 0.04);
      const op = Math.max(0, 1 - Math.max(0, absRel - 0.15) * 1.15);
      const shAlpha = Math.max(0, 1 - absRel * 1.8);

      card.style.transform = `translate3d(0, ${ty}%, 0) scale(${scale})`;
      card.style.opacity = String(op);
      card.style.visibility = 'visible';
      card.style.zIndex = String(10 - Math.min(9, Math.round(absRel * 5)));
      card.style.pointerEvents = absRel < 0.3 ? 'auto' : 'none';
      if (shadowEl) shadowEl.style.opacity = String(shAlpha);
    });

    if (timelineRailProgress) {
      const ratio = lastIndex > 0 ? clampProgress(eased) / lastIndex : 0;
      timelineRailProgress.style.transform = `scaleY(${ratio.toFixed(4)})`;
    }
  };

  /* =========================================================================
     MOBILE UNIFIED SPINE ACCORDION (< 860px)
     ========================================================================= */
  const stopMobileSpineAnim = (): void => {
    mobileSpineAnim = null;
    if (mobileSpineRafId !== null) {
      window.cancelAnimationFrame(mobileSpineRafId);
      mobileSpineRafId = null;
    }
  };

  const measureMobileSpineTrack = (): { firstCy: number; totalHeight: number } | null => {
    if (!careerSpine || !mobileSpineTrack) return null;
    const firstDot = spineItems[0]?.querySelector<HTMLElement>('.spine-node');
    const lastDot = spineItems[lastIndex]?.querySelector<HTMLElement>('.spine-node');
    if (!firstDot || !lastDot) return null;

    const spineRect = careerSpine.getBoundingClientRect();
    const firstRect = firstDot.getBoundingClientRect();
    const lastRect = lastDot.getBoundingClientRect();

    const firstCy = firstRect.top + firstRect.height / 2 - spineRect.top;
    const lastCy = lastRect.top + lastRect.height / 2 - spineRect.top;
    const totalHeight = Math.max(0, lastCy - firstCy);
    const centerX = firstRect.left + firstRect.width / 2 - spineRect.left;

    mobileSpineTrack.style.left = `${(centerX - 1.5).toFixed(1)}px`;
    mobileSpineTrack.style.top = `${firstCy.toFixed(1)}px`;
    mobileSpineTrack.style.height = `${totalHeight.toFixed(1)}px`;
    mobileSpineTrack.style.bottom = 'auto';

    return { firstCy, totalHeight };
  };

  const applyMobileFillPx = (fillPx: number, totalHeight: number): void => {
    const clampedFill = Math.max(0, fillPx);
    currentMobileFillPx = clampedFill;
    if (!mobileSpineFill) return;
    const ratio = totalHeight > 0 ? Math.max(0, Math.min(1, clampedFill / totalHeight)) : 0;
    mobileSpineFill.style.transform = `scaleY(${ratio.toFixed(4)})`;
  };

  const computeFinalMobileFillPx = (openIdx: number): number => {
    if (openIdx <= 0 || !careerSpine) return 0;
    const firstDot = spineItems[0]?.querySelector<HTMLElement>('.spine-node');
    const targetDot = spineItems[openIdx]?.querySelector<HTMLElement>('.spine-node');
    if (!firstDot || !targetDot) return 0;

    const spineRect = careerSpine.getBoundingClientRect();
    const firstRect = firstDot.getBoundingClientRect();
    const targetRect = targetDot.getBoundingClientRect();

    const firstCy = firstRect.top + firstRect.height / 2 - spineRect.top;
    const targetCy = targetRect.top + targetRect.height / 2 - spineRect.top;

    let collapsingAbove = 0;
    for (let i = 0; i < openIdx; i += 1) {
      collapsingAbove += spineCollapses[i]?.getBoundingClientRect().height ?? 0;
    }

    return Math.max(0, targetCy - firstCy - collapsingAbove);
  };

  const syncMobileSpine = (): void => {
    if (isStickyMode || listMode) return;
    const geom = measureMobileSpineTrack();
    if (!geom) return;

    if (mobileOpenIndex < 0) {
      applyMobileFillPx(0, geom.totalHeight);
      return;
    }

    const activeDot = spineItems[mobileOpenIndex]?.querySelector<HTMLElement>('.spine-node');
    if (!activeDot || !careerSpine) return;
    const spineRect = careerSpine.getBoundingClientRect();
    const activeRect = activeDot.getBoundingClientRect();
    const activeCy = activeRect.top + activeRect.height / 2 - spineRect.top;
    applyMobileFillPx(Math.max(0, activeCy - geom.firstCy), geom.totalHeight);
  };

  const stepMobileSpineAnim = (ts: number): void => {
    mobileSpineRafId = null;
    const anim = mobileSpineAnim;
    if (!anim || isStickyMode || listMode) {
      mobileSpineAnim = null;
      return;
    }

    const rawT = Math.min(1, Math.max(0, (ts - anim.startTs) / anim.duration));
    const easedT = easeOutCubic(rawT);
    const nextFillPx = anim.startFillPx + (anim.endFillPx - anim.startFillPx) * easedT;

    const geom = measureMobileSpineTrack();
    if (geom) applyMobileFillPx(nextFillPx, geom.totalHeight);

    if (rawT < 1) {
      mobileSpineRafId = window.requestAnimationFrame(stepMobileSpineAnim);
    } else {
      mobileSpineAnim = null;
      syncMobileSpine();
    }
  };

  const applyMobileAccordionState = (openIdx: number, animate = false): void => {
    const isInteractiveMobile = !isStickyMode && !listMode;
    const shouldAnimate = animate && isInteractiveMobile && !reducedMotionMQ.matches;

    let startFillPx = 0;
    let endFillPx = 0;
    if (shouldAnimate) {
      startFillPx = currentMobileFillPx;
      endFillPx = computeFinalMobileFillPx(openIdx);
    }

    spineItems.forEach((item, i) => {
      const on = openIdx >= 0 && i === openIdx;
      item.classList.toggle('is-open', on);
      item.dataset.spineState =
        openIdx < 0 ? 'upcoming' : on ? 'active' : i < openIdx ? 'past' : 'upcoming';
      const card = item.querySelector<HTMLElement>('.list-card');
      card?.classList.toggle('is-active', on);
    });

    spineTriggers.forEach((trigger, i) => {
      trigger.setAttribute('aria-expanded', String(listMode || (openIdx >= 0 && i === openIdx)));
    });

    spineCollapses.forEach((panel, i) => {
      if (!panel) return;
      panel.inert = isInteractiveMobile && (openIdx < 0 || i !== openIdx);
    });

    stopMobileSpineAnim();
    if (mobileSyncTimer !== 0) {
      window.clearTimeout(mobileSyncTimer);
      mobileSyncTimer = 0;
    }

    if (shouldAnimate) {
      mobileSpineAnim = {
        startTs: performance.now(),
        duration: ACCORDION_TRANSITION_MS,
        startFillPx,
        endFillPx,
      };
      mobileSpineRafId = window.requestAnimationFrame(stepMobileSpineAnim);
      mobileSyncTimer = window.setTimeout(() => {
        mobileSyncTimer = 0;
        if (mobileSpineAnim === null) syncMobileSpine();
      }, ACCORDION_SETTLE_MS + 40);
    } else if (isInteractiveMobile) {
      syncMobileSpine();
      window.requestAnimationFrame(syncMobileSpine);
    }
  };

  const selectMobileIndex = (rawIdx: number): void => {
    if (isStickyMode || listMode) return;
    const idx = clampIndex(rawIdx);
    playSwitchClick?.();

    if (idx === mobileOpenIndex) {
      mobileOpenIndex = -1;
      if (anchorTimer !== 0) {
        window.clearTimeout(anchorTimer);
        anchorTimer = 0;
      }
      applyMobileAccordionState(-1, true);
      return;
    }

    mobileOpenIndex = idx;
    activeIndex = idx;
    applyDesktopState(idx);
    applyMobileAccordionState(idx, true);
    updateControls(idx);
    announce(idx, true);

    if (anchorTimer !== 0) window.clearTimeout(anchorTimer);
    const delay = reducedMotionMQ.matches ? 0 : ACCORDION_SETTLE_MS;
    anchorTimer = window.setTimeout(() => {
      anchorTimer = 0;
      const targetItem = spineItems[idx];
      if (!targetItem) return;
      const safeTop = getNavHeight() + 14;
      const rect = targetItem.getBoundingClientRect();
      if (rect.top < safeTop || rect.top > window.innerHeight * 0.65) {
        const destY = Math.max(0, window.scrollY + rect.top - safeTop);
        window.scrollTo({
          top: destY,
          behavior: reducedMotionMQ.matches ? 'instant' : 'smooth',
        });
      }
      syncMobileSpine();
    }, delay);
  };

  /* =========================================================================
     SHARED FRAME, SCROLL & PROGRAMMATIC MOTION
     ========================================================================= */
  const renderEntranceScale = (scale: number): void => {
    if (!stageZoomEl || Math.abs(scale - lastEntranceScale) < 0.0004) return;
    lastEntranceScale = scale;
    stageZoomEl.style.transform = reducedMotionMQ.matches ? 'none' : `scale(${scale.toFixed(4)})`;
  };

  const clearInlineStyles = (): void => {
    timelineCards.forEach((card, i) => {
      card.removeAttribute('style');
      timelineShadows[i]?.removeAttribute('style');
    });
    railProgressTrack?.removeAttribute('style');
    timelineRailProgress?.removeAttribute('style');
    stageZoomEl?.removeAttribute('style');
    mobileSpineTrack?.removeAttribute('style');
    mobileSpineFill?.removeAttribute('style');
  };

  const renderFrame = (progress: number, entranceScale: number, direct = false): void => {
    const eased = direct ? clampProgress(progress) : computeEased(progress);
    const visualIdx =
      lockedTargetIdx !== null
        ? lockedTargetIdx
        : Math.min(lastIndex, Math.max(0, Math.round(eased)));

    renderEntranceScale(entranceScale);
    renderTimelineTransforms(progress, direct);
    applyDesktopState(visualIdx);

    if (visualIdx !== activeIndex) {
      updateControls(visualIdx);
    }
  };

  const clearLock = (): void => {
    lockedTargetIdx = null;
  };

  const cancelProgrammaticAnim = (): void => {
    if (progAnim === null) return;
    progAnim = null;
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    clearLock();
    lastScrollY = window.scrollY;
  };

  const stepProgrammatic = (timestamp: number): void => {
    rafId = null;
    const anim = progAnim;
    if (!anim || !isStickyMode) return;

    const rawT = Math.min(1, Math.max(0, (timestamp - anim.startTs) / anim.duration));
    const easedT = easeInOutCubic(rawT);

    currentProgress = anim.startProgress + (anim.endProgress - anim.startProgress) * easedT;
    targetProgress = currentProgress;

    const nextY = anim.startScrollY + (anim.endScrollY - anim.startScrollY) * easedT;
    window.scrollTo({ top: nextY, behavior: 'instant' });
    lastScrollY = window.scrollY;

    renderFrame(currentProgress, currentEntranceScale, true);

    if (rawT < 1) {
      rafId = window.requestAnimationFrame(stepProgrammatic);
    } else {
      const endP = anim.endProgress;
      progAnim = null;
      currentProgress = endP;
      targetProgress = endP;
      lastScrollY = window.scrollY;
      clearLock();
      renderFrame(endP, currentEntranceScale, true);
    }
  };

  const tick = (timestamp: number): void => {
    rafId = null;
    if (!isStickyMode) return;

    const dt = lastFrameTs > 0 ? Math.min(64, timestamp - lastFrameTs) : FRAME_MS;
    lastFrameTs = timestamp;

    const alpha = 1 - Math.pow(1 - LERP, dt / FRAME_MS);
    currentProgress += (targetProgress - currentProgress) * alpha;
    currentEntranceScale += (targetEntranceScale - currentEntranceScale) * alpha;

    const settledP = Math.abs(targetProgress - currentProgress) < SETTLE_EPS;
    const settledS = Math.abs(targetEntranceScale - currentEntranceScale) < SETTLE_EPS;
    if (settledP) currentProgress = targetProgress;
    if (settledS) currentEntranceScale = targetEntranceScale;

    renderFrame(currentProgress, currentEntranceScale);

    if (!settledP || !settledS) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      lastFrameTs = 0;
      scheduleSnap();
    }
  };

  const requestRender = (): void => {
    if (!isStickyMode) return;
    if (reducedMotionMQ.matches) {
      currentProgress = targetProgress;
      currentEntranceScale = 1;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastFrameTs = 0;
      renderFrame(currentProgress, 1);
      return;
    }
    if (rafId === null) rafId = window.requestAnimationFrame(tick);
  };

  const computeScrollTargets = (): { progress: number; scale: number } => {
    const startY = getExpStartY();
    const progress =
      stepPx > 0 ? clampProgress((window.scrollY - startY - edgeBuffer) / stepPx) : 0;

    if (reducedMotionMQ.matches) {
      return { progress, scale: 1 };
    }

    const navHeight = getNavHeight();
    const rect = expSection.getBoundingClientRect();
    const approachSpan = Math.max(220, window.innerHeight * 0.45);
    const distToPin = Math.max(0, rect.top - navHeight);
    const enterT = 1 - Math.min(1, distToPin / approachSpan);
    const scale = 0.96 + 0.04 * easeOutCubic(enterT);

    return { progress, scale };
  };

  const scrollYForIndex = (idx: number): number => {
    const clamped = clampIndex(idx);
    const offset = clamped < lastIndex ? PLATEAU * 0.4 : 0;
    return Math.max(0, getExpStartY() + edgeBuffer + (clamped + offset) * stepPx);
  };

  const snapToNearest = (): void => {
    idleTimer = 0;
    if (
      !isStickyMode ||
      isTouching ||
      isScrolling ||
      progAnim !== null ||
      lockedTargetIdx !== null ||
      currentProgress !== targetProgress ||
      reducedMotionMQ.matches
    ) {
      return;
    }

    const navHeight = getNavHeight();
    const rect = expSection.getBoundingClientRect();
    if (rect.top > navHeight + 8 || rect.bottom < window.innerHeight - 16) return;

    const base = Math.floor(targetProgress);
    const frac = targetProgress - base;
    if (frac <= PLATEAU || frac >= 0.98) {
      announce(activeIndex);
      return;
    }

    const targetIdx = scrollingDown
      ? frac >= SNAP_THRESHOLD
        ? base + 1
        : base
      : frac <= 1 - SNAP_THRESHOLD
        ? base
        : base + 1;
    const clamped = clampIndex(targetIdx);
    const desiredP = clamped + (clamped < lastIndex ? PLATEAU * 0.4 : 0);
    if (Math.abs(desiredP - targetProgress) < 0.03) {
      announce(activeIndex);
      return;
    }

    targetProgress = desiredP;
    window.scrollTo({ top: scrollYForIndex(clamped), behavior: 'smooth' });
  };

  const scheduleSnap = (): void => {
    if (idleTimer !== 0) window.clearTimeout(idleTimer);
    idleTimer = window.setTimeout(snapToNearest, SNAP_IDLE_MS);
  };

  const selectIndex = (rawIdx: number, userInitiated = false): void => {
    if (!isStickyMode) {
      selectMobileIndex(rawIdx);
      return;
    }

    const idx = clampIndex(rawIdx);
    if (userInitiated && idx !== activeIndex) {
      playSwitchClick?.();
    }

    if (idleTimer !== 0) {
      window.clearTimeout(idleTimer);
      idleTimer = 0;
    }
    cancelProgrammaticAnim();
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastFrameTs = 0;

    const endScrollY = scrollYForIndex(idx);
    const endProgress = idx;
    lockedTargetIdx = idx;

    applyDesktopState(idx);
    updateControls(idx);
    if (userInitiated) announce(idx, true);

    if (reducedMotionMQ.matches) {
      window.scrollTo({ top: endScrollY, behavior: 'instant' });
      lastScrollY = window.scrollY;
      currentProgress = endProgress;
      targetProgress = endProgress;
      currentEntranceScale = 1;
      clearLock();
      renderFrame(endProgress, 1, true);
      return;
    }

    const startScrollY = window.scrollY;
    const distance = Math.abs(endProgress - currentProgress);
    const duration = Math.min(520, Math.round(300 + distance * 55));

    progAnim = {
      startTs: performance.now(),
      duration,
      startProgress: currentProgress,
      endProgress,
      startScrollY,
      endScrollY,
    };
    rafId = window.requestAnimationFrame(stepProgrammatic);
  };

  const checkOverflow = (): boolean => {
    if (window.innerWidth < DESKTOP_MIN_WIDTH) return false;
    const body = expSection.querySelector<HTMLElement>(
      '.timeline-card.is-active [data-fit-body="timeline"]',
    );
    if (body && body.clientHeight > 0 && body.scrollHeight > body.clientHeight + 2) return true;
    if (
      timelineRail &&
      timelineGrid &&
      timelineGrid.clientHeight > 0 &&
      timelineRail.scrollHeight > timelineGrid.clientHeight + 8
    ) {
      return true;
    }
    return false;
  };

  const syncLayout = (): void => {
    cancelProgrammaticAnim();
    stopMobileSpineAnim();
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (idleTimer !== 0) {
      window.clearTimeout(idleTimer);
      idleTimer = 0;
    }
    if (mobileSyncTimer !== 0) {
      window.clearTimeout(mobileSyncTimer);
      mobileSyncTimer = 0;
    }
    if (anchorTimer !== 0) {
      window.clearTimeout(anchorTimer);
      anchorTimer = 0;
    }
    clearLock();
    lastFrameTs = 0;
    lastEntranceScale = -1;

    listMode = false;
    expSection.classList.remove('is-list');

    const wasSticky = isStickyMode;
    const canBeSticky = window.innerWidth >= DESKTOP_MIN_WIDTH;
    isStickyMode = canBeSticky;
    expSection.dataset.stickyActive = String(isStickyMode);

    if (wasSticky && !isStickyMode) {
      mobileOpenIndex = activeIndex;
    }

    if (!isStickyMode) {
      expSection.style.height = '';
      clearInlineStyles();
      applyDesktopState(activeIndex);
      applyMobileAccordionState(mobileOpenIndex);
      updateControls(activeIndex);
      return;
    }

    const navHeight = getNavHeight();
    const stickyHeight = expSticky.offsetHeight || window.innerHeight - navHeight;
    const winHeight = stickyHeight + navHeight;

    stepPx = Math.max(220, Math.round(winHeight * STEP_VH));
    edgeBuffer = Math.round(Math.min(EDGE_BUFFER_MAX, winHeight * 0.06));
    sectionHeight = Math.round(stickyHeight + stepPx * lastIndex + edgeBuffer * 2);

    expSection.style.height = `${sectionHeight}px`;
    applyDesktopState(activeIndex);

    if (checkOverflow()) {
      listMode = true;
      isStickyMode = false;
      expSection.classList.add('is-list');
      expSection.dataset.stickyActive = 'false';
      expSection.style.height = '';
      clearInlineStyles();
      applyMobileAccordionState(mobileOpenIndex);
      return;
    }

    applyMobileAccordionState(mobileOpenIndex);
    const targets = computeScrollTargets();
    targetProgress = targets.progress;
    currentProgress = targetProgress;
    targetEntranceScale = targets.scale;
    currentEntranceScale = targetEntranceScale;
    renderFrame(currentProgress, currentEntranceScale);
    syncDesktopSpine();
  };

  const onScroll = (): void => {
    if (!isStickyMode || progAnim !== null || listMode) return;
    const scrollY = window.scrollY;
    const jumped = Math.abs(scrollY - lastScrollY) > window.innerHeight * JUMP_SCREENS;
    if (scrollY !== lastScrollY) {
      isScrolling = HAS_SCROLL_END;
      scrollingDown = scrollY > lastScrollY;
      lastScrollY = scrollY;
    }

    const targets = computeScrollTargets();
    targetProgress = targets.progress;
    targetEntranceScale = targets.scale;

    if (reducedMotionMQ.matches || jumped) {
      clearLock();
      currentProgress = targetProgress;
      currentEntranceScale = targets.scale;
      renderFrame(currentProgress, currentEntranceScale);
      scheduleSnap();
      return;
    }

    requestRender();
    scheduleSnap();
  };

  // Desktop rail listeners
  timelineTabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => selectIndex(idx, true));
    tab.addEventListener('keydown', (event) => {
      const target = {
        ArrowUp: clampIndex(idx - 1),
        ArrowLeft: clampIndex(idx - 1),
        ArrowDown: clampIndex(idx + 1),
        ArrowRight: clampIndex(idx + 1),
        Home: 0,
        End: lastIndex,
      }[event.key];
      if (target === undefined || event.ctrlKey || event.metaKey || event.altKey) return;

      event.preventDefault();
      timelineTabs[target]?.focus({ preventScroll: true });
      selectIndex(target, true);
    });
  });

  // Mobile unified spine accordion listeners
  spineTriggers.forEach((trigger, idx) => {
    trigger.addEventListener('click', () => selectMobileIndex(idx));
    trigger.addEventListener('keydown', (event) => {
      const target = {
        ArrowUp: clampIndex(idx - 1),
        ArrowDown: clampIndex(idx + 1),
        Home: 0,
        End: lastIndex,
      }[event.key];
      if (target === undefined || event.ctrlKey || event.metaKey || event.altKey) return;

      event.preventDefault();
      spineTriggers[target]?.focus({ preventScroll: true });
    });
  });

  spineCollapses.forEach((collapse) => {
    collapse?.addEventListener('transitionend', (event) => {
      if (event.propertyName === 'grid-template-rows' && mobileSpineAnim === null) {
        syncMobileSpine();
      }
    });
  });

  expPrevBtn?.addEventListener('click', () => selectIndex(activeIndex - 1, true));
  expNextBtn?.addEventListener('click', () => selectIndex(activeIndex + 1, true));

  const onWheel = (): void => {
    if (progAnim !== null) cancelProgrammaticAnim();
  };

  const onTouch = (event: TouchEvent): void => {
    isTouching = event.touches.length > 0;
    if (isTouching && progAnim !== null) cancelProgrammaticAnim();
    if (!isTouching && isStickyMode) scheduleSnap();
  };

  let resizeRafId: number | null = null;
  const onResize = (): void => {
    if (resizeRafId !== null) return;
    resizeRafId = window.requestAnimationFrame(() => {
      resizeRafId = null;
      syncLayout();
    });
  };

  window.addEventListener('wheel', onWheel, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('scrollend', () => {
    isScrolling = false;
    if (progAnim !== null) return;
    clearLock();
    if (isStickyMode) scheduleSnap();
  });
  window.addEventListener('touchstart', onTouch, { passive: true });
  window.addEventListener('touchend', onTouch, { passive: true });
  window.addEventListener('touchcancel', onTouch, { passive: true });
  window.addEventListener('resize', onResize);
  window.addEventListener('load', syncLayout);
  reducedMotionMQ.addEventListener('change', syncLayout);

  if (document.fonts?.ready) {
    void document.fonts.ready.then(syncLayout);
  }

  syncLayout();
}
