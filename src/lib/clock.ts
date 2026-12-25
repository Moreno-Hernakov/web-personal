export function initClock(): void {
  const clockEl = document.getElementById('wibClock');
  if (!clockEl) return;

  const formatter = (() => {
    try {
      return new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Jakarta',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      });
    } catch {
      return null;
    }
  })();

  const updateClock = (): void => {
    const now = new Date();
    if (formatter) {
      clockEl.textContent = formatter.format(now);
    } else {
      clockEl.textContent = now.toTimeString().slice(0, 8);
    }
  };

  updateClock();
  window.setInterval(updateClock, 1000);
}
