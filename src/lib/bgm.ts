/**
 * Controller Background Music (BGM) opsional.
 *
 * Prinsip:
 * - Default OFF pada setiap kunjungan baru (tidak ada autoplay, tidak membaca localStorage).
 * - File audio hanya diunduh saat user menekan tombol Play (elemen <audio> memakai preload="none").
 * - Fade-in halus ke volume 0.2 (~700ms) via requestAnimationFrame.
 * - Fade-out halus ke 0 (~300ms) sebelum pause.
 * - Rapid toggle aman: rAF sebelumnya selalu dibatalkan dan token generasi mencegah race condition.
 * - Error/blokir browser ditangani lewat audio.play().catch(...) tanpa uncaught error.
 * - Aman dipanggil ulang (astro:page-load) tanpa menggandakan event listener.
 */

import { BGM } from '../data/portfolio';
import { showToast } from './toast';

const TARGET_VOLUME = 0.2;
const FADE_IN_MS = 700;
const FADE_OUT_MS = 300;

interface BgmWindow extends Window {
  __bgmController?: BgmController;
  __bgmAudio?: HTMLAudioElement;
  __bgmClickBound?: boolean;
}

export interface BgmController {
  toggle: () => void;
  setOn: (on: boolean) => void;
  isOn: () => boolean;
  syncUI: () => void;
}

function getAudioElement(): HTMLAudioElement | null {
  const existing = document.getElementById(BGM.elementId);
  return existing instanceof HTMLAudioElement ? existing : null;
}

function createController(audio: HTMLAudioElement): BgmController {
  // State logis yang langsung mencerminkan niat user (untuk aria-pressed, ikon, Command Palette).
  let isOn = false;
  // Apakah playback benar-benar aktif (audio tidak paused).
  let playing = false;
  // Token generasi untuk membatalkan fade/async lama saat rapid toggle.
  let generation = 0;
  let rafId: number | null = null;

  const cancelFade = (): void => {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  const syncButtons = (): void => {
    const buttons = document.querySelectorAll<HTMLButtonElement>('[data-bgm-toggle]');
    buttons.forEach((button) => {
      button.setAttribute('aria-pressed', String(isOn));
      button.setAttribute('aria-label', isOn ? BGM.ariaOn : BGM.ariaOff);
      button.classList.toggle('is-on', isOn);
    });
  };

  const syncUI = (): void => {
    syncButtons();
  };

  const resetAudio = (): void => {
    cancelFade();
    playing = false;
    audio.pause();
    if (audio.readyState > 0) {
      audio.currentTime = 0;
    }
    audio.volume = 0;
  };

  const failToOff = (token: number): void => {
    // Abaikan kegagalan dari percobaan play yang sudah basi (sudah di-toggle ulang).
    if (token !== generation) return;
    isOn = false;
    resetAudio();
    syncButtons();
  };

  const runFadeIn = (token: number): void => {
    const start = performance.now();
    const from = audio.volume;
    const step = (now: number): void => {
      if (token !== generation) return;
      const elapsed = now - start;
      const t = Math.min(1, elapsed / FADE_IN_MS);
      // Ease-out cubic agar fade terasa lembut.
      const eased = 1 - Math.pow(1 - t, 3);
      audio.volume = Math.min(TARGET_VOLUME, from + (TARGET_VOLUME - from) * eased);
      if (t < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        rafId = null;
        audio.volume = TARGET_VOLUME;
      }
    };
    rafId = window.requestAnimationFrame(step);
  };

  const runFadeOut = (token: number, onDone: () => void): void => {
    const start = performance.now();
    const from = audio.volume;
    const step = (now: number): void => {
      if (token !== generation) return;
      const elapsed = now - start;
      const t = Math.min(1, elapsed / FADE_OUT_MS);
      const eased = t * t; // ease-in agar fade-out terasa natural.
      audio.volume = Math.max(0, from * (1 - eased));
      if (t < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        rafId = null;
        audio.volume = 0;
        onDone();
      }
    };
    rafId = window.requestAnimationFrame(step);
  };

  const turnOn = (): void => {
    cancelFade();
    const token = ++generation;
    isOn = true;
    syncButtons();

    // Mulai dari senyap agar fade-in benar-benar terdengar halus.
    audio.volume = 0;

    let playPromise: Promise<void> | undefined;
    try {
      playPromise = audio.play();
    } catch {
      failToOff(token);
      return;
    }

    if (playPromise === undefined) {
      // Browser lama yang tidak mengembalikan Promise dari play().
      playing = true;
      runFadeIn(token);
      showToast(BGM.toastOn);
      return;
    }

    void playPromise
      .then(() => {
        // Abaikan jika user sudah men-toggle OFF sebelum promise selesai.
        if (token !== generation || !isOn) return;
        playing = true;
        runFadeIn(token);
        showToast(BGM.toastOn);
      })
      .catch(() => {
        // Playback diblokir / gagal: kembalikan state ke OFF dengan aman.
        failToOff(token);
      });
  };

  const turnOff = (): void => {
    cancelFade();
    const token = ++generation;
    isOn = false;
    syncButtons();
    showToast(BGM.toastOff);

    // Belum benar-benar audible (masih loading / play pending): hentikan langsung.
    if (!playing) {
      resetAudio();
      return;
    }

    runFadeOut(token, () => {
      if (token !== generation) return;
      playing = false;
      audio.pause();
      if (audio.readyState > 0) {
        audio.currentTime = 0;
      }
    });
  };

  const setOn = (on: boolean): void => {
    if (on === isOn) {
      // Jika state sudah sesuai tapi audio belum berjalan (mis. play sempat diblokir), coba lagi.
      if (on && audio.paused) turnOn();
      return;
    }
    if (on) {
      turnOn();
    } else {
      turnOff();
    }
  };

  const toggle = (): void => {
    setOn(!isOn);
  };

  // Jika audio gagal di tengah pemutaran (mis. file hilang), samakan state ke OFF.
  audio.addEventListener('error', () => {
    if (!isOn) return;
    isOn = false;
    resetAudio();
    syncButtons();
  });

  syncButtons();

  return {
    toggle,
    setOn,
    isOn: () => isOn,
    syncUI,
  };
}

/**
 * Inisialisasi controller BGM secara idempoten.
 * Aman dipanggil berulang saat astro:page-load tanpa duplicate listener.
 */
export function initBgm(): BgmController | null {
  const audio = getAudioElement();
  if (!audio) return null;

  const w = window as BgmWindow;
  if (w.__bgmController && w.__bgmAudio === audio) {
    w.__bgmController.syncUI();
    return w.__bgmController;
  }

  const controller = createController(audio);
  w.__bgmController = controller;
  w.__bgmAudio = audio;

  // Satu delegated listener global untuk semua tombol toggle BGM (navbar, drawer, Command Palette).
  // Dipasang sekali saja; saat re-init, listener membaca controller terbaru dari window.
  if (!w.__bgmClickBound) {
    document.addEventListener('click', (event) => {
      const target =
        event.target instanceof Element ? event.target.closest<HTMLElement>('[data-bgm-toggle]') : null;
      if (!target) return;
      (window as BgmWindow).__bgmController?.toggle();
    });
    w.__bgmClickBound = true;
  }

  return controller;
}
