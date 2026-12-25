import { EXPERIENCES } from '../data/portfolio';
import { initAudio } from '../lib/audio';
import { initBgm } from '../lib/bgm';
import { initClock } from '../lib/clock';
import { initConfetti } from '../lib/confetti';
import { initExperienceCascade } from '../lib/experienceCascade';
import { initInteractions } from '../lib/interactions';

initClock();
const audio = initAudio();
initBgm();
const confetti = initConfetti();
initExperienceCascade(EXPERIENCES);
initInteractions({
  playSwitchClick: audio.playSwitchClick,
  launchConfetti: confetti.launchConfetti,
});
