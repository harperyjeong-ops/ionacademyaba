// Activate each public route only after the corresponding handler passes its checks.
const ionRoutes = Object.freeze({
  consultation: 'https://script.google.com/macros/s/AKfycbzIzDpCyDyLQHSzsxSCR4h4zMbrMhR15yqFfB8hZjxCYneSkq6q10ImYUELX5d27EHp6Q/exec',
  hiring: 'https://script.google.com/macros/s/AKfycbzIzDpCyDyLQHSzsxSCR4h4zMbrMhR15yqFfB8hZjxCYneSkq6q10ImYUELX5d27EHp6Q/exec'
});
const ionLocal = ['localhost','127.0.0.1','[::1]'].includes(location.hostname) || location.protocol === 'file:';
const ionReady = kind => /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(ionRoutes[kind]);
document.querySelectorAll('a[data-application]').forEach(link => {
  const kind = link.dataset.application;
  if (ionLocal || ionReady(kind)) {
    link.href = 'application.html?form=' + kind + (document.documentElement.lang === 'ko' ? '&lang=ko' : '');
    link.removeAttribute('target');
  }
});
