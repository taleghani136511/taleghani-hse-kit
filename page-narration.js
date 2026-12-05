'use strict';
(() => {
  const audio = document.getElementById('nuvexPageNarration');
  const button = document.querySelector('[data-page-voice-toggle]');
  const status = document.querySelector('[data-page-voice-status]');
  const restart = document.querySelector('[data-page-voice-restart]');
  const speed = document.querySelector('[data-page-voice-speed]');
  const autoplay = document.querySelector('[data-page-voice-autoplay]');
  if (!audio || !button) return;
  let preferredAutoplay = false;
  try { preferredAutoplay = localStorage.getItem('nuvex-page-narration-auto') === '1'; } catch (_) {}
  if (autoplay) autoplay.checked = preferredAutoplay;
  const update = () => {
    const playing = !audio.paused && !audio.ended;
    button.setAttribute('aria-pressed', String(playing));
    button.textContent = playing ? 'مکث راهنمای صوتی' : 'پخش راهنمای صوتی';
    button.setAttribute('aria-label', button.textContent);
    if (status) status.textContent = playing ? 'در حال توضیح همین صفحه…' : audio.ended ? 'توضیح تمام شد؛ می‌توانید دوباره بشنوید.' : 'توضیح فارسی مخصوص همین صفحه؛ بدون موسیقی.';
  };
  const play = async () => {
    try {
      if (audio.ended) audio.currentTime = 0;
      await audio.play();
    } catch (error) {
      update();
      if (status) status.textContent = error.name === 'NotAllowedError' ? 'برای شروع توضیح صوتی، دکمهٔ پخش را لمس کنید.' : 'پخش صدا ممکن نشد؛ متن کامل توضیح در همین بخش در دسترس است.';
    }
  };
  button.addEventListener('click', () => {
    if (audio.paused) void play(); else audio.pause();
  });
  restart?.addEventListener('click', () => {
    audio.currentTime = 0;
    void play();
  });
  speed?.addEventListener('change', () => {
    audio.playbackRate = Number(speed.value);
  });
  autoplay?.addEventListener('change', () => {
    try { localStorage.setItem('nuvex-page-narration-auto', autoplay.checked ? '1' : '0'); } catch (_) {}
  });
  ['play', 'pause', 'ended'].forEach(event => audio.addEventListener(event, update));
  audio.addEventListener('error', () => {
    update();
    if (status) status.textContent = 'فایل صوتی بارگذاری نشد؛ متن توضیح صفحه را پایین ببینید.';
  });
  window.addEventListener('pagehide', () => audio.pause());
  update();
  if (preferredAutoplay) void play();
})();
