(() => {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Hero entrance: once, on load */
  const start = () => requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('ready')));
  if (document.readyState !== 'loading') start(); else document.addEventListener('DOMContentLoaded', start, { once: true });
  setTimeout(() => root.classList.add('ready'), 1200);

  /* Home masthead turns solid after the hero starts scrolling */
  const header = document.querySelector('.is-home .header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-solid', window.scrollY > 40);
      document.body.classList.toggle('past-hero', window.scrollY > window.innerHeight * 0.7);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* Count-up for the figures band (final values are already in the HTML) */
  const counters = [...document.querySelectorAll('[data-count]')];
  if (counters.length && !reduce) {
    const run = (el) => {
      const end = +el.dataset.count; const pre = el.dataset.prefix || ''; const suf = el.dataset.suffix || '';
      const t0 = performance.now(); const dur = 1400;
      const tick = (t) => {
        const k = Math.min(1, (t - t0) / dur); const e = 1 - Math.pow(1 - k, 4);
        el.textContent = pre + Math.round(end * e) + suf;
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    const cio = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { run(en.target); cio.unobserve(en.target); }
    }), { threshold: .6 });
    counters.forEach((el) => cio.observe(el));
  }

  /* Large photographs reveal once as they enter the view */
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length) {
    if (reduce || !('IntersectionObserver' in window)) reveals.forEach((el) => el.classList.add('is-in'));
    else {
      const rio = new IntersectionObserver((entries) => entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); rio.unobserve(en.target); }
      }), { rootMargin: '0px 0px -12% 0px' });
      reveals.forEach((el) => rio.observe(el));
    }
  }

  /* Home hero: field video from real project photos (not for reduced motion or data saver) */
  const video = document.querySelector('.hero__video');
  if (video) {
    const saveData = navigator.connection && navigator.connection.saveData;
    const btn = document.querySelector('.hero__pause');
    const wide = window.matchMedia('(min-width: 761px)').matches;
    if (!reduce && !saveData && wide) {
      video.src = video.dataset.src;
      video.addEventListener('playing', () => { video.classList.add('is-playing'); btn.hidden = false; }, { once: true });
      video.play().catch(() => {});
      btn.addEventListener('click', () => {
        const paused = btn.getAttribute('aria-pressed') === 'true';
        if (paused) { video.play(); btn.setAttribute('aria-pressed', 'false'); btn.querySelector('.hero__pause-txt').textContent = 'Pausar video'; }
        else { video.pause(); btn.setAttribute('aria-pressed', 'true'); btn.querySelector('.hero__pause-txt').textContent = 'Reproducir video'; }
      });
    }
  }

  /* Statement sequence: one line at a time while the section is pinned */
  document.querySelectorAll('[data-seq]').forEach((sec) => {
    if (reduce) return;
    sec.classList.add('is-live');
    const lines = [...sec.querySelectorAll('.seq__line')];
    const bar = sec.querySelector('.seq__bar span');
    let ticking = false;
    const update = () => {
      ticking = false;
      const r = sec.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / total));
      const i = Math.min(lines.length - 1, Math.floor(p * lines.length));
      lines.forEach((l, k) => l.classList.toggle('is-on', k === i));
      if (bar) bar.style.transform = `scaleX(${Math.max(0.04, p)})`;
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  });

  /* Clients marquee: pause / play */
  document.querySelectorAll('.marquee').forEach((m) => {
    const t = m.querySelector('.marquee__toggle');
    if (!t) return;
    if (reduce) { t.hidden = true; return; }
    t.addEventListener('click', () => {
      const paused = m.classList.toggle('is-paused');
      t.setAttribute('aria-pressed', String(paused));
      t.textContent = paused ? 'Reanudar' : 'Pausar';
    });
  });

  /* Mobile menu */
  const btn = document.querySelector('.menu-btn');
  const nav = document.getElementById('nav');
  if (btn && nav) {
    const isOpen = () => btn.getAttribute('aria-expanded') === 'true';
    const set = (open, restore = false) => {
      document.body.classList.toggle('menu-open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      if (open) nav.querySelector('a')?.focus();
      else if (restore) btn.focus();
    };
    btn.addEventListener('click', () => set(!isOpen()));
    document.addEventListener('keydown', (e) => {
      if (!isOpen()) return;
      if (e.key === 'Escape') { set(false, true); return; }
      if (e.key === 'Tab') {
        const items = [btn, ...nav.querySelectorAll('a')];
        const i = items.indexOf(document.activeElement);
        e.preventDefault();
        const next = i === -1 ? 0 : (i + (e.shiftKey ? -1 : 1) + items.length) % items.length;
        items[next].focus();
      }
    });
    nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => set(false)));
    window.matchMedia('(min-width: 961px)').addEventListener('change', () => set(false));
  }

  /* Dealt moment A: sticky photo that changes with each step */
  document.querySelectorAll('[data-steps]').forEach((wrap) => {
    const items = [...wrap.querySelectorAll('.steps__list li')];
    const imgs = [...wrap.querySelectorAll('.steps__media img')];
    const count = wrap.querySelector('.steps__count');
    const activate = (i) => {
      items.forEach((el, k) => el.classList.toggle('is-on', k === i));
      imgs.forEach((el, k) => el.classList.toggle('is-on', k === i));
      if (count) count.textContent = `${String(i + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
    };
    activate(0);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) activate(items.indexOf(en.target)); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    items.forEach((el) => io.observe(el));
  });

  /* Dealt moment B: statement whose words light up as you read */
  document.querySelectorAll('[data-light]').forEach((p) => {
    if (reduce) return;
    const words = p.textContent.trim().split(/\s+/);
    p.innerHTML = words.map((w) => `<span class="w">${w}</span>`).join(' ');
    const spans = [...p.querySelectorAll('.w')];
    let ticking = false;
    const update = () => {
      ticking = false;
      const r = p.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.4)));
      const lit = Math.round(progress * spans.length);
      spans.forEach((s, i) => s.classList.toggle('on', i < lit));
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  });

  /* Dealt moment C: work-type index swaps the photo in place */
  document.querySelectorAll('[data-worktypes]').forEach((wrap) => {
    const buttons = [...wrap.querySelectorAll('button[data-i]')];
    const imgs = [...wrap.querySelectorAll('.worktypes__stage img')];
    const show = (i) => {
      buttons.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
      imgs.forEach((im, k) => im.classList.toggle('is-on', k === i));
    };
    buttons.forEach((b, i) => {
      b.addEventListener('click', () => show(i));
      b.addEventListener('mouseenter', () => { if (window.matchMedia('(hover: hover)').matches) show(i); });
      b.addEventListener('focus', () => show(i));
    });
  });

  /* Quote form: composes the request for WhatsApp or e-mail */
  const form = document.getElementById('quote');
  if (form) {
    const status = form.querySelector('.form__status');
    const fields = ['nombre', 'empresa', 'correo', 'telefono', 'servicio', 'mensaje'];
    const validate = () => {
      let ok = true;
      form.querySelectorAll('[required]').forEach((el) => {
        const bad = el.type === 'checkbox' ? !el.checked : !el.value.trim() || (el.type === 'email' && !/^\S+@\S+\.\S+$/.test(el.value));
        el.setAttribute('aria-invalid', String(bad));
        if (bad && ok) { el.focus(); ok = false; }
      });
      return ok;
    };
    form.querySelectorAll('input, select, textarea').forEach((el) => el.addEventListener('input', () => {
      if (el.getAttribute('aria-invalid') === 'true') el.setAttribute('aria-invalid', 'false');
    }));
    const compose = () => {
      const v = Object.fromEntries(fields.map((f) => [f, (form.elements[f]?.value || '').trim()]));
      return [
        'Solicitud de cotización — SSG Roher, C.A.',
        '',
        `Nombre: ${v.nombre}`,
        v.empresa ? `Empresa: ${v.empresa}` : null,
        `Correo: ${v.correo}`,
        `Teléfono: ${v.telefono}`,
        v.servicio ? `Servicio de interés: ${v.servicio}` : null,
        '',
        v.mensaje,
      ].filter((x) => x !== null).join('\n');
    };
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const via = e.submitter?.value || 'whatsapp';
      status.classList.remove('is-error');
      if (!validate()) {
        status.textContent = 'Revise los campos marcados: faltan datos obligatorios.';
        status.classList.add('is-error');
        return;
      }
      if (form.elements.web && form.elements.web.value) return; // bot trap
      const text = compose();
      if (via === 'correo') {
        const subject = `Solicitud de cotización — ${form.elements.empresa.value.trim() || form.elements.nombre.value.trim()}`;
        window.location.href = `mailto:direccion@ssgroher.com?cc=ssgroher@gmail.com&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
        status.textContent = 'Abrimos su programa de correo con la solicitud lista. Solo falta presionar Enviar.';
      } else {
        window.open(`https://wa.me/584166819181?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
        status.textContent = 'Abrimos WhatsApp con su solicitud lista. Solo falta presionar Enviar.';
      }
    });
  }
})();
