    gsap.registerPlugin(ScrollTrigger);

    /* ──────────────────────────────
       LENIS SMOOTH SCROLL
    ────────────────────────────── */
    let lenis = null;
    try {
      lenis = new Lenis({
        duration: 1.45,
        easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(time => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } catch(e) {
      console.warn('Lenis failed to load, falling back to native scroll.', e);
    }

    /* ──────────────────────────────
       NAV BLUR ON SCROLL
    ────────────────────────────── */
    const navEl = document.getElementById('nav');

    function handleNavScroll(scrollY) {
      if (scrollY > 60) {
        navEl.classList.add('scrolled');
      } else {
        navEl.classList.remove('scrolled');
      }
    }

    if (lenis) {
      lenis.on('scroll', ({ scroll }) => handleNavScroll(scroll));
    } else {
      window.addEventListener('scroll', () => handleNavScroll(window.scrollY), { passive: true });
    }

    /* ──────────────────────────────
       CUSTOM CURSOR
    ────────────────────────────── */
    const cursor = document.getElementById('cursor');
    const ring   = document.getElementById('cursorRing');
    let mx = 0, my = 0, rx = 0, ry = 0;

    document.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      gsap.to(cursor, { x: mx, y: my, duration: 0.08, ease: 'power1.out' });
    });

    (function followRing() {
      rx += (mx - rx) * 0.1;
      ry += (my - ry) * 0.1;
      gsap.set(ring, { x: rx, y: ry });
      requestAnimationFrame(followRing);
    })();

    document.querySelectorAll('a, button, .amenity, .split-img, .room-btn').forEach(el => {
      el.addEventListener('mouseenter', () => cursor.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-hover'));
    });

    /* ──────────────────────────────
       PRELOADER
    ────────────────────────────── */
    const chars = document.querySelectorAll('.preloader .char');
    const bar   = document.getElementById('preloaderBar');

    const tl = gsap.timeline({ onComplete: initScrollAnimations });

    tl.to(chars, {
      y: 0,
      duration: 0.85,
      stagger: 0.07,
      ease: 'power4.out',
    })
    .to(bar, {
      width: '100%',
      duration: 0.7,
      ease: 'power2.inOut',
    }, '-=0.3')
    .to('#preloader', {
      yPercent: -100,
      duration: 1.2,
      ease: 'power4.inOut',
      delay: 0.35,
    })
    // Nav entrance
    .from('#nav', {
      y: -30, opacity: 0,
      duration: 0.6, ease: 'power2.out',
    }, '-=0.5')
    // Hero title line-by-line reveal
    .to('#heroTitle .inner', {
      y: 0,
      duration: 1.15,
      stagger: 0.1,
      ease: 'power4.out',
    }, '-=0.4')
    // Fade in supporting elements
    .to(['#heroEye', '#heroSub', '#heroBtn', '#heroScroll', '#heroSideR', '#heroSideL'], {
      opacity: 1, y: 0,
      duration: 0.8,
      stagger: 0.07,
      ease: 'power2.out',
    }, '-=0.55')
    // Floating cards
    .to(['#cardLeft', '#cardRight'], {
      opacity: 1,
      duration: 1,
      stagger: 0.15,
      ease: 'power2.out',
    }, '-=0.7');

    /* ──────────────────────────────
       SCROLL ANIMATIONS
    ────────────────────────────── */
    function initScrollAnimations() {

      /* ── HERO: zoom + darken + fade content on scroll ── */
      const heroTL = gsap.timeline({
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: '+=90%',
          scrub: 1.2,
          pin: true,
        }
      });
      heroTL
        // bg image scales up (zoom in)
        .to('#heroBg img', { scale: 1.14, ease: 'none' }, 0)
        // dark overlay fades in
        .to('#heroDarken', { backgroundColor: 'rgba(15,13,10,0.72)', ease: 'power1.in' }, 0)
        // title + sub fade up and out
        .to('#heroTitle', { y: -55, opacity: 0, ease: 'power2.in' }, 0)
        .to(['#heroEye','#heroSub','#heroBtn'], { y: -30, opacity: 0, stagger: 0.04, ease: 'power2.in' }, 0)
        // side labels and cards drift
        .to(['#heroSideR','#heroSideL','#heroScroll'], { opacity: 0, ease: 'none' }, 0)
        .to('#cardLeft',  { y: 60, opacity: 0, ease: 'power2.in' }, 0)
        .to('#cardRight', { y: 45, opacity: 0, ease: 'power2.in' }, 0);

      /* ── EXPLORE: panel rises from below — full-width, always dark ── */
      // El wrapper sube (y) + morfea el border-radius; overflow:hidden lo clipea limpio
      gsap.fromTo('#exploreShadow',
        { y: 340, borderRadius: '72px 72px 0 0' },
        { y: 0,   borderRadius: '24px 24px 0 0',
          ease: 'none',
          scrollTrigger: {
            trigger: '#hero', start: 'top top', end: '+=90%', scrub: 1.4
          }
        }
      );

      /* ── EXPLORE content — una sola animación limpia por elemento ── */
      gsap.from('.explore-label', {
        y: 40, opacity: 0, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: '#explore', start: 'top 75%' }
      });
      gsap.from('.explore-title', {
        y: 60, opacity: 0, duration: 1.2, ease: 'power4.out',
        scrollTrigger: { trigger: '#explore', start: 'top 70%' },
        delay: 0.1
      });
      gsap.from('.explore-body', {
        y: 30, opacity: 0, duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: '#explore', start: 'top 60%' },
        delay: 0.2
      });

      /* ── WORD SWAP: "Visible" → "Yours." ── */
      // Fijar el estado inicial de la palabra CTA (abajo, fuera de vista)
      gsap.set('.eb-w2', { yPercent: 110 });

      ScrollTrigger.create({
        trigger: '#explore',
        start: 'top 38%',
        once: true,
        onEnter() {
          gsap.timeline({ delay: 1.1 })
            // "Visible" sube y desaparece
            .to('.eb-w1', {
              yPercent: -115,
              duration: 0.42,
              ease: 'power3.in'
            })
            // "Yours." entra desde abajo en bronze
            .to('.eb-w2', {
              yPercent: 0,
              duration: 0.52,
              ease: 'power3.out'
            }, '-=0.08');
        }
      });

      /* ── MAP SECTION ── */
      gsap.to('.map-count .inner', {
        y: 0, duration: 0.9, ease: 'power4.out',
        scrollTrigger: { trigger: '.map-count', start: 'top bottom-=80' }
      });
      gsap.from('.map-title', {
        y: 55, opacity: 0, duration: 1.2, ease: 'power4.out',
        scrollTrigger: { trigger: '.map-title', start: 'top bottom-=80' }
      });
      gsap.from(['.map-body', '.map-link'], {
        y: 30, opacity: 0, duration: 0.85, stagger: 0.12, ease: 'power3.out',
        scrollTrigger: { trigger: '.map-body', start: 'top bottom-=50' }
      });

      /* ── HORIZONTAL SPLIT ── */
      gsap.to('#splitA', {
        xPercent: -12,
        ease: 'none',
        scrollTrigger: {
          trigger: '#split-section',
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.2,
        }
      });
      gsap.to('#splitB', {
        xPercent: 12,
        ease: 'none',
        scrollTrigger: {
          trigger: '#split-section',
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.2,
        }
      });

      /* Split images clip-path reveal */
      ['#si1', '#si2', '#si3'].forEach((sel, i) => {
        gsap.to(sel, {
          clipPath: 'inset(0% 0 0 0)',
          duration: 1.3, ease: 'power4.inOut',
          delay: i * 0.12,
          scrollTrigger: { trigger: sel, start: 'top bottom-=60' }
        });
      });

      /* ── AMENITIES ── */
      gsap.from(['.amenities-title', '.amenities-desc'], {
        y: 40, opacity: 0, duration: 0.9, stagger: 0.14, ease: 'power3.out',
        scrollTrigger: { trigger: '.amenities-head', start: 'top bottom-=80' }
      });

      document.querySelectorAll('.amenity').forEach((el, i) => {
        gsap.to(el, {
          clipPath: 'inset(0 0 0% 0)',
          duration: 1.3, ease: 'power4.inOut', delay: i * 0.14,
          scrollTrigger: { trigger: el, start: 'top bottom-=60' }
        });
      });

      /* ── CTA SECTION ── */
      gsap.to('.cta-label .inner', {
        y: 0, duration: 0.8, ease: 'power3.out',
        scrollTrigger: { trigger: '.cta-label', start: 'top bottom-=60' }
      });
      document.querySelectorAll('.cta-title-line .inner').forEach((el, i) => {
        gsap.to(el, {
          y: 0, duration: 1.1, ease: 'power4.out', delay: i * 0.1,
          scrollTrigger: { trigger: el, start: 'top bottom-=40' }
        });
      });
      gsap.from('.cta-form', {
        y: 25, opacity: 0, duration: 0.8, ease: 'power3.out',
        scrollTrigger: { trigger: '.cta-form', start: 'top bottom-=40' }
      });
    }

    /* ──────────────────────────────
       ROOMS — SCROLL DRIVEN
    ────────────────────────────── */
    const roomsData = [
      { name: 'The Vault',     detail: '240 m² · Arctic Collection',  num: '01' },
      { name: 'Back Space',    detail: '180 m² · Coastal Collection', num: '02' },
      { name: 'Lower Hall',    detail: '320 m² · Forest Collection',  num: '03' },
      { name: 'The Luminary',  detail: '195 m² · Horizon Collection', num: '04' },
      { name: 'The Corridor',  detail: '160 m² · Urban Collection',   num: '05' },
    ];
    const RS_COUNT = roomsData.length;

    // Set section height = 100vh * count so we have scroll room
    document.getElementById('roomsScroll').style.height = `${RS_COUNT * 100}vh`;
    document.getElementById('rsTotNum').textContent = RS_COUNT;

    const rsBgItems  = document.querySelectorAll('.rs-bg-item');
    const rsNumBg    = document.getElementById('rsNumBg');
    const rsName     = document.getElementById('rsName');
    const rsDetail   = document.getElementById('rsDetail');
    const rsCurNum   = document.getElementById('rsCurNum');
    const rsFill     = document.getElementById('rsProgressFill');

    let rsActive = 0;

    function switchRoom(idx) {
      if (idx === rsActive) return;
      rsActive = idx;
      const room = roomsData[idx];

      // swap background
      rsBgItems.forEach((el, i) => el.classList.toggle('active', i === idx));

      // ghost number flip
      gsap.to(rsNumBg, {
        opacity: 0, y: 30, duration: 0.25,
        onComplete: () => {
          rsNumBg.textContent = room.num;
          gsap.to(rsNumBg, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' });
        }
      });

      // name slide
      gsap.to(rsName, {
        y: -22, opacity: 0, duration: 0.25,
        onComplete: () => {
          rsName.textContent = room.name;
          gsap.fromTo(rsName, { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out' });
        }
      });

      rsDetail.textContent = room.detail;
      rsCurNum.textContent = idx + 1;
    }

    ScrollTrigger.create({
      trigger: '#roomsScroll',
      start: 'top top',
      end: 'bottom bottom',
      onUpdate(self) {
        // which room are we on?
        const idx = Math.min(
          Math.floor(self.progress * RS_COUNT),
          RS_COUNT - 1
        );
        switchRoom(idx);
        // progress bar fills across the full section
        rsFill.style.width = `${self.progress * 100}%`;
      }
    });

