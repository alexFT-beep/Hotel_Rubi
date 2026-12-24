class NavigationManager {
  constructor() {
    this.nav = document.querySelector('#navbar');
    this.btn = document.querySelector('#navToggle');
    this.menu = document.querySelector('#navLinks');
    if (!this.nav || !this.btn || !this.menu) return;

    this.links = this.menu.querySelectorAll('a');
    this.sections = document.querySelectorAll('.section[id], .hero[id]');
    this._init();
  }

  _setMenuState(open) {
    this.menu.classList.toggle('active', open);
    this.nav.classList.toggle('menu-open', open);
    this.btn.classList.toggle('active', open);
    this.btn.setAttribute('aria-expanded', String(open));
    this.btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  }

  _init() {
    this.btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = !this.menu.classList.contains('active');
      this._setMenuState(isOpen);
    });

    document.addEventListener('click', (e) => {
      if (this.menu.classList.contains('active') && !this.nav.contains(e.target)) {
        this._setMenuState(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.menu.classList.contains('active')) {
        this._setMenuState(false);
      }
    });

    this.links.forEach((el) => {
      el.addEventListener('click', (e) => {
        this._setMenuState(false);
        const targetId = el.getAttribute('href');
        if (!targetId || !targetId.startsWith('#')) return;

        const target = document.querySelector(targetId);
        if (!target) return;

        e.preventDefault();
        const offset = this.nav.offsetHeight + 12;
        window.scrollTo({
          top: target.getBoundingClientRect().top + window.scrollY - offset,
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
        });
      });
    });

    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        this._onScroll();
        ticking = false;
      });
    }, { passive: true });

    this._onScroll();
  }

  _onScroll() {
    const scrollY = window.scrollY;
    this.nav.classList.toggle('scrolled', scrollY > 50);

    const pos = scrollY + 160;
    let currentId = '';
    for (const sec of this.sections) {
      if (pos >= sec.offsetTop && pos < sec.offsetTop + sec.offsetHeight) {
        currentId = sec.id;
        break;
      }
    }

    if (currentId) {
      this.links.forEach((a) => {
        a.classList.toggle('active-link', a.getAttribute('href') === `#${currentId}`);
      });
    }
  }
}

class ScrollEffects {
  constructor() {
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.initReveals();
    if (!this.reducedMotion) {
      this.initParallax();
      this.initCards3D();
    }
  }

  initReveals() {
    const nodes = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
    if (this.reducedMotion || !('IntersectionObserver' in window)) {
      nodes.forEach((node) => node.classList.add('active'));
      return;
    }

    const observer = new IntersectionObserver((entries, ob) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('active');
        ob.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

    nodes.forEach((node) => observer.observe(node));
  }

  initParallax() {
    const bg = document.querySelector('.hero-bg');
    const shapes = document.querySelectorAll('.shape');
    if (!bg && !shapes.length) return;

    let ticking = false;
    window.addEventListener('scroll', () => {
      if (window.innerWidth < 768 || ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const sc = window.scrollY;
        if (bg && sc < window.innerHeight * 1.2) {
          bg.style.transform = `translate3d(0, ${sc * 0.28}px, 0)`;
        }
        ticking = false;
      });
    }, { passive: true });
  }

  initCards3D() {
    const cards = document.querySelectorAll('.service-card');
    if (!cards.length) return;

    cards.forEach((card) => {
      let rect = null;
      let ticking = false;

      card.addEventListener('mouseenter', () => {
        if (window.innerWidth >= 992) rect = card.getBoundingClientRect();
      }, { passive: true });

      card.addEventListener('mousemove', (e) => {
        if (window.innerWidth < 992 || !rect || ticking) return;
        ticking = true;
        window.requestAnimationFrame(() => {
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          const rotX = ((y - rect.height / 2) / (rect.height / 2)) * -5;
          const rotY = ((x - rect.width / 2) / (rect.width / 2)) * 5;
          card.style.transform = `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale3d(1.02, 1.02, 1.02)`;
          ticking = false;
        });
      }, { passive: true });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
        rect = null;
      }, { passive: true });
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  try {
    new NavigationManager();
    new ScrollEffects();
  } catch (err) {
    console.warn('App init warning:', err);
  }
});
