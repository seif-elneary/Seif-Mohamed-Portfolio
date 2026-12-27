const navLinks = document.querySelectorAll('.ul-list li a');
const sections = document.querySelectorAll('section');

function removeActive() {
  navLinks.forEach(link => link.parentElement.classList.remove('active'));
}

navLinks.forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const targetId = link.getAttribute('href').substring(1);
    const targetSection = document.getElementById(targetId);

    window.scrollTo({
      top: targetSection.offsetTop - 80, 
      behavior: 'smooth'
    });

    removeActive();
    link.parentElement.classList.add('active');
  });
});

window.addEventListener('scroll', () => {
  let scrollPos = window.scrollY + 100;

  sections.forEach(section => {
    if (scrollPos >= section.offsetTop && scrollPos < section.offsetTop + section.offsetHeight) {
      removeActive();
      const activeLink = document.querySelector(`.ul-list li a[href="#${section.id}"]`);
      if (activeLink) activeLink.parentElement.classList.add('active');
    }
  });

  if(window.scrollY > 500){
    backToTop.style.display = "flex";
  } else {
    backToTop.style.display = "none";
  }

});

const revealElements = document.querySelectorAll('.home-container, .about-container, .skills-grid, .projects-container, .services-container, .contact-content');
revealElements.forEach(el => el.classList.add('reveal'));

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('active-reveal');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

revealElements.forEach(el => revealObserver.observe(el));

const backToTop = document.createElement('div');
backToTop.innerHTML = '<i class="fa-solid fa-chevron-up"></i>';
backToTop.id = "back-to-top";
document.body.appendChild(backToTop);

backToTop.style.cssText = `
  position: fixed;
  bottom: 40px;
  right: 40px;
  background: #474af0;
  color: white;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: none;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 1000;
  transition: transform 0.3s ease;
`;

backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

backToTop.addEventListener('mouseover', () => backToTop.style.transform = 'scale(1.2)');
backToTop.addEventListener('mouseout', () => backToTop.style.transform = 'scale(1)');

const cards = document.querySelectorAll('.project-card, .c1, .service-card');
if (window.matchMedia('(hover: hover)').matches) cards.forEach(card => {
  card.addEventListener('mouseenter', () => card.style.transform = 'translateY(-8px) scale(1.05)');
  card.addEventListener('mouseleave', () => card.style.transform = 'translateY(0) scale(1)');
});

const typingElement = document.querySelector('.info-home h3');
const wordsByLang = {
  en: ["Frontend Developer", "UI/UX Designer", "Web Enthusiast", "React Developer"],
  ar: ["مطور فرونت إند", "مصمم UI/UX", "شغوف بالويب", "مطور React"]
};
let currentLang = localStorage.getItem('lang') || 'en';
let wordIndex = 0;
let charIndex = 0;
let isDeleting = false;
let typingSpeed = 100;
let typingTimer = null;

function type() {
    const words = wordsByLang[currentLang] || wordsByLang.en;
    const currentWord = words[wordIndex % words.length];
    let displayedText = currentWord.substring(0, charIndex);

    typingElement.innerHTML = displayedText + '<span class="cursor">|</span>';

    if (!isDeleting && charIndex < currentWord.length) {
        charIndex++;
        typingTimer = setTimeout(type, typingSpeed);
    } else if (isDeleting && charIndex > 0) {
        charIndex--;
        typingTimer = setTimeout(type, typingSpeed / 2);
    } else {
        isDeleting = !isDeleting;
        if (!isDeleting) {
            wordIndex = (wordIndex + 1) % words.length;
        }
        typingTimer = setTimeout(type, 1000);
    }
}

function restartTyping() {
  clearTimeout(typingTimer);
  wordIndex = 0;
  charIndex = 0;
  isDeleting = false;
  type();
}

document.addEventListener('DOMContentLoaded', type);

document.addEventListener("DOMContentLoaded", () => {
  const loadingText = document.getElementById("loading-text");
  const mainIcon = document.querySelector(".main-icon");
  const subIcons = document.querySelectorAll(".sub-icons i");
  const designerText = document.getElementById("designer-text");
  const mainPage = document.getElementById("main-page");
  const loadingScreen = document.getElementById("loading-screen");

  // intro plays once per visit
  let seen = false;
  try { seen = sessionStorage.getItem('intro') === '1'; sessionStorage.setItem('intro', '1'); } catch (e) {}
  if (seen) {
    loadingScreen.style.display = 'none';
    mainPage.classList.add('visible');
    return;
  }

  function showElement(element, delay=0){
    setTimeout(() => {
      element.classList.remove("hidden");
      element.classList.add("fall");
    }, delay);
  }

  showElement(loadingText, 0);          
  showElement(mainIcon, 250);         
  subIcons.forEach((icon, idx) => {
    showElement(icon, 500 + idx*150);  
  });
  showElement(designerText, 950);    

  setTimeout(() => {
    loadingScreen.style.opacity = '0';
    setTimeout(() => loadingScreen.style.display='none', 500);
    mainPage.classList.add("visible");
  }, 2000);
});

