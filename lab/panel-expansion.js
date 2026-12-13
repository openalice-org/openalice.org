// Expand the existing media element in-page: preserve prototype state and playback.
let closeExpanded = null;

for (const link of document.querySelectorAll('[data-expand]')) {
  const card = document.getElementById(link.dataset.expand);
  if (!card) continue;
  const label = link.getAttribute('aria-label');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'expand-link';
  button.innerHTML = link.innerHTML;
  button.setAttribute('aria-label', label);
  button.setAttribute('aria-controls', card.id);
  button.setAttribute('aria-expanded', 'false');
  link.replaceWith(button);

  button.addEventListener('click', () => {
    const wasExpanded = card.classList.contains('is-expanded');
    closeExpanded?.();
    if (wasExpanded) return;

    const placeholder = document.createElement('div');
    placeholder.style.height = `${card.getBoundingClientRect().height}px`;
    placeholder.setAttribute('aria-hidden', 'true');
    card.before(placeholder);
    const backdrop = document.createElement('div');
    backdrop.className = 'media-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.append(backdrop);

    const overflow = document.body.style.overflow;
    const previousRole = card.getAttribute('role');
    const previousModal = card.getAttribute('aria-modal');
    const siblings = [];
    for (let ancestor = card; ancestor !== document.body; ancestor = ancestor.parentElement) {
      for (const sibling of ancestor.parentElement.children) {
        if (sibling === ancestor || sibling === backdrop || sibling.inert) continue;
        sibling.inert = true;
        siblings.push(sibling);
      }
    }
    document.body.style.overflow = 'hidden';
    card.classList.add('is-expanded');
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');
    button.setAttribute('aria-expanded', 'true');
    button.setAttribute('aria-label', 'Close expanded view');
    button.focus({ preventScroll: true });

    const cleanup = [];
    const documents = new WeakSet();
    const frames = new WeakSet();
    const onKey = event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        closeExpanded?.();
      }
    };
    // Keyboard events do not bubble out of iframes. Cover same-origin snapshots
    // and their nested comparison frames, including frames loaded after opening.
    const watchDocument = doc => {
      if (!doc || !doc.documentElement || documents.has(doc)) return;
      documents.add(doc);
      doc.addEventListener('keydown', onKey, true);
      cleanup.push(() => doc.removeEventListener('keydown', onKey, true));
      const scan = () => {
        const root = doc === document ? card : doc;
        for (const frame of root.querySelectorAll('iframe')) {
          if (frames.has(frame)) continue;
          frames.add(frame);
          const attach = () => {
            try { watchDocument(frame.contentDocument); } catch { /* Cross-origin media owns its keyboard. */ }
          };
          frame.addEventListener('load', attach);
          cleanup.push(() => frame.removeEventListener('load', attach));
          attach();
        }
      };
      scan();
      const observer = new MutationObserver(records => {
        if (records.some(record => [...record.addedNodes].some(node =>
          node.nodeType === 1 && (node.matches('iframe') || node.querySelector('iframe'))))) scan();
      });
      observer.observe(doc === document ? card : doc.documentElement, { childList: true, subtree: true });
      cleanup.push(() => observer.disconnect());
    };

    closeExpanded = () => {
      closeExpanded = null;
      cleanup.forEach(dispose => dispose());
      card.classList.remove('is-expanded');
      for (const [name, value] of [['role', previousRole], ['aria-modal', previousModal]]) {
        if (value === null) card.removeAttribute(name);
        else card.setAttribute(name, value);
      }
      placeholder.remove();
      backdrop.remove();
      siblings.forEach(sibling => { sibling.inert = false; });
      document.body.style.overflow = overflow;
      button.setAttribute('aria-expanded', 'false');
      button.setAttribute('aria-label', label);
      button.focus({ preventScroll: true });
    };
    backdrop.addEventListener('click', () => closeExpanded?.());
    watchDocument(document);
  });
}
