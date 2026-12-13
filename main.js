'use strict';

const english = document.documentElement.lang === 'en';
const language = document.querySelector('.language');
const alternate = language.getAttribute('href');
const mast = document.querySelector('.mast');
const menu = mast.querySelector('.menu');
const links = [...mast.querySelectorAll('nav a')];
const sections = links.map(link => document.querySelector(link.hash));
const compact = matchMedia('(max-width: 980px)');

document.documentElement.classList.remove('no-js');
menu.hidden = false;
function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
}
menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true'));
});
document.addEventListener('click', event => {
  if (!mast.contains(event.target) || event.target.closest('a')) closeMenu();
});
document.addEventListener('focusin', event => {
  if (!mast.contains(event.target)) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});
compact.addEventListener('change', closeMenu);

// Preserve links from the previous two homepage layouts.
const aliases = {
  'intro-heading': 'top', work: 'featured', 'work-heading': 'featured',
  now: 'focus', 'now-heading': 'focus', 'film-title': 'film',
  'thinking-heading': 'thinking', 'years-heading': 'years',
  'contact-heading': 'contact', 'deployment-video': 'validation'
};
function followLink() {
  const key = location.hash.slice(1);
  const alias = Object.hasOwn(aliases, key) && aliases[key];
  if (alias) history.replaceState(null, '', '#' + alias);
  const target = document.getElementById(location.hash.slice(1));
  if (!target) return;
  const group = target.closest('details');
  if (group) group.open = true;
  if (alias || group) target.scrollIntoView({behavior: 'instant'});
  if (target.matches('section, article, #top')) {
    target.tabIndex = -1;
    target.focus({preventScroll: true});
  }
}
addEventListener('hashchange', followLink);
followLink();

// Several short sections can share the final viewport. Respect a selected link there.
function indicateSection() {
  const line = mast.offsetHeight + 20;
  const starts = sections.map(section => section.getBoundingClientRect().top);
  let index = -1;
  starts.forEach((top, i) => { if (top <= line) index = i; });
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
    const target = document.getElementById(location.hash.slice(1));
    const selected = sections.findIndex(section => section.contains(target));
    index = selected >= 0 && starts[selected] >= line - 22 ? selected : sections.length - 1;
  }
  // Keep the reader in the same section or individual project across languages.
  let anchor = sections[index];
  if (anchor) {
    const inView = [...anchor.querySelectorAll('.project[id], .evidence[id], .explore > [id]')];
    const active = inView.find(el => {
      const rect = el.getBoundingClientRect();
      return rect.top <= line && rect.bottom > line;
    });
    if (active) anchor = active;
  }
  const destination = alternate + (anchor ? '#' + anchor.id : '');
  if (language.getAttribute('href') !== destination) language.setAttribute('href', destination);

  links.forEach((link, i) => {
    if (i === index) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
let queued = false;
function refresh() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; indicateSection(); });
}
['scroll', 'resize', 'hashchange', 'load'].forEach(name => addEventListener(name, refresh));
new ResizeObserver(refresh).observe(document.querySelector('main'));
refresh();

const notice = document.getElementById('notice');
let noticeTimer;
function announce(message) {
  clearTimeout(noticeTimer);
  notice.textContent = message;
  noticeTimer = setTimeout(() => { notice.textContent = ''; }, 4000);
}
document.querySelectorAll('.copy').forEach(button => {
  button.hidden = false;
  button.addEventListener('click', async () => {
    const source = button.previousElementSibling;
    const value = source.textContent.trim();
    const label = source.tagName === 'CODE' ? 'DOI' : (english ? 'Email address' : '邮箱');
    try {
      await navigator.clipboard.writeText(value);
      announce(english ? label + ' copied' : label + '已复制');
    } catch {
      const selection = getSelection();
      selection.removeAllRanges();
      selection.selectAllChildren(source);
      announce(english ? label + ' selected. Copy it manually.' : '已选中' + label + '，请手动复制');
    }
  });
});

const viewer = document.getElementById('viewer');
const canvas = viewer.querySelector('.canvas');
const enlarge = viewer.querySelector('.enlarge');
function setZoom(on) {
  canvas.classList.toggle('expanded', on);
  enlarge.setAttribute('aria-pressed', String(on));
  enlarge.textContent = english ? (on ? 'Zoom out' : 'Zoom in') : (on ? '缩小' : '放大');
  canvas.scrollLeft = on ? (canvas.scrollWidth - canvas.clientWidth) / 2 : 0;
  canvas.scrollTop = on ? (canvas.scrollHeight - canvas.clientHeight) / 2 : 0;
}
if (viewer.showModal) {
  document.querySelectorAll('.zoom').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const image = link.querySelector('img').cloneNode();
      image.loading = 'eager';
      viewer.querySelector('#description').textContent = image.alt;
      canvas.replaceChildren(image);
      viewer.showModal();
      setZoom(false);
    });
  });
  viewer.querySelector('.close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => canvas.replaceChildren());
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
    if (event.target === enlarge || event.target.tagName === 'IMG') {
      setZoom(!canvas.classList.contains('expanded'));
    }
  });
}

const clips = document.querySelectorAll('video');
clips.forEach(clip => {
  clip.addEventListener('play', () => clips.forEach(other => {
    if (other !== clip) other.pause();
  }));
});
document.querySelectorAll('details').forEach(details => {
  details.addEventListener('toggle', () => {
    if (!details.open) details.querySelectorAll('video').forEach(clip => clip.pause());
  });
});