/* ==========================================================================
   Dark Mode Toggle
   ========================================================================== */
(function () {
  const htmlEl = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem('theme') || 'light';
  htmlEl.setAttribute('data-theme', savedTheme);
  updateThemeIcon(savedTheme);

  themeBtn.addEventListener('click', () => {
    const current = htmlEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    htmlEl.setAttribute('data-theme', current);
    localStorage.setItem('theme', current);
    updateThemeIcon(current);
  });

  function updateThemeIcon(theme) {
    themeBtn.innerHTML = theme === 'dark'
      ? '<i class="fa-solid fa-sun"></i>'
      : '<i class="fa-solid fa-moon"></i>';
  }
})();

/* ==========================================================================
   Language Toggle (EN / AR)
   ========================================================================== */
(function () {
  const htmlEl = document.documentElement;
  const langBtn = document.getElementById('lang-toggle');
  const langCode = langBtn.querySelector('.lang-code');
  const i18nEls = document.querySelectorAll('.i18n');
  const i18nPh = document.querySelectorAll('.i18n-ph');

  function applyLang(lang) {
    currentLang = lang;
    htmlEl.setAttribute('lang', lang);
    htmlEl.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    langCode.textContent = lang === 'ar' ? 'EN' : 'AR';

    i18nEls.forEach(el => {
      const text = el.getAttribute('data-' + lang);
      if (text !== null) el.innerHTML = text;
    });

    i18nPh.forEach(el => {
      const text = el.getAttribute('data-' + lang);
      if (text !== null) el.setAttribute('placeholder', text);
    });

    localStorage.setItem('lang', lang);
    if (typeof restartTyping === 'function') restartTyping();
  }

  langBtn.addEventListener('click', () => {
    const next = currentLang === 'ar' ? 'en' : 'ar';
    applyLang(next);
  });

  document.addEventListener('DOMContentLoaded', () => {
    applyLang(currentLang);
  });
})();

/* ==========================================================================
   Coder-style ambient background (falling code characters)
   ========================================================================== */
(function () {
  const canvas = document.getElementById('code-rain');
  const ctx = canvas.getContext('2d');
  const chars = "01</>{}#*seifDEVJSHTMLCSS";
  let columns, drops, fontSize = 16;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    columns = Math.floor(canvas.width / fontSize);
    drops = new Array(columns).fill(1);
  }

  function getAccentColor() {
    return getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#474af0';
  }

  function draw() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    ctx.fillStyle = isDark ? 'rgba(11,15,25,0.15)' : 'rgba(246,247,251,0.25)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = getAccentColor();
    ctx.globalAlpha = isDark ? 0.35 : 0.12;
    ctx.font = fontSize + 'px monospace';

    for (let i = 0; i < drops.length; i++) {
      const text = chars[Math.floor(Math.random() * chars.length)];
      ctx.fillText(text, i * fontSize, drops[i] * fontSize);

      if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
        drops[i] = 0;
      }
      drops[i]++;
    }
    ctx.globalAlpha = 1;
  }

  window.addEventListener('resize', resize);
  resize();
  setInterval(draw, 55);
})();

/* ==========================================================================
   Scroll progress bar
   ========================================================================== */
(function () {
  const bar = document.getElementById('scroll-progress');
  function update() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`;
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
})();

/* ==========================================================================
   Swipe dots (phones)
   ========================================================================== */
document.querySelectorAll('.projects-container, .services-container').forEach(slider => {
  const slides = [...slider.children];
  const dots = document.createElement('div');
  dots.className = 'slider-dots';
  slides.forEach((slide, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `${i + 1} / ${slides.length}`);
    if (i === 0) dot.classList.add('on');
    dot.addEventListener('click', () => slide.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }));
    dots.appendChild(dot);
  });
  slider.after(dots);

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const index = slides.indexOf(entry.target);
      [...dots.children].forEach((dot, i) => dot.classList.toggle('on', i === index));
    });
  }, { root: slider, threshold: 0.7 });
  slides.forEach(slide => observer.observe(slide));
});

/* ==========================================================================
   Contact form -> WhatsApp
   ========================================================================== */
document.getElementById('contact-form').addEventListener('submit', e => {
  e.preventDefault();
  const data = new FormData(e.target);
  const labels = currentLang === 'ar' ? ['الاسم', 'الإيميل'] : ['Name', 'Email'];
  const text = `${labels[0]}: ${data.get('user_name')}\n${labels[1]}: ${data.get('user_email')}\n\n${data.get('message')}`;
  window.open('https://wa.me/201012087282?text=' + encodeURIComponent(text), '_blank');
});
