/* the book: arrow keys turn the page; the folio bar carries the targets; the turn direction travels with the
   navigation so the leaf folds the right way; a folded corner marks the turn */
(function () {
  const bar = document.querySelector('nav.book'); if (!bar) return;
  const file = u => { try { return new URL(u, location.href).pathname.split('/').pop() || 'index.html'; } catch { return ''; } };
  const here = file(location.href);
  // direction for the leaf: back when the destination is this page's previous page
  const dirTo = href => (bar.dataset.prev && file(href) === file(bar.dataset.prev)) ? 'back' : 'forward';
  const setTurn = d => { if (d === 'back') document.documentElement.dataset.turn = 'back'; else delete document.documentElement.dataset.turn; };
  document.addEventListener('click', e => { const a = e.target.closest('a[href]'); if (!a || a.origin !== location.origin) return; setTurn(dirTo(a.href)); }, true);
  window.addEventListener('pageswap', e => { if (e.activation && e.activation.entry) setTurn(dirTo(e.activation.entry.url)); });
  window.addEventListener('pagereveal', e => {
    if (!e.viewTransition || !navigation.activation || !navigation.activation.from) return;
    const from = file(navigation.activation.from.url);
    setTurn(bar.dataset.next && from === file(bar.dataset.next) ? 'back' : 'forward');
  });
  document.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target; if (t && (t.matches('input, textarea, select') || t.isContentEditable)) return;
    const href = e.key === 'ArrowRight' ? bar.dataset.next : e.key === 'ArrowLeft' ? bar.dataset.prev : '';
    if (href) { e.preventDefault(); setTurn(e.key === 'ArrowLeft' ? 'back' : 'forward'); location.href = href; }
  });
  if (bar.dataset.next) { const d = document.createElement('div'); d.className = 'dogear'; d.setAttribute('aria-hidden', 'true'); document.body.append(d); }
})();
