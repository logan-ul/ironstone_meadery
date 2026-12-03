/* ============================================================
   IRONSTONE MEADERY — interactions
   Vanilla JS, no dependencies
   ============================================================ */
(() => {
  'use strict';

  const $ = (sel, scope = document) => scope.querySelector(sel);
  const $$ = (sel, scope = document) => Array.from(scope.querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const TZ = 'America/New_York';

  /* ----------------------------------------------------------
     Preloader / intro
     ---------------------------------------------------------- */
  const preloader = $('#preloader');

  const revealPage = () => document.body.classList.add('is-loaded');

  const hidePreloader = () => {
    if (!preloader || preloader.classList.contains('is-done')) return;
    preloader.classList.add('is-done');
    window.setTimeout(() => preloader.remove(), 900);
  };

  // Let the hero animate immediately; the preloader is only a brief curtain.
  window.setTimeout(revealPage, 120);
  window.addEventListener('load', () => window.setTimeout(hidePreloader, 250));
  window.setTimeout(hidePreloader, 2400); // safety net for slow images

  /* ----------------------------------------------------------
     Age gate
     ---------------------------------------------------------- */
  const ageGate = $('#ageGate');
  const ageActions = $('#ageActions');
  const ageDenied = $('#ageDenied');

  if (ageGate) {
    let verified = null;
    try { verified = localStorage.getItem('ironstone-age-verified'); } catch (err) { /* private mode */ }

    const lock = () => document.body.classList.add('is-locked');
    const unlock = () => document.body.classList.remove('is-locked');

    const closeGate = () => {
      ageGate.classList.add('is-leaving');
      window.setTimeout(() => {
        ageGate.hidden = true;
        ageGate.classList.remove('is-leaving');
        unlock();
      }, 560);
    };

    if (!verified) {
      ageGate.hidden = false;
      lock();
      const yes = $('[data-age="yes"]', ageGate);
      window.setTimeout(() => { if (yes) yes.focus(); }, 500);
    }

    ageGate.addEventListener('click', (event) => {
      const button = event.target.closest('[data-age]');
      if (!button) return;
      const choice = button.dataset.age;

      if (choice === 'yes') {
        try { localStorage.setItem('ironstone-age-verified', 'true'); } catch (err) { /* noop */ }
        closeGate();
      } else if (choice === 'no') {
        ageActions.hidden = true;
        ageDenied.hidden = false;
        const back = $('[data-age="back"]', ageGate);
        if (back) back.focus();
      } else if (choice === 'back') {
        ageDenied.hidden = true;
        ageActions.hidden = false;
        const yes = $('[data-age="yes"]', ageGate);
        if (yes) yes.focus();
      }
    });

    const closeButton = $('#ageClose');
    if (closeButton) {
      closeButton.addEventListener('click', () => {
        ageActions.hidden = true;
        ageDenied.hidden = false;
        const back = $('[data-age="back"]', ageGate);
        if (back) back.focus();
      });
    }

    // Keep keyboard focus inside the gate while it is open.
    ageGate.addEventListener('keydown', (event) => {
      if (event.key !== 'Tab' || ageGate.hidden) return;
      const focusables = $$('a[href], button:not([disabled])', ageGate)
        .filter((el) => el.offsetParent !== null);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    // The gate cannot be dismissed with Escape.
    ageGate.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') event.preventDefault();
    });
  }

  /* ----------------------------------------------------------
     Preview access gate — salted SHA-256 check
     The plaintext code is never stored here; only its digest.
     ---------------------------------------------------------- */
  const accessGate = $('#accessGate');

  if (accessGate) {
    const root = document.documentElement;
    const siteContent = $('#siteContent');
    const accessForm = $('#accessForm');
    const accessInput = $('#accessCode');
    const accessMsg = $('#accessMsg');
    const accessReveal = $('#accessReveal');
    const accessSubmit = accessForm ? $('button[type="submit"]', accessForm) : null;

    const ACCESS = {
      salt: 'ironstone-preview-v1',
      // SHA-256 of "ironstone-preview-v1:<CODE>"
      hash: 'c8ebcbbf8145c3d2d6cfbb4737788fd709e1ae689e494134cab95384634827fd',
      key: 'ironstone-access-granted'
    };

    let granted = false;
    let checking = false;

    const setAccessMessage = (text, state) => {
      if (!accessMsg) return;
      accessMsg.textContent = text;
      accessMsg.className = 'access-gate__msg' + (state ? ' is-' + state : '');
    };

    const toHex = (buffer) => Array.from(
      new Uint8Array(buffer),
      (byte) => byte.toString(16).padStart(2, '0')
    ).join('');

    const digest = async (text) => {
      if (!window.crypto || !window.crypto.subtle) throw new Error('unsupported');
      const data = new TextEncoder().encode(text);
      return toHex(await window.crypto.subtle.digest('SHA-256', data));
    };

    // Constant-time-style compare so a mismatch doesn't exit on the first character.
    const safeEqual = (a, b) => {
      if (a.length !== b.length) return false;
      let diff = 0;
      for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
      return diff === 0;
    };

    const focusAfterUnlock = () => {
      const age = $('#ageGate');
      if (age && !age.hidden) {
        const yes = $('[data-age="yes"]', age);
        if (yes) yes.focus({ preventScroll: true });
        return;
      }
      const main = $('#main');
      if (main) main.focus({ preventScroll: true });
    };

    const unlock = (animate = true) => {
      if (granted) return;
      granted = true;

      try { sessionStorage.setItem(ACCESS.key, '1'); } catch (err) { /* private mode */ }

      root.classList.remove('gate-locked');
      if (siteContent) {
        siteContent.removeAttribute('inert');
        siteContent.removeAttribute('aria-hidden');
      }

      const finish = () => {
        accessGate.hidden = true;
        accessGate.setAttribute('aria-hidden', 'true');
        root.classList.add('gate-granted');
        focusAfterUnlock();
      };

      if (animate && !reduceMotion) {
        accessGate.classList.add('is-leaving');
        window.setTimeout(finish, 700);
      } else {
        finish();
      }
    };

    const wasGranted = root.classList.contains('gate-granted') || (() => {
      try { return sessionStorage.getItem(ACCESS.key) === '1'; } catch (err) { return false; }
    })();

    if (wasGranted) {
      unlock(false);
    } else {
      window.setTimeout(() => {
        if (accessInput) accessInput.focus({ preventScroll: true });
      }, 600);
    }

    if (accessForm && accessInput) {
      accessForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (granted || checking) return;

        const code = accessInput.value.trim();
        if (!code) {
          accessInput.setAttribute('aria-invalid', 'true');
          setAccessMessage('Enter an access code.', 'error');
          accessInput.focus();
          return;
        }

        checking = true;
        if (accessSubmit) accessSubmit.disabled = true;
        setAccessMessage('Checking…');

        try {
          const hashed = await digest(`${ACCESS.salt}:${code.toUpperCase()}`);

          if (safeEqual(hashed, ACCESS.hash)) {
            accessInput.removeAttribute('aria-invalid');
            setAccessMessage('Unlocked.', 'success');
            unlock();
            return;
          }

          accessInput.setAttribute('aria-invalid', 'true');
          setAccessMessage('Incorrect code. Try again.', 'error');
          accessInput.select();
        } catch (err) {
          setAccessMessage('Verification is unavailable. Serve over HTTPS or localhost.', 'error');
        } finally {
          checking = false;
          if (accessSubmit) accessSubmit.disabled = false;
        }
      });

      accessInput.addEventListener('input', () => {
        if (accessInput.getAttribute('aria-invalid') === 'true') {
          accessInput.removeAttribute('aria-invalid');
          setAccessMessage('');
        }
      });
    }

    if (accessReveal && accessInput) {
      accessReveal.addEventListener('click', () => {
        const showing = accessInput.type === 'text';
        accessInput.type = showing ? 'password' : 'text';
        accessReveal.textContent = showing ? 'Show' : 'Hide';
        accessReveal.setAttribute('aria-pressed', showing ? 'false' : 'true');
        accessReveal.setAttribute('aria-label', showing ? 'Show access code' : 'Hide access code');
        accessInput.focus({ preventScroll: true });
      });
    }

    // Keep keyboard focus inside the gate and block Escape while it is locked.
    accessGate.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') event.preventDefault();
      if (event.key !== 'Tab' || granted) return;
      const focusables = $$('a[href], button:not([disabled]), input:not([disabled])', accessGate)
        .filter((el) => el.offsetParent !== null);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  /* ----------------------------------------------------------
     Header, scroll progress, back-to-top, hero parallax
     ---------------------------------------------------------- */
  const header = $('#siteHeader');
  const progress = $('#scrollProgress');
  const toTop = $('#toTop');
  const hero = $('.hero');
  const heroImg = $('#heroImg');
  const heroGlow = $('#heroGlow');

  const updateScrollUI = () => {
    const y = window.scrollY || document.documentElement.scrollTop;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const percent = max > 0 ? Math.min(100, Math.max(0, (y / max) * 100)) : 0;

    if (header) header.classList.toggle('is-scrolled', y > 30);
    if (progress) progress.style.width = percent + '%';
    if (toTop) {
      toTop.classList.toggle('is-visible', y > 1150);
      toTop.style.setProperty('--p', percent.toFixed(1));
    }

    if (hero && heroImg && !reduceMotion) {
      const rect = hero.getBoundingClientRect();
      if (rect.bottom > 0) {
        const shift = Math.min(y * 0.13, 70);
        heroImg.style.setProperty('--shift', shift.toFixed(1) + 'px');
      }
    }
  };

  let scrollTicking = false;
  window.addEventListener('scroll', () => {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(() => {
      updateScrollUI();
      scrollTicking = false;
    });
  }, { passive: true });
  updateScrollUI();

  if (toTop) {
    toTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  // Gentle cursor light + horizontal drift on the hero (desktop only)
  if (hero && heroGlow && heroImg && finePointer && !reduceMotion) {
    let heroRaf = null;
    hero.addEventListener('pointermove', (event) => {
      if (heroRaf) return;
      heroRaf = window.requestAnimationFrame(() => {
        const rect = hero.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const offset = ((event.clientX - rect.left) / rect.width - 0.5) * -14;
        heroGlow.style.setProperty('--gx', x.toFixed(1) + '%');
        heroGlow.style.setProperty('--gy', (((event.clientY - rect.top) / rect.height) * 100).toFixed(1) + '%');
        heroImg.style.setProperty('--mx', offset.toFixed(1) + 'px');
        heroRaf = null;
      });
    });
    hero.addEventListener('pointerleave', () => {
      heroImg.style.setProperty('--mx', '0px');
    });
  }

  /* ----------------------------------------------------------
     Mobile menu
     ---------------------------------------------------------- */
  const menuToggle = $('#menuToggle');
  const mobileMenu = $('#mobileMenu');
  let lastFocused = null;

  if (menuToggle && mobileMenu) {
    const openMenu = () => {
      lastFocused = document.activeElement;
      mobileMenu.classList.add('is-open');
      mobileMenu.setAttribute('aria-hidden', 'false');
      menuToggle.classList.add('is-open');
      menuToggle.setAttribute('aria-expanded', 'true');
      menuToggle.setAttribute('aria-label', 'Close menu');
      document.body.classList.add('is-locked');
      window.setTimeout(() => {
        const firstLink = $('.mobile-nav a', mobileMenu);
        if (firstLink) firstLink.focus({ preventScroll: true });
      }, 320);
    };

    const closeMenu = (restoreFocus = true) => {
      if (!mobileMenu.classList.contains('is-open')) return;
      mobileMenu.classList.remove('is-open');
      mobileMenu.setAttribute('aria-hidden', 'true');
      menuToggle.classList.remove('is-open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open menu');
      document.body.classList.remove('is-locked');
      if (restoreFocus && lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus({ preventScroll: true });
      }
    };

    menuToggle.addEventListener('click', () => {
      if (mobileMenu.classList.contains('is-open')) closeMenu();
      else openMenu();
    });

    $$('a', mobileMenu).forEach((link) => {
      link.addEventListener('click', () => closeMenu(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 1180) closeMenu(false);
    });
  }

  /* ----------------------------------------------------------
     Scroll reveals + counters
     ---------------------------------------------------------- */
  const revealEls = $$('.reveal');

  // Stagger reveal siblings a touch for a more editorial feel.
  revealEls.forEach((el) => {
    const parent = el.parentElement;
    if (!parent) return;
    const siblings = Array.from(parent.children).filter((child) => child.classList.contains('reveal'));
    if (siblings.length > 1) {
      el.style.setProperty('--delay', (siblings.indexOf(el) * 0.07).toFixed(2) + 's');
    }
  });

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-in'));
  } else {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -48px 0px' });
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  const counters = $$('[data-count]');
  const animateCounter = (el) => {
    const target = parseInt(el.dataset.count, 10);
    if (!Number.isFinite(target)) return;
    if (reduceMotion) { el.textContent = String(target); return; }
    const start = target > 1000 ? target - 80 : 0;
    const duration = 1500;
    const started = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - started) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(start + (target - start) * eased));
      if (progress < 1) window.requestAnimationFrame(tick);
    };
    window.requestAnimationFrame(tick);
  };

  if (counters.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      counters.forEach((el) => { el.textContent = el.dataset.count; });
    } else {
      const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.5 });
      counters.forEach((el) => counterObserver.observe(el));
    }
  }

  /* ----------------------------------------------------------
     Scrollspy
     ---------------------------------------------------------- */
  const sectionIds = ['story', 'meads', 'craft', 'gallery', 'visit'];
  const navLinks = $$('.site-nav a, .mobile-nav a');

  if ('IntersectionObserver' in window && navLinks.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navLinks.forEach((link) => {
          const matches = link.getAttribute('href') === '#' + id;
          if (matches) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });

    sectionIds.forEach((id) => {
      const section = document.getElementById(id);
      if (section) spy.observe(section);
    });
  }

  /* ----------------------------------------------------------
     Mead filters
     ---------------------------------------------------------- */
  const filterButtons = $$('.filter-pill');
  const meadCards = $$('.mead-card');
  const meadCount = $('#meadCount');
  const meadGrid = $('#meadGrid');
  const meadSwipe = $('.mead-swipe');

  const applyFilter = (filter) => {
    let visible = 0;
    meadCards.forEach((card) => {
      const match = filter === 'all' || card.dataset.category === filter;
      card.classList.toggle('is-filtered-away', !match);
      if (match) {
        visible += 1;
        if (!reduceMotion && typeof card.animate === 'function') {
          card.animate(
            [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }],
            { duration: 420, easing: 'cubic-bezier(.22,.68,.16,1)' }
          );
        }
      }
    });
    if (meadCount) meadCount.textContent = visible + (visible === 1 ? ' mead' : ' meads');
    if (meadSwipe) meadSwipe.hidden = visible <= 1;
    if (meadGrid) {
      window.requestAnimationFrame(() => {
        meadGrid.scrollTo({ left: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      });
    }
  };

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      filterButtons.forEach((btn) => {
        btn.classList.toggle('is-active', btn === button);
        btn.setAttribute('aria-pressed', btn === button ? 'true' : 'false');
      });
      applyFilter(button.dataset.filter || 'all');
    });
  });

  /* ----------------------------------------------------------
     Card tilt (subtle, desktop only)
     ---------------------------------------------------------- */
  if (finePointer && !reduceMotion) {
    meadCards.forEach((card) => {
      const visual = $('.mead-card__visual', card);
      if (!visual) return;
      card.addEventListener('pointermove', (event) => {
        const rect = visual.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width - 0.5;
        const py = (event.clientY - rect.top) / rect.height - 0.5;
        visual.style.transform = `perspective(900px) rotateX(${(-py * 3.5).toFixed(2)}deg) rotateY(${(px * 3.5).toFixed(2)}deg)`;
      });
      card.addEventListener('pointerleave', () => {
        visual.style.transform = '';
      });
    });
  }

  /* ----------------------------------------------------------
     Copy discount code
     ---------------------------------------------------------- */
  const toast = $('#toast');
  let toastTimer = null;

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2600);
  };

  const legacyCopy = (text) => {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let success = false;
    try { success = document.execCommand('copy'); } catch (err) { success = false; }
    area.remove();
    return success;
  };

  $$('[data-copy]').forEach((button) => {
    button.addEventListener('click', async () => {
      const text = button.dataset.copy;
      let copied = false;
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(text);
          copied = true;
        } catch (err) { copied = false; }
      }
      if (!copied) copied = legacyCopy(text);
      showToast(copied ? `Code copied — Skål!` : `Use code ${text} at checkout`);
    });
  });

  /* ----------------------------------------------------------
     Live hours (Erie, PA time)
     ---------------------------------------------------------- */
  const schedule = {
    5: { start: 16 * 60, end: 20 * 60, label: '4:00 – 8:00 PM' }, // Friday
    6: { start: 13 * 60, end: 20 * 60, label: '1:00 – 8:00 PM' }  // Saturday
  };
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  const formatMinutes = (minutes) => {
    const h24 = Math.floor(minutes / 60);
    const m = minutes % 60;
    const suffix = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
  };

  const getErieNow = () => {
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: TZ, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
      }).formatToParts(new Date());
      const map = {};
      parts.forEach((part) => { map[part.type] = part.value; });
      const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      return {
        day: dayMap[map.weekday],
        minutes: parseInt(map.hour, 10) * 60 + parseInt(map.minute, 10)
      };
    } catch (err) {
      const now = new Date();
      return { day: now.getDay(), minutes: now.getHours() * 60 + now.getMinutes() };
    }
  };

  const erieClock = () => {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: TZ, hour: 'numeric', minute: '2-digit'
      }).format(new Date());
    } catch (err) {
      return new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    }
  };

  const visitStatus = $('#visitStatus');
  const visitTitle = $('#visitStatusTitle');
  const visitDetail = $('#visitStatusDetail');
  const heroStatus = $('#heroStatus');
  const heroStatusText = $('#heroStatusText');

  const updateHours = () => {
    const now = getErieNow();
    const today = schedule[now.day];
    let isOpen = false;
    let title = 'Closed now';
    let detail = '';

    if (today && now.minutes >= today.start && now.minutes < today.end) {
      isOpen = true;
      title = 'Open now';
      detail = `Until ${formatMinutes(today.end)} · Erie time ${erieClock()}`;
    } else {
      // Find the next open day (today included, if it hasn't opened yet).
      let nextDay = null;
      let nextStart = null;
      for (let i = 0; i <= 7; i += 1) {
        const d = (now.day + i) % 7;
        const s = schedule[d];
        if (!s) continue;
        if (i === 0 && now.minutes >= s.end) continue;
        nextDay = d;
        nextStart = s.start;
        break;
      }
      if (nextDay !== null) {
        const dayLabel = nextDay === now.day ? 'today' : dayNames[nextDay];
        detail = `Opens ${dayLabel} at ${formatMinutes(nextStart)} · Erie time ${erieClock()}`;
      } else {
        detail = `Erie time ${erieClock()}`;
      }
    }

    if (visitStatus && visitTitle && visitDetail) {
      visitStatus.classList.toggle('is-open', isOpen);
      visitTitle.textContent = title;
      visitDetail.textContent = detail;
    }
    if (heroStatus && heroStatusText) {
      heroStatus.classList.toggle('is-open', isOpen);
      heroStatusText.textContent = isOpen ? `Open now · until ${formatMinutes(today.end)}` : 'Fri 4–8 · Sat 1–8';
    }

    $$('.hours tr[data-day]').forEach((row) => {
      row.classList.toggle('is-today', Number(row.dataset.day) === now.day);
    });
  };

  updateHours();
  window.setInterval(updateHours, 60000);

  /* ----------------------------------------------------------
     Gallery lightbox
     ---------------------------------------------------------- */
  const lightbox = $('#lightbox');
  const galleryItems = $$('.gallery__item');

  if (lightbox && galleryItems.length && typeof lightbox.showModal === 'function') {
    const lightboxImg = $('#lightboxImg');
    const lightboxCaption = $('#lightboxCaption');
    const lightboxCount = $('#lightboxCount');
    const prevBtn = $('#lightboxPrev');
    const nextBtn = $('#lightboxNext');
    const closeBtn = $('#lightboxClose');
    let current = 0;
    let lastTrigger = null;
    let touchStartX = null;

    const renderLightbox = () => {
      const item = galleryItems[current];
      const image = $('img', item);
      const full = item.dataset.full || (image ? image.src : '');
      if (lightboxImg) {
        lightboxImg.src = full;
        lightboxImg.alt = image ? image.alt : '';
      }
      if (lightboxCaption) lightboxCaption.textContent = item.dataset.caption || '';
      if (lightboxCount) {
        lightboxCount.textContent = `${current + 1} / ${galleryItems.length}`;
      }
    };

    const openLightbox = (index) => {
      current = (index + galleryItems.length) % galleryItems.length;
      lastTrigger = document.activeElement;
      renderLightbox();
      lightbox.showModal();
      document.body.classList.add('is-locked');
    };

    const closeLightbox = () => {
      if (lightbox.open) lightbox.close();
    };

    const step = (direction) => {
      current = (current + direction + galleryItems.length) % galleryItems.length;
      renderLightbox();
    };

    galleryItems.forEach((item, index) => {
      item.addEventListener('click', () => openLightbox(index));
    });

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (prevBtn) prevBtn.addEventListener('click', () => step(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => step(1));

    lightbox.addEventListener('cancel', (event) => {
      event.preventDefault();
      closeLightbox();
    });

    lightbox.addEventListener('close', () => {
      document.body.classList.remove('is-locked');
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus({ preventScroll: true });
      }
    });

    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });

    lightbox.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); step(1); }
    });

    if (lightboxImg) {
      lightboxImg.addEventListener('pointerdown', (event) => { touchStartX = event.clientX; });
      lightboxImg.addEventListener('pointerup', (event) => {
        if (touchStartX === null) return;
        const delta = event.clientX - touchStartX;
        touchStartX = null;
        if (Math.abs(delta) > 55) step(delta > 0 ? -1 : 1);
      });
      lightboxImg.addEventListener('pointercancel', () => { touchStartX = null; });
    }
  }

  /* ----------------------------------------------------------
     Newsletter (front-end demo — no server)
     ---------------------------------------------------------- */
  const form = $('#newsletterForm');
  const emailInput = $('#newsletterEmail');
  const message = $('#newsletterMsg');

  if (form && emailInput && message) {
    const button = $('button[type="submit"]', form);
    const buttonMarkup = button ? button.innerHTML : '';
    const defaultMessage = message.textContent;

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const value = emailInput.value.trim();
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);

      if (!valid) {
        emailInput.setAttribute('aria-invalid', 'true');
        message.textContent = 'Please enter a valid email address.';
        message.className = 'newsletter__msg is-error';
        emailInput.focus();
        return;
      }

      emailInput.removeAttribute('aria-invalid');
      message.className = 'newsletter__msg';
      message.textContent = 'Adding you to the list…';
      if (button) {
        button.disabled = true;
        button.textContent = 'Joining…';
      }

      // Demo only: store locally so the interaction feels complete.
      try {
        const key = 'ironstone-mead-hall';
        const list = JSON.parse(localStorage.getItem(key) || '[]');
        if (!list.includes(value)) list.push(value);
        localStorage.setItem(key, JSON.stringify(list));
      } catch (err) { /* private mode */ }

      window.setTimeout(() => {
        form.reset();
        emailInput.removeAttribute('aria-invalid');
        message.textContent = "You're on the list. Skål!";
        message.className = 'newsletter__msg is-success';
        if (button) {
          button.disabled = false;
          button.innerHTML = buttonMarkup;
        }
        window.setTimeout(() => {
          message.textContent = defaultMessage;
          message.className = 'newsletter__msg';
        }, 6000);
      }, 750);
    });

    emailInput.addEventListener('input', () => {
      if (emailInput.getAttribute('aria-invalid') === 'true') {
        emailInput.removeAttribute('aria-invalid');
        message.textContent = defaultMessage;
        message.className = 'newsletter__msg';
      }
    });
  }

  /* ----------------------------------------------------------
     Footer year
     ---------------------------------------------------------- */
  const year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
