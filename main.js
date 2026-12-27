const root = document.documentElement;
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const save = (key, value) => { try { localStorage.setItem(key, value); } catch (e) {} };

/* ==========================================================================
   Typed role
   ========================================================================== */
const roles = {
  en: ['Front-End Developer', 'React Developer', 'UI/UX Designer', 'Web Enthusiast'],
  ar: ['مطور فرونت إند', 'مطور React', 'مصمم UI/UX', 'شغوف بالويب']
};
const roleEl = $('#role');
let typing;

function typeRoles() {
  clearTimeout(typing);
  const words = roles[root.lang === 'ar' ? 'ar' : 'en'];
  if (calm) { roleEl.textContent = words[0]; return; }
  let word = 0, length = 0, erasing = false;
  (function step() {
    length += erasing ? -1 : 1;
    roleEl.textContent = words[word].slice(0, length);
    let delay = erasing ? 40 : 85;
    if (!erasing && length === words[word].length) { erasing = true; delay = 1900; }
    else if (erasing && length === 0) { erasing = false; word = (word + 1) % words.length; delay = 300; }
    typing = setTimeout(step, delay);
  })();
}

/* ==========================================================================
   Language and theme
   ========================================================================== */
function applyLang(lang) {
  root.lang = lang;
  root.dir = lang === 'ar' ? 'rtl' : 'ltr';
  $$('.i18n').forEach(el => { el.innerHTML = el.dataset[lang]; });
  $('#lang-toggle').textContent = lang === 'ar' ? 'EN' : 'AR';
  typeRoles();
  placeSlides();
  requestAnimationFrame(moveMark);
}
$('#lang-toggle').addEventListener('click', e => {
  e.preventDefault();
  const next = root.lang === 'ar' ? 'en' : 'ar';
  save('lang', next);
  if (document.startViewTransition && !calm) document.startViewTransition(() => applyLang(next));
  else applyLang(next);
});

const themeButton = $('#theme-toggle');
function applyTheme(theme) {
  root.dataset.theme = theme;
  themeButton.firstElementChild.className = `fa-solid fa-${theme === 'dark' ? 'sun' : 'moon'}`;
  $('meta[name="theme-color"]').content = theme === 'dark' ? '#060c22' : '#f2f6ff';
}
// the new theme spreads out from the button
themeButton.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  if (!document.startViewTransition || calm) return applyTheme(next);
  const box = themeButton.getBoundingClientRect();
  const x = box.left + box.width / 2, y = box.top + box.height / 2;
  const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.classList.add('theme-swap');
  const swap = document.startViewTransition(() => applyTheme(next));
  swap.ready.then(() => root.animate(
    { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
    { duration: 650, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' }
  )).catch(() => {});
  swap.finished.finally(() => root.classList.remove('theme-swap'));
});

/* ==========================================================================
   Current section
   ========================================================================== */
const tabs = $$('.tabs a');
const mark = $('.tab-mark');
const progress = $('#scroll-progress');
let current = null;

