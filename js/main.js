/**
 * Aura Massage Lviv — DEMO site UI
 * Vanilla JS only. No external requests except Web3Forms on form submit.
 */
(function () {
  'use strict';

  var cfg = window.KS_CONFIG || {};
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.documentElement.classList.add('js');

  /* Preloader */
  window.addEventListener('load', function () {
    var preloader = document.querySelector('.preloader');
    if (preloader) {
      setTimeout(function () { preloader.remove(); }, reducedMotion ? 150 : 900);
    }
  });

  /* Sticky header */
  var header = document.querySelector('.header');
  if (header) {
    function onScroll() {
      header.classList.toggle('header--scrolled', window.scrollY > 120);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* Mobile menu */
  var burger = document.querySelector('.burger');
  var mobileNav = document.querySelector('.mobile-nav');
  if (burger && mobileNav) {
    burger.addEventListener('click', function () {
      var open = burger.getAttribute('aria-expanded') === 'true';
      burger.setAttribute('aria-expanded', String(!open));
      mobileNav.classList.toggle('is-open', !open);
      mobileNav.setAttribute('aria-hidden', String(open));
      document.body.style.overflow = !open ? 'hidden' : '';
    });

    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        burger.setAttribute('aria-expanded', 'false');
        mobileNav.classList.remove('is-open');
        mobileNav.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      });
    });
  }

  /* Scroll reveal */
  var revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length) {
    if (reducedMotion) {
      revealEls.forEach(function (el) { el.classList.add('is-visible'); });
    } else if ('IntersectionObserver' in window) {
      var revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
      );
      revealEls.forEach(function (el) { revealObserver.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add('is-visible'); });
    }
  }

  /* Hero parallax */
  var heroBg = document.querySelector('.hero__bg-image');
  if (heroBg && !reducedMotion) {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (!ticking) {
        requestAnimationFrame(function () {
          heroBg.style.transform = 'translate3d(0, ' + (window.scrollY * 0.35) + 'px, 0)';
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  /* Counters */
  function animateCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    if (reducedMotion || isNaN(target)) {
      el.textContent = target + suffix;
      return;
    }
    var start = performance.now();
    var duration = 1500;
    function step(now) {
      var progress = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var counters = document.querySelectorAll('[data-count]');
  if (counters.length && 'IntersectionObserver' in window) {
    var counterObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach(function (c) { counterObserver.observe(c); });
  }

  /* Reviews carousel */
  var track = document.querySelector('.reviews__track');
  var dots = document.querySelectorAll('.reviews__dot');
  if (track && dots.length) {
    var cards = track.querySelectorAll('.review-card');
    var current = 0;
    var autoplayId = null;

    function goTo(index) {
      current = (index + cards.length) % cards.length;
      track.scrollTo({
        left: cards[current].offsetLeft - track.offsetLeft,
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
      dots.forEach(function (d, i) {
        d.classList.toggle('is-active', i === current);
        d.setAttribute('aria-selected', String(i === current));
      });
    }

    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () { goTo(i); });
    });

    function startAutoplay() {
      if (reducedMotion) return;
      stopAutoplay();
      autoplayId = setInterval(function () { goTo(current + 1); }, 5000);
    }
    function stopAutoplay() {
      if (autoplayId) clearInterval(autoplayId);
    }

    track.addEventListener('mouseenter', stopAutoplay);
    track.addEventListener('mouseleave', startAutoplay);
    startAutoplay();
  }

  /* FAQ */
  document.querySelectorAll('.faq__question').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq__item');
      var answer = item.querySelector('.faq__answer');
      var isOpen = item.classList.contains('is-open');

      document.querySelectorAll('.faq__item.is-open').forEach(function (openItem) {
        if (openItem !== item) {
          openItem.classList.remove('is-open');
          openItem.querySelector('.faq__question').setAttribute('aria-expanded', 'false');
          openItem.querySelector('.faq__answer').style.maxHeight = '0';
        }
      });

      item.classList.toggle('is-open', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
      answer.style.maxHeight = !isOpen ? answer.scrollHeight + 'px' : '0';
    });
  });

  /* WhatsApp & Google Calendar links */
  var waText = encodeURIComponent('Вітаю! Хочу записатись на масаж у Aura Massage Lviv.');
  document.querySelectorAll('[data-whatsapp]').forEach(function (el) {
    if (cfg.whatsapp) {
      el.href = 'https://wa.me/' + cfg.whatsapp + '?text=' + waText;
      el.target = '_blank';
      el.rel = 'noopener noreferrer';
    }
  });

  document.querySelectorAll('[data-gcal]').forEach(function (el) {
    if (cfg.googleCalendar) {
      el.href = cfg.googleCalendar;
      el.target = '_blank';
      el.rel = 'noopener noreferrer';
    }
  });

  /* Booking form → Web3Forms (disabled in demo) */
  var form = document.getElementById('booking-form');
  if (form && cfg.isDemo && !cfg.web3formsKey) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var statusEl = form.querySelector('.form__status');
      statusEl.className = 'form__status is-error';
      statusEl.textContent = 'Демо-режим: форма не надсилає заявки. У робочій версії підключається Web3Forms.';
    });
  } else if (form && cfg.web3formsKey) {
    var statusEl = form.querySelector('.form__status');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      statusEl.className = 'form__status';
      statusEl.textContent = '';

      var valid = true;
      form.querySelectorAll('[required]').forEach(function (field) {
        var group = field.closest('.form__group');
        if (!field.value.trim()) {
          group.classList.add('is-invalid');
          valid = false;
        } else {
          group.classList.remove('is-invalid');
        }
      });
      if (!valid) return;

      var submitBtn = form.querySelector('[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Надсилаємо…';

      var formData = new FormData(form);
      formData.append('access_key', cfg.web3formsKey);
      formData.append('subject', 'Новий запис — Aura Massage Lviv');

      fetch('https://api.web3forms.com/submit', { method: 'POST', body: formData })
        .then(function (res) { return res.json(); })
        .then(function (data) {
          if (data.success) {
            statusEl.className = 'form__status is-success';
            statusEl.textContent = 'Дякуємо! Заявку надіслано. Ми зв\'яжемось з вами найближчим часом.';
            form.reset();
          } else {
            throw new Error(data.message || 'error');
          }
        })
        .catch(function () {
          statusEl.className = 'form__status is-error';
          statusEl.textContent = 'Не вдалося надіслати. Спробуйте WhatsApp або зателефонуйте.';
        })
        .finally(function () {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Надіслати заявку';
        });
    });

    form.querySelectorAll('input, select, textarea').forEach(function (field) {
      field.addEventListener('input', function () {
        field.closest('.form__group').classList.remove('is-invalid');
      });
    });
  }
})();