/* the book: arrow keys turn the page; the folio bar carries the targets */
(function () {
  const bar = document.querySelector('nav.book'); if (!bar) return;
  document.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target; if (t && (t.matches('input, textarea, select') || t.isContentEditable)) return;
    const href = e.key === 'ArrowRight' ? bar.dataset.next : e.key === 'ArrowLeft' ? bar.dataset.prev : '';
    if (href) { e.preventDefault(); location.href = href; }
  });
})();
