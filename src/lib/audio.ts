interface WebkitWindow extends Window {
  webkitAudioContext?: typeof AudioContext;
}

export interface AudioController {
  playSwitchClick: () => void;
}

/**
 * Bunyi klik mekanikal prosedural (Web Audio API) untuk keycap R-E-N-O
 * dan tombol salin email. Tidak memakai aset audio eksternal.
 */
export function initAudio(): AudioController {
  let audioCtx: AudioContext | null = null;

  const playSwitchClick = (): void => {
    try {
      if (!audioCtx) {
        const AudioCtor = window.AudioContext ?? (window as WebkitWindow).webkitAudioContext;
        if (!AudioCtor) return;
        audioCtx = new AudioCtor();
      }
      if (audioCtx.state === 'suspended') {
        void audioCtx.resume();
      }
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(65, now + 0.048);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    } catch {
      // Abaikan jika Web Audio diblokir browser
    }
  };

  return { playSwitchClick };
}
