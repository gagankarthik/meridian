const $ = id => document.getElementById(id);

// The line between the page with ads and the page with Meridian.
// The range input is the keyboard and screen reader control (arrow keys, Page Up/Down, Home/End).
$('compare-range').addEventListener('input', e => {
  const v = e.target.value;
  $('compare').style.setProperty('--pos', v + '%');
  e.target.setAttribute('aria-valuetext', `${v}% with ads, ${100 - v}% with Meridian`);
});

// The header gets its divider and shadow only once the page has scrolled.
const header = document.querySelector('.top');
const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 0);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Scroll reveal. The <head> adds class "reveal" only when motion is welcome and IntersectionObserver exists,
// so without JS, or with reduced motion, everything is simply visible.
if (document.documentElement.classList.contains('reveal')) {
  const seen = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in');
      seen.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -8% 0px' });
  for (const el of document.querySelectorAll('[data-reveal]')) {
    // Small stagger inside a group of siblings, capped at 5 steps.
    const siblings = [...el.parentElement.children].filter(c => c.hasAttribute('data-reveal'));
    el.style.setProperty('--i', Math.min(siblings.indexOf(el), 5));
    seen.observe(el);
  }
}

// The real version and size, from the release itself. The text already on the page stays if this fails.
fetch('https://api.github.com/repos/gagankarthik/meridian/releases/latest')
  .then(r => r.ok ? r.json() : Promise.reject(new Error(String(r.status))))
  .then(release => {
    const asset = release.assets.find(a => a.name === 'MeridianSetup.exe');
    if (!asset) return;
    const line = `Version ${release.tag_name.replace(/^v/, '')}, ${(asset.size / 1000000).toFixed(1)} MB. Free and open source. No administrator rights needed.`;
    for (const el of document.querySelectorAll('[data-release]')) el.textContent = line;
  })
  .catch(() => {});
