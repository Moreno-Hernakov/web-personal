let toastTimer: number | null = null;

export function showToast(msg: string): void {
  const toastEl = document.getElementById('toast');
  if (!toastEl) return;

  toastEl.textContent = msg;
  toastEl.classList.add('is-show');

  if (toastTimer !== null) {
    window.clearTimeout(toastTimer);
  }
  toastTimer = window.setTimeout(() => {
    toastEl.classList.remove('is-show');
    toastTimer = null;
  }, 2500);
}
