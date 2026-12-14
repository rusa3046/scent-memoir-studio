/* Scent Memoir Studio: the tasting menu's panels, the forms' error summary, the test-mode payment.
   The kit (assets/system.js) checks fields and writes the status line; this adds the summary at the
   top of the form and keeps the panel toggle plain. No motion here: the motion pass owns it. */
(function () {
  // leaving test mode: with a Stripe Payment Link the card mock becomes one ticket to Stripe's checkout; with a
  // Formspree endpoint the inquiry form posts there (the kit's form handler sends by fetch and shows data-sent)
  const cfg = window.SMS_CONFIG || {};
  if (cfg.STRIPE_PAYMENT_LINK) {
    document.querySelectorAll('a[href$="pay.html"], a[href="#pay"]').forEach(a => { a.href = cfg.STRIPE_PAYMENT_LINK; a.rel = 'noopener'; });
    const pay = document.querySelector('form[data-test-pay]');
    if (pay) {
      const box = document.createElement('div'); box.className = 'sheet pay-live';
      box.innerHTML = '<p class="t-lead">You pay $145 on Stripe\u2019s checkout page, then the questionnaire comes by email.</p><p><a class="btn btn--primary" rel="noopener" href="' + cfg.STRIPE_PAYMENT_LINK + '">Pay $145 on Stripe</a></p><p class="t-small">Card, Apple Pay or Google Pay. Your receipt comes from Stripe.</p>';
      pay.replaceWith(box);
      document.querySelectorAll('.pay-note, [data-test-copy]').forEach(el => el.remove());
      if (/\/test_/.test(cfg.STRIPE_PAYMENT_LINK)) { const n = document.createElement('p'); n.className = 'pay-note'; n.textContent = 'Test mode: Stripe\u2019s test checkout, no card is charged. Use 4242 4242 4242 4242.'; box.prepend(n); }
    }
  }
  const inq = document.querySelector('form[data-test-inquiry]');
  if (inq && cfg.FORMSPREE_ENDPOINT) {
    inq.dataset.endpoint = cfg.FORMSPREE_ENDPOINT;
    inq.dataset.sent = 'Your inquiry is in. I reply by email, usually within two days.';
    inq.dataset.failed = 'Not sent: the connection failed. Your words are still here; try again, or email scentmemoirstudio@gmail.com.';
    delete inq.dataset.testInquiry;
    const note = document.querySelector('#ask .pay-note'); if (note) note.remove();
    const after = inq.querySelector('[data-after-send]'); if (after) after.remove();
    document.querySelectorAll('[data-test-copy]').forEach(el => el.remove());
  }

  // the tasting menu: one panel open at a time; the row is a button with aria-expanded
  document.querySelectorAll('.menu').forEach(menu => {
    const rows = [...menu.querySelectorAll('.menu__row')];
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    // the slip opens over its measured height (motion 1); closes quicker; instant under reduced motion
    const open = (row, on) => {
      const panel = document.getElementById(row.getAttribute('aria-controls'));
      row.setAttribute('aria-expanded', on ? 'true' : 'false');
      if (!panel) return;
      if (still.matches || panel._busy === on) { panel.hidden = !on; panel.style.height = ''; panel.style.opacity = ''; return; }
      panel._busy = on;
      const done = () => { panel.removeEventListener('transitionend', done); panel._busy = null; panel.classList.remove('is-closing');
        if (on) { panel.style.height = ''; panel.style.opacity = ''; } else { panel.hidden = true; panel.style.height = ''; panel.style.opacity = ''; } };
      if (on) {
        panel.hidden = false; panel.style.height = '0px'; panel.style.opacity = '0';
        void panel.offsetHeight;
        panel.style.height = panel.scrollHeight + 'px'; panel.style.opacity = '1';
      } else {
        if (panel.hidden) { panel._busy = null; return; }
        panel.classList.add('is-closing');
        panel.style.height = panel.scrollHeight + 'px'; panel.style.opacity = '1';
        void panel.offsetHeight;
        panel.style.height = '0px'; panel.style.opacity = '0';
      }
      panel.addEventListener('transitionend', done);
      setTimeout(done, 320);
    };
    rows.forEach(row => row.addEventListener('click', () => {
      const on = row.getAttribute('aria-expanded') !== 'true';
      rows.forEach(r => open(r, false));
      open(row, on);
    }));
    // a link to #menu-<id> opens that row
    const fromHash = () => {
      const row = rows.find(r => '#' + r.getAttribute('aria-controls') === location.hash);
      if (row) { rows.forEach(r => open(r, false)); open(row, true); }
    };
    fromHash(); window.addEventListener('hashchange', fromHash);
  });

  // the inquiry page: #friends, #wedding or #gift preselects who it's for
  const sel = document.getElementById('f-for');
  const pick = () => { if (sel && /^#(friends|wedding|gift|wedding-va|corporate)$/.test(location.hash)) sel.value = location.hash.slice(1); };
  pick(); window.addEventListener('hashchange', pick);

  // forms: the summary at the top lists every field to fix and links to it; the kit marks the fields
  document.querySelectorAll('form.form').forEach(form => {
    const summary = form.querySelector('.form__summary');
    const list = summary && summary.querySelector('ul');
    const status = form.querySelector('[data-form-status]');
    const fields = [...form.elements].filter(el => el.matches('input, select, textarea') && !/^(hidden|submit|button|reset)$/.test(el.type));
    const labelOf = el => { const l = form.querySelector(`label[for="${el.id}"]`); return l ? l.textContent.trim() : el.name; };
    form.addEventListener('submit', e => {
      // the kit's own handler runs first (it was registered first) and sets aria-invalid; read it after
      setTimeout(() => {
        const bad = fields.filter(el => el.getAttribute('aria-invalid') === 'true');
        if (!summary) return;
        if (bad.length) {
          summary.hidden = false;
          summary.querySelector('p').textContent = bad.length === 1 ? 'One field needs a fix:' : `${bad.length} fields need a fix:`;
          list.innerHTML = '';
          bad.forEach(el => {
            const err = (el.getAttribute('aria-describedby') || '').split(/\s+/).map(id => document.getElementById(id)).find(x => x && x.classList.contains('field__error'));
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#' + el.id; a.textContent = labelOf(el) + (err && err.textContent ? ': ' + err.textContent.trim() : '');
            a.addEventListener('click', ev => { ev.preventDefault(); el.focus(); });
            li.append(a); list.append(li);
          });
          summary.focus();
        } else {
          summary.hidden = true; list.innerHTML = '';
        }
      }, 0);
      if (form.dataset.testInquiry !== undefined) {
        // test mode: the inquiry is written out for the owner's inbox; nothing is posted anywhere
        e.preventDefault();
        setTimeout(() => {
          const bad = fields.filter(el => el.getAttribute('aria-invalid') === 'true');
          if (bad.length || !status) return;
          const v = n => (form.elements[n] && form.elements[n].value || '').trim();
          const sel = form.elements['for']; const forText = sel && sel.selectedIndex > 0 ? sel.options[sel.selectedIndex].text : '';
          const lines = ['A tasting ' + forText.toLowerCase(), 'Name: ' + v('name'), 'Email: ' + v('email'), 'People: ' + v('headcount'), 'Date: ' + v('date')];
          if (v('message')) lines.push('', v('message'));
          const text = lines.join('\n');
          status.textContent = form.dataset.testInquiry;
          const out = form.querySelector('[data-after-send]'); const pre = form.querySelector('[data-inquiry-text]'); const mail = form.querySelector('[data-inquiry-mail]');
          if (pre) pre.textContent = text;
          if (mail) mail.href = 'mailto:scentmemoirstudio@gmail.com?subject=' + encodeURIComponent('A tasting ' + forText.toLowerCase()) + '&body=' + encodeURIComponent(text);
          if (out) out.hidden = false;
        }, 0);
      }
      if (form.dataset.testPay !== undefined) {
        // test mode: nothing is sent anywhere and nothing is charged
        e.preventDefault();
        setTimeout(() => {
          const bad = fields.filter(el => el.getAttribute('aria-invalid') === 'true');
          if (bad.length || !status) return;
          status.textContent = form.dataset.testPay || 'Test mode: nothing was charged.';
          const next = form.querySelector('[data-after-pay]');
          if (next) next.hidden = false;
        }, 0);
      }
    });
    fields.forEach(el => el.addEventListener('input', () => {
      if (!summary || summary.hidden) return;
      if (!fields.some(f => f.getAttribute('aria-invalid') === 'true')) { summary.hidden = true; list.innerHTML = ''; if (status) status.textContent = ''; }
    }));
  });
})();