function moveMark() {
  if (!current) return;
  mark.style.width = `${current.offsetWidth}px`;
  mark.style.transform = `translateX(${current.parentElement.offsetLeft + 6}px)`;
}
function track() {
  const max = root.scrollHeight - innerHeight;
  let active = tabs[0];
  tabs.forEach(tab => { if ($(tab.hash).getBoundingClientRect().top <= innerHeight * 0.4) active = tab; });
  if (max > 0 && scrollY >= max - 4) active = tabs[tabs.length - 1];
  progress.style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 0})`;
  if (active === current) return;
  tabs.forEach(tab => {
    tab.classList.toggle('on', tab === active);
    if (tab === active) tab.setAttribute('aria-current', 'true'); else tab.removeAttribute('aria-current');
  });
  current = active;
  moveMark();
}
let queued = false;
addEventListener('scroll', () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; track(); });
}, { passive: true });
addEventListener('resize', () => { track(); moveMark(); placeSlides(); });

/* ==========================================================================
   Cards: swing in, then tilt towards the pointer
   ========================================================================== */
const rising = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
  if (!isIntersecting) return;
  rising.unobserve(target);
  target.classList.add('in');
  setTimeout(() => target.classList.add('ready'), 1700);
}), { threshold: 0.01, rootMargin: '0px 0px -4% 0px' });
$$('.rise').forEach(el => rising.observe(el));

if (!calm && window.matchMedia('(hover: hover)').matches) {
  $$('[data-tilt]').forEach(card => {
    card.addEventListener('pointermove', e => {
      const box = card.getBoundingClientRect();
      card.style.setProperty('--ry', `${((e.clientX - box.left) / box.width - 0.5) * 22}deg`);
      card.style.setProperty('--rx', `${((e.clientY - box.top) / box.height - 0.5) * -22}deg`);
    });
    card.addEventListener('pointerleave', () => { card.style.removeProperty('--rx'); card.style.removeProperty('--ry'); });
  });
}

// cubes speed up when touched
$$('.skill').forEach(skill => {
  const rate = value => $('.cube', skill).getAnimations().forEach(a => a.updatePlaybackRate(value));
  let slow;
  const boost = () => { clearTimeout(slow); rate(7); slow = setTimeout(rate, 1100, 1); };
  skill.addEventListener('pointerenter', boost);
  skill.addEventListener('pointerdown', boost);
});

/* ==========================================================================
   Projects deck
   ========================================================================== */
const deck = $('.deck');
const slides = $$('.slide');
const dots = $('.dots');
let front = 0;
let pull = 0;

slides.forEach((slide, i) => {
  const dot = document.createElement('button');
  dot.type = 'button';
  dot.setAttribute('aria-label', `${i + 1} / ${slides.length}`);
  dot.addEventListener('click', () => show(i));
  dots.append(dot);
});

function placeSlides() {
  const side = root.dir === 'rtl' ? -1 : 1;
  const narrow = innerWidth <= 700;
  slides.forEach((slide, i) => {
    let step = (i - front + slides.length) % slides.length;
    if (step > slides.length / 2) step -= slides.length;
    const at = step * side + pull;
    slide.style.transform = `translateX(${at * (narrow ? 62 : 46)}%) translateZ(${-Math.abs(at) * (narrow ? 260 : 380)}px) rotateY(${at * -42}deg)`;
    slide.style.zIndex = 10 - Math.round(Math.abs(at) * 2);
    slide.classList.toggle('on', step === 0);
    slide.inert = false;
    $$('a', slide).forEach(a => { a.tabIndex = step === 0 ? 0 : -1; });
    dots.children[i].classList.toggle('on', step === 0);
  });
}
function show(i) { front = (i + slides.length) % slides.length; pull = 0; placeSlides(); restart(); }

// moves on by itself; any manual move starts the wait again
const STAY = 3500;
let timer;
let inView = false;
function restart() {
  clearTimeout(timer);
  if (calm || !inView || document.hidden) return;
  timer = setTimeout(() => {
    // hold while dragging, or while someone is about to open the project
    if (from !== null || $('.slide-info .btn:hover, .deck a:focus-visible')) restart();
    else show(front + 1);
  }, STAY);
}
document.addEventListener('visibilitychange', restart);
$('#next').addEventListener('click', () => show(front + 1));
$('#prev').addEventListener('click', () => show(front - 1));

let from = null;
let dragged = false;
deck.addEventListener('pointerdown', e => { from = e.clientX; dragged = false; });
addEventListener('pointermove', e => {
  if (from === null) return;
  const dx = e.clientX - from;
  if (Math.abs(dx) < 6) return;
  dragged = true;
  slides.forEach(s => { s.style.transitionDuration = '0s'; });
  pull = Math.max(-1, Math.min(1, dx / (deck.offsetWidth * 0.7)));
  placeSlides();
});
function release() {
  if (from === null) return;
  from = null;
  slides.forEach(s => { s.style.transitionDuration = ''; });
  const side = root.dir === 'rtl' ? -1 : 1;
  show(Math.abs(pull) > 0.14 ? front - Math.sign(pull) * side : front);
}
addEventListener('pointerup', release);
addEventListener('pointercancel', release);
deck.addEventListener('dragstart', e => e.preventDefault());
deck.addEventListener('click', e => {
  const slide = e.target.closest('.slide');
  if (dragged) { e.preventDefault(); dragged = false; return; }
  if (slide && !slide.classList.contains('on')) { e.preventDefault(); show(slides.indexOf(slide)); }
});
new IntersectionObserver(entries => entries.forEach(({ isIntersecting }) => {
  inView = isIntersecting;
  slides.forEach(s => s.classList.toggle('play', isIntersecting));
  restart();
}), { threshold: 0.25 }).observe(deck);

/* ==========================================================================
   Contact form opens WhatsApp with the message ready
   ========================================================================== */
$('#contact-form').addEventListener('submit', e => {
  e.preventDefault();
  const data = new FormData(e.target);
  const labels = root.lang === 'ar' ? ['الاسم', 'الإيميل'] : ['Name', 'Email'];
  const text = `${labels[0]}: ${data.get('user_name')}\n${labels[1]}: ${data.get('user_email')}\n\n${data.get('message')}`;
  window.open('https://wa.me/201012087282?text=' + encodeURIComponent(text), '_blank');
});

/* ==========================================================================
   Start
   ========================================================================== */
applyTheme(root.dataset.theme);
applyLang(root.lang === 'ar' ? 'ar' : 'en');
track();
document.fonts?.ready.then(moveMark);
