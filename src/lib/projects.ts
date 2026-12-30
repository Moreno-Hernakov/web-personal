/** Penanda posisi dan tombol carousel di ponsel. Usapannya sendiri murni scroll-snap CSS. */
function initCarousel(section: HTMLElement): void {
  const track = section.querySelector<HTMLElement>('[data-carousel]');
  const position = section.querySelector<HTMLElement>('[data-card-position]');
  if (!track || !position) return;

  const cards = Array.from(track.children) as HTMLElement[];
  const steps = Array.from(section.querySelectorAll<HTMLButtonElement>('[data-card-step]'));
  const reducedMotionMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  const last = cards.length - 1;

  const currentIndex = (): number => {
    // Kartu terakhir tidak selalu bisa menempel ke tepi kiri, jadi ujung kanan diperiksa sendiri
    if (track.scrollLeft > 0 && track.scrollLeft + track.clientWidth >= track.scrollWidth - 2) return last;
    const step = cards[1].offsetLeft - cards[0].offsetLeft;
    return step > 0 ? Math.min(last, Math.round(track.scrollLeft / step)) : 0;
  };

  const update = (): void => {
    const index = currentIndex();
    position.textContent = `${index + 1} / ${cards.length}`;
    steps.forEach((button) => {
      const target = index + Number(button.dataset.cardStep);
      button.setAttribute('aria-disabled', String(target < 0 || target > last));
    });
  };

  steps.forEach((button) => {
    button.addEventListener('click', () => {
      const target = cards[currentIndex() + Number(button.dataset.cardStep)];
      if (!target) return;
      track.scrollTo({
        left: target.offsetLeft - cards[0].offsetLeft,
        behavior: reducedMotionMQ.matches ? 'instant' : 'smooth',
      });
    });
  });

  track.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
}

/**
 * Section Proyek: pilihan tampilan Kartu/Daftar dan detail di <dialog>.
 * Fokus, Esc, dan elemen di belakang diurus <dialog> bawaan browser.
 */
export function initProjects(): void {
  const section = document.querySelector<HTMLElement>('[data-projects]');
  const dialog = document.getElementById('projectDialog');
  if (!section || !(dialog instanceof HTMLDialogElement)) return;

  const viewButtons = Array.from(section.querySelectorAll<HTMLButtonElement>('[data-set-view]'));
  const setView = (view: string | undefined): void => {
    section.dataset.view = view;
    viewButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.setView === view)));
  };

  viewButtons.forEach((button) => {
    button.addEventListener('click', () => setView(button.dataset.setView));
  });

  initCarousel(section);

  const details = Array.from(dialog.querySelectorAll<HTMLElement>('[data-project-detail]'));

  const showDetail = (id: string | undefined): HTMLElement | undefined => {
    const target = details.find((detail) => detail.dataset.projectDetail === id);
    if (!target) return undefined;
    details.forEach((detail) => {
      detail.hidden = detail !== target;
    });
    dialog.setAttribute('aria-labelledby', target.dataset.titleId ?? '');
    return target;
  };

  const resetScroll = (detail: HTMLElement): void => {
    detail.querySelector('.pd-scroll')?.scrollTo({ top: 0, behavior: 'instant' });
  };

  section.querySelectorAll<HTMLButtonElement>('[data-open-project]').forEach((button) => {
    button.addEventListener('click', () => {
      const detail = showDetail(button.dataset.openProject);
      if (!detail) return;
      dialog.showModal();
      resetScroll(detail);
      detail.querySelector<HTMLElement>('[data-close-project]')?.focus({ preventScroll: true });
    });
  });

  // Memblok teks lalu melepas mouse di luar juga memicu klik pada <dialog>;
  // tutup hanya kalau tekanannya memang dimulai di luar.
  let pressedOutside = false;
  dialog.addEventListener('pointerdown', (event) => {
    pressedOutside = event.target === dialog;
  });

  dialog.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    // Klik di luar isi jatuh ke elemen <dialog> itu sendiri
    if ((target === dialog && pressedOutside) || target.closest('[data-close-project]')) {
      dialog.close();
      return;
    }

    const step = target.closest<HTMLElement>('[data-go-project]');
    if (!step) return;
    const detail = showDetail(step.dataset.goProject);
    if (!detail) return;
    resetScroll(detail);
    // Tombol lama ikut tersembunyi, jadi fokus pindah ke tombol yang sama di detail baru
    detail
      .querySelector<HTMLElement>(`[data-go-project][data-dir="${step.dataset.dir}"]`)
      ?.focus({ preventScroll: true });
  });
}
