import { EXPERIENCES } from '../data/portfolio';
import { initAudio } from '../lib/audio';
import { initBgm } from '../lib/bgm';
import { initConfetti } from '../lib/confetti';
import { initExperienceCascade } from '../lib/experienceCascade';
import { initInteractions } from '../lib/interactions';
import { initProjects } from '../lib/projects';
import { initSectionJump } from '../lib/sectionJump';
import { initTheme } from '../lib/theme';

initTheme();
const audio = initAudio();
initBgm();
const confetti = initConfetti();
initExperienceCascade(EXPERIENCES, {
  playSwitchClick: audio.playSwitchClick,
});
initProjects();
initSectionJump();
initInteractions({
  playSwitchClick: audio.playSwitchClick,
  launchConfetti: confetti.launchConfetti,
});
