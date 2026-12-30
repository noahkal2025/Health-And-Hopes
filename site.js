document.addEventListener('DOMContentLoaded', () => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* Keep internal links working when opened locally or from a deployed folder. */
  $$('a[href]').forEach(link => {
    const href = link.getAttribute('href');
    if (!href || !href.startsWith('/')) return;
    if (href === '/') {
      link.setAttribute('href', 'index.html');
    } else {
      const localHref = href.slice(1);
      link.setAttribute('href', localHref === '#gallery' ? 'index.html#gallery' : localHref);
    }
  });

  /* mobile menu */
  const burger = $('.hhmi-nav__burger'), panel = $('#hhmi-nav-panel');
  const setMenu = open => {
    if (!burger || !panel) return;
    burger.setAttribute('aria-expanded', open);
    burger.classList.toggle('open', open);
    panel.classList.toggle('hhmi-nav--open', open);
  };
  if (burger && panel) {
    burger.setAttribute('aria-expanded', 'false');
    burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  }

  /* services dropdown */
  const dropdowns = $$('.hhmi-nav__item--dropdown');
  const closeDropdowns = except => dropdowns.forEach(d => {
    if (d === except) return;
    d.classList.remove('open');
    const t = $('.hhmi-nav__dropdown-toggle', d); if (t) t.setAttribute('aria-expanded', 'false');
  });
  dropdowns.forEach(d => {
    const t = $('.hhmi-nav__dropdown-toggle', d);
    t.setAttribute('aria-expanded', 'false');
    t.addEventListener('click', e => {
      e.preventDefault();
      closeDropdowns(d);
      const open = d.classList.toggle('open');
      t.setAttribute('aria-expanded', open);
    });
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('.hhmi-nav__item--dropdown')) closeDropdowns();
    if (panel && panel.classList.contains('hhmi-nav--open') && !panel.contains(e.target) && !burger.contains(e.target)) setMenu(false);
  });

  /* expo dialog */
  const modal = $('#expo-modal'), openBtn = $('#expo-more-btn');
  let lastFocus = null;
  const closeModal = () => {
    if (!modal || modal.hidden) return;
    modal.hidden = true; modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (lastFocus) lastFocus.focus();
  };
  const openModal = () => {
    lastFocus = document.activeElement;
    modal.hidden = false; modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    const first = $('button, [href], input, select, textarea', modal); if (first) first.focus();
  };
  if (modal && openBtn) {
    openBtn.addEventListener('click', openModal);
    ['#expo-modal-close', '#expo-modal-close-secondary'].forEach(s => { const b = $(s); if (b) b.addEventListener('click', closeModal); });
    modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  }
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeModal(); closeDropdowns(); setMenu(false); }
    if (e.key === 'Tab' && modal && !modal.hidden) {
      const f = $$('button, [href], input, select, textarea', modal).filter(x => !x.disabled);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* accordion */
  $$('.accordion-header').forEach(h => {
    h.setAttribute('aria-expanded', 'false');
    h.addEventListener('click', () => {
      const item = h.closest('.accordion-item');
      const open = item.classList.toggle('open');
      h.setAttribute('aria-expanded', open);
    });
  });

  /* tabs */
  const tabs = $$('.tab-button');
  tabs.forEach(b => b.addEventListener('click', () => {
    tabs.forEach(x => x.classList.toggle('active', x === b));
    $$('.tab-content').forEach(c => c.classList.toggle('active', c.id === b.dataset.tab));
  }));

  /* contact form (home and contact page): success is shown only if the service accepts the message */
  const form = $('#contact-form'), msg = $('#form-success-message');
  if (form && msg) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      msg.className = '';
      const data = new FormData(form);
      data.append('_captcha', 'false');
      data.append('_template', 'table');
      data.append('subject', 'New message from Health and Hopes Medicare website');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.get('email'))) {
        msg.textContent = 'Please enter a valid email address';
        msg.className = 'show error';
        return;
      }
      const btn = $('button[type="submit"]', form), label = btn.textContent;
      btn.disabled = true; btn.textContent = 'Sending...';
      fetch('https://formsubmit.co/info@healthandhopesmedicare.com', { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        .then(r => r.json().then(j => ({ ok: r.ok, j })))
        .then(({ ok, j }) => {
          if (!ok || j.success === 'false' || j.success === false) throw new Error('rejected');
          msg.textContent = "Message sent successfully! We'll get back to you soon.";
          msg.className = 'show';
          form.reset();
          setTimeout(() => { msg.className = ''; }, 5000);
        })
        .catch(() => { msg.textContent = 'Message could not be sent. Please try again.'; msg.className = 'show error'; })
        .finally(() => { btn.disabled = false; btn.textContent = label; });
    });
  }
});
