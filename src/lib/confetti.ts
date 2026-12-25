interface Particle {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  color: string;
  alpha: number;
}

const CONFETTI_COLORS = ['#4ADE80', '#FACC15', '#60A5FA', '#C084FC', '#FB923C', '#F472B6'];

export interface ConfettiController {
  launchConfetti: () => void;
}

export function initConfetti(): ConfettiController {
  const reducedMotionMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  const confettiCanvas = document.getElementById('confettiCanvas') as HTMLCanvasElement | null;
  const ctx = confettiCanvas ? confettiCanvas.getContext('2d') : null;

  let particles: Particle[] = [];
  let animId: number | null = null;

  const resizeCanvas = (): void => {
    if (!confettiCanvas) return;
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  };

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  const tickConfetti = (): void => {
    if (!ctx || !confettiCanvas) {
      animId = null;
      return;
    }

    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    particles = particles.filter((p) => p.y < confettiCanvas.height + 30 && p.alpha > 0.05);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08;
      p.rot += p.vr;
      if (p.y > confettiCanvas.height * 0.78) {
        p.alpha -= 0.025;
      }

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.strokeStyle = '#0E0E0E';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.strokeRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }

    if (particles.length > 0) {
      animId = window.requestAnimationFrame(tickConfetti);
    } else {
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      animId = null;
    }
  };

  const launchConfetti = (): void => {
    if (reducedMotionMQ.matches || !ctx || !confettiCanvas) return;

    for (let i = 0; i < 65; i++) {
      particles.push({
        x: Math.random() * confettiCanvas.width,
        y: -20 - Math.random() * 80,
        w: 8 + Math.random() * 6,
        h: 10 + Math.random() * 6,
        vx: (Math.random() - 0.5) * 6,
        vy: 3.5 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.25,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        alpha: 1,
      });
    }

    if (animId === null) {
      tickConfetti();
    }
  };

  return { launchConfetti };
}
