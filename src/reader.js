// Reader mode: the page's main article alone, copied as plain text and pictures into a sealed layer. Run again to close.
(() => {
  const open = document.getElementById('meridian-reader');
  if (open) {
    open.remove();
    document.documentElement.style.removeProperty('overflow');
    return;
  }
  const clean = text => text.replace(/\s+/g, ' ').trim();
  const score = el => [...el.querySelectorAll('p')].reduce((sum, p) => sum + clean(p.textContent).length, 0);
  let best = document.querySelector('article, [role=main], main') || document.body;
  let top = score(best);
  for (const el of document.querySelectorAll('article, main, section, div')) {
    const s = score(el) - el.querySelectorAll('a').length * 8;
    if (s > top * 1.15 && s < top * 4 && el.offsetHeight) { best = el; top = s; }
  }
  const host = document.createElement('div');
  host.id = 'meridian-reader';
  host.style.cssText = 'all:initial;position:fixed;inset:0;z-index:2147483647';
  const root = host.attachShadow({mode: 'closed'});
  // Runs inside web pages, so it can't use tokens.css: these are the same values, written out (the user's accent clamped as tokens.css does, surface, text, type scale).
  root.innerHTML = `<style>
    :host { color-scheme: light dark; }
    @media (prefers-reduced-motion: no-preference) { #page { animation: in 200ms cubic-bezier(0, 0, 0, 1); } @keyframes in { from { opacity: 0; } } }
    #page { --text: light-dark(#292A2E, #CECFD2); --subtle: light-dark(#505258, #A9ABAF); --line: light-dark(#DDDEE1, #3D3F43); --brand: light-dark(oklch(from __ACCENT__ min(l, 0.55) c h), oklch(from __ACCENT__ max(l, 0.7) c h));
      position: absolute; inset: 0; overflow-y: auto; background: light-dark(#FFFFFF, #1F1F21); color: var(--text);
      font: 400 1.125rem/1.75rem Georgia, "Times New Roman", serif; }
    #page:focus { outline: none; }
    article { max-width: 68ch; margin: 0 auto; padding: 4rem 1rem 5rem; }
    h1, h2, h3 { font-family: "Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif; font-weight: 700; }
    h1 { margin: 0 0 2rem; font-size: 2rem; line-height: 2.25rem; }
    h2 { margin: 2.5rem 0 1rem; font-size: 1.5rem; line-height: 1.75rem; }
    h3 { margin: 2rem 0 0.75rem; font-size: 1.25rem; line-height: 1.5rem; }
    p, li { margin: 0 0 1.25rem; }
    img { display: block; max-width: 100%; height: auto; margin: 2rem auto; border-radius: 8px; }
    blockquote { margin: 1.5rem 0; padding-left: 1.25rem; border-left: 2px solid var(--brand); color: var(--subtle); }
    pre { overflow-x: auto; padding: 1rem; border: 1px solid var(--line); border-radius: 8px; font: 400 0.875rem/1.25rem ui-monospace, "Cascadia Code", Consolas, monospace; }
    button { position: fixed; top: 1rem; right: 1.5rem; height: 32px; padding: 0 0.75rem; border: 0; border-radius: 6px; background: light-dark(#F1F2F4, #2C333A); color: var(--text);
      font: 500 0.875rem/1.25rem "Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif; cursor: pointer; transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1); }
    button:hover { background: light-dark(#DCDFE4, #38414A); }
    button:focus-visible { outline: 2px solid var(--brand); outline-offset: 2px; }
  </style><div id="page" tabindex="-1"><button>Close reader</button><article></article></div>`;
  const article = root.querySelector('article');
  const title = document.createElement('h1');
  title.textContent = clean(document.querySelector('h1')?.textContent || document.title);
  article.append(title);
  let words = 0;
  for (const el of best.querySelectorAll('p, h2, h3, h4, li, blockquote, pre, img')) {
    if (!el.offsetHeight && el.tagName !== 'IMG') continue;
    if (el.closest('nav, aside, footer, form, [role=navigation], [role=complementary]')) continue;
    if (el.parentElement.closest('li, blockquote')) continue;
    if (el.tagName === 'IMG') {
      if (/^https?:/.test(el.currentSrc || el.src) && el.naturalWidth > 200) {
        const img = document.createElement('img');
        img.src = el.currentSrc || el.src;
        img.alt = el.alt;
        article.append(img);
      }
      continue;
    }
    const text = el.tagName === 'PRE' ? el.textContent : clean(el.textContent);
    if (!text || (el.tagName === 'LI' && text.length < 30)) continue;
    const copy = document.createElement({H2: 'h2', H3: 'h3', H4: 'h3', BLOCKQUOTE: 'blockquote', PRE: 'pre'}[el.tagName] || 'p');
    copy.textContent = text; // text only, so nothing from the page can run in here
    article.append(copy);
    words += text.split(' ').length;
  }
  if (words < 80) {
    const note = document.createElement('p');
    note.textContent = "Meridian couldn't find an article on this page.";
    article.replaceChildren(note);
  }
  const close = () => { host.remove(); document.documentElement.style.removeProperty('overflow'); removeEventListener('keydown', esc, true); };
  const esc = e => { if (!host.isConnected) return removeEventListener('keydown', esc, true); // closed by running this script again
    if (e.key === 'Escape') { e.stopPropagation(); close(); } };
  addEventListener('keydown', esc, true);
  root.querySelector('button').onclick = close;
  document.documentElement.append(host);
  document.documentElement.style.setProperty('overflow', 'hidden', 'important'); // the page's scrollbar goes while the reader's shows
  root.getElementById('page').focus();
})();
