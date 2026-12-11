(() => {
  'use strict';
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const motion = root.classList.contains('motion'); // false si se pide "reducir movimiento"

  /* ---------- Año del pie ---------- */
  const year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Mapa (solo carga Google Maps tras aceptar) ---------- */
  const mapPreview = $('#mapPreview');
  const mapConsent = $('#mapConsent');
  $('#loadMap')?.addEventListener('click', () => {
    if (!mapPreview || mapPreview.querySelector('iframe')) return;
    const frame = document.createElement('iframe');
    frame.title = 'Mapa interactivo de Luna & Latte en Ciudad Lineal, Madrid';
    frame.loading = 'eager';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.allowFullscreen = true;
    frame.src = 'https://maps.google.com/maps?q=Luna%20%26%20Latte%2C%20Calle%20Torrecilla%20del%20Puerto%205%2C%2028043%20Madrid&z=16&output=embed';
    mapPreview.append(frame);
    mapConsent?.remove();
  });
  $('#declineMap')?.addEventListener('click', () => mapConsent?.remove());

  /* ---------- Marca el día de hoy en el horario (hora de Madrid) ---------- */
  try {
    const wd = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'Europe/Madrid' }).format(new Date());
    const today = { Sun: '0', Mon: '1', Tue: '2', Wed: '3', Thu: '4', Fri: '5', Sat: '6' }[wd];
    $$('.hours [data-day]').forEach((row) => {
      if (row.dataset.day.split(' ').includes(today)) row.classList.add('is-today');
    });
  } catch (e) { /* sin Intl: no se marca el día */ }

  /* ---------- Menú móvil ---------- */
  const toggle = $('.menu-toggle');
  const setMenu = (open) => {
    root.classList.toggle('is-menu-open', open);
    toggle?.setAttribute('aria-expanded', String(open));
    toggle?.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  };
  toggle?.addEventListener('click', () => setMenu(!root.classList.contains('is-menu-open')));
  $$('#menu a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  addEventListener('resize', () => { if (innerWidth > 820) setMenu(false); });

  /* Con "reducir movimiento" la web queda estática y solo hace lo anterior */
  if (!motion) return;

  /* ---------- Intro ---------- */
  const loader = $('#loader');
  let seen = false;
  try { seen = sessionStorage.getItem('ll-intro') === '1'; } catch (e) { /* ignorar */ }
  const ready = () => root.classList.add('is-ready');
  if (!loader || seen) {
    loader?.remove();
    requestAnimationFrame(() => requestAnimationFrame(ready));
  } else {
    root.classList.add('is-loading');
    setTimeout(() => {
      loader.classList.add('is-done');
      root.classList.remove('is-loading');
      ready();
      try { sessionStorage.setItem('ll-intro', '1'); } catch (e) { /* ignorar */ }
    }, 2100);
    setTimeout(() => loader.remove(), 3500);
  }

  /* ---------- Revelados al entrar en pantalla (una sola vez) ---------- */
  const STAGGER = [0, 50, 90, 125, 155, 180, 200];
  $$('[data-stagger]').forEach((group) => {
    $$('[data-reveal]', group).forEach((el, i) => el.style.setProperty('--d', `${STAGGER[Math.min(i, STAGGER.length - 1)]}ms`));
  });
  const revealables = $$('[data-reveal], .shutter, .reveal-lines');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        obs.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -80px 0px', threshold: 0 });
    revealables.forEach((el) => io.observe(el));
  } else {
    revealables.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------- Texto que se ilumina palabra a palabra ---------- */
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const wordGroups = $$('[data-words]').map((el) => {
    const text = el.textContent.trim().replace(/\s+/g, ' ');
    el.innerHTML = `<span class="sr-only">${esc(text)}</span><span aria-hidden="true">${text.split(' ').map((w) => `<span class="w">${esc(w)}</span>`).join(' ')}</span>`;
    return { el, words: $$('.w', el) };
  });

  /* ---------- Recorrido horizontal de "El lugar" ---------- */
  const hs = $('.hscroll');
  const track = hs && $('.htrack', hs);
  const hbar = hs && $('.hprogress span', hs);
  let hsOn = false;
  let hsDist = 0;
  const layoutH = () => {
    if (!hs) return;
    const on = innerWidth >= 901;
    if (on !== hsOn) {
      hsOn = on;
      hs.classList.toggle('hs-on', on);
      if (!on) { track.style.transform = ''; hs.style.height = ''; }
    }
    if (on) {
      hsDist = Math.max(0, track.offsetWidth - innerWidth);
      hs.style.height = `${hsDist + innerHeight}px`;
    }
  };

  /* ---------- Efectos ligados al scroll (scroll nativo, sin secuestrar la rueda) ---------- */
  const progress = $('.progress');
  const header = $('.topbar');
  const heroCopy = $('.hero-copy');
  const parallax = $$('[data-parallax]').map((img) => ({
    img, wrap: img.parentElement, speed: parseFloat(img.dataset.parallax) || 0.1, axis: img.dataset.axis || 'y'
  }));
  let lastHeaderY = scrollY;

  const update = () => {
    const y = scrollY;
    const max = Math.max(0, root.scrollHeight - innerHeight);
    root.classList.toggle('is-scrolled', y > 60);
    if (progress) progress.style.transform = `scaleX(${max ? clamp(y / max, 0, 1) : 0})`;

    // Cabecera: se oculta al bajar, vuelve al subir
    if (header) {
      header.classList.toggle('is-solid', y > 40);
      const dy = y - lastHeaderY;
      if (Math.abs(dy) > 6) {
        header.classList.toggle('is-hidden', dy > 0 && y > 260 && !root.classList.contains('is-menu-open'));
        lastHeaderY = y;
      }
    }

    // Hero: el texto se desliza más lento que la página
    if (heroCopy) heroCopy.style.transform = innerWidth > 900 && y < innerHeight * 1.3 ? `translate3d(0, ${(y * 0.12).toFixed(1)}px, 0)` : '';

    // Recorrido horizontal
    if (hsOn) {
      const r = hs.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, hs.offsetHeight - innerHeight), 0, 1);
      track.style.transform = `translate3d(${(-hsDist * p).toFixed(1)}px, 0, 0)`;
      if (hbar) hbar.style.transform = `scaleX(${p})`;
    }

    // Paralaje de imágenes
    parallax.forEach(({ img, wrap, speed, axis }) => {
      const r = wrap.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200 || r.right < -200 || r.left > innerWidth + 200) return;
      if (axis === 'x' && hsOn) {
        const off = clamp((r.left + r.width / 2 - innerWidth / 2) * -speed, -r.width * 0.07, r.width * 0.07);
        img.style.transform = `translate3d(${off.toFixed(1)}px, 0, 0)`;
      } else {
        const sp = axis === 'x' ? 0.08 : speed;
        const off = clamp((r.top + r.height / 2 - innerHeight / 2) * -sp, -r.height * 0.07, r.height * 0.07);
        img.style.transform = `translate3d(0, ${off.toFixed(1)}px, 0)`;
      }
    });

    // Palabras que se iluminan
    wordGroups.forEach(({ el, words }) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const p = clamp((innerHeight * 0.9 - r.top) / (innerHeight * 0.5 + r.height * 0.2), 0, 1);
      const n = Math.ceil(p * words.length);
      words.forEach((w, i) => w.classList.toggle('on', i < n));
    });
  };

  // Solo se trabaja cuando hay scroll: nada corre en bucle con la página quieta
  let ticking = false;
  const requestUpdate = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; update(); });
  };
  addEventListener('scroll', requestUpdate, { passive: true });

  const relayout = () => { layoutH(); requestUpdate(); };
  addEventListener('resize', relayout);
  addEventListener('load', relayout);
  document.fonts?.ready.then(relayout);
  layoutH();
  update();
})();
