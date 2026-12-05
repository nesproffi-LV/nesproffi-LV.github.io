/**
 * SPLATTER — брызги краски
 * Наведение — лёгкие брызги, нажатие — полный «взрыв».
 * Кнопки: #heroCta, .hero-cta, .hero-trial, .side-menu__cta, .course-drawer__cta, .quiz-option,
 * .atmosphere-cta, .showcase-card__btn--book, .course-card__book
 */
(function() {
  'use strict';

  var COLORS = ['#E8783F', '#C4683D', '#F08A4B'];
  /* Кнопки, у которых брызги летят просто при наведении */
  var HOVER_SELECTORS = '.hero-cta, .hero-trial, .showcase-card__btn--book, .course-card__book';
  var SELECTORS = '#heroCta, .hero-cta, .hero-trial, .side-menu__cta, .course-drawer__cta, .quiz-option, .atmosphere-cta, .showcase-card__btn--book, .course-card__book';
  var HOVER_COOLDOWN = 900;

  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function pickColor() {
    return COLORS[Math.floor(Math.random() * COLORS.length)];
  }

  function drop(fromX, fromY, toX, toY, size, duration, color) {
    var c = color || '#E8783F';
    var d = document.createElement('span');
    d.className = 'paint-drop';
    d.style.cssText =
      'position:fixed;pointer-events:none;z-index:2147483000;border-radius:50%;' +
      'margin:0;padding:0;display:block;box-sizing:border-box;' +
      'width:' + size + 'px;height:' + size + 'px;' +
      'left:' + fromX + 'px;top:' + fromY + 'px;' +
      'background:' + c + ';opacity:0.95;' +
      'box-shadow:0 0 18px ' + c + ', 0 0 40px rgba(232,120,63,0.5);';
    document.body.appendChild(d);

    requestAnimationFrame(function() {
      d.style.transition = 'all ' + duration + 's cubic-bezier(0.1, 0.85, 0.15, 1)';
      d.style.left = toX + 'px';
      d.style.top = toY + 'px';
      d.style.opacity = '0';
      d.style.transform = 'scale(0.2)';
    });
    setTimeout(function(el) { if (el.parentNode) el.parentNode.removeChild(el); }, duration * 1000 + 300, d);
  }

  /* Полный «взрыв» — при нажатии */
  function splatter(el) {
    var r = el.getBoundingClientRect();
    drop(r.left, r.top, r.left - 80, r.top - 60, 26, 2.2, pickColor());
    drop(r.right, r.bottom, r.right + 80, r.bottom + 60, 26, 2.2, pickColor());
    var offsets = [[-2, -2], [6, -4], [-4, 6], [10, 2], [-8, -8]];
    offsets.forEach(function(o) {
      drop(r.left + o[0], r.top + o[1], r.left - 70 + Math.random()*20, r.top - 50 + Math.random()*20, 9 + Math.random()*7, 1.8 + Math.random()*0.5, pickColor());
      drop(r.right + o[0], r.bottom + o[1], r.right + 70 + Math.random()*20, r.bottom + 50 + Math.random()*20, 9 + Math.random()*7, 1.8 + Math.random()*0.5, pickColor());
    });
  }

  /* Лёгкие брызги — при наведении (как у кнопки в «Личной истории») */
  function hoverSplash(el) {
    var r = el.getBoundingClientRect();
    drop(r.left + 4, r.top + r.height / 2, r.left - 46, r.top + r.height / 2 - 26 + Math.random()*20, 8 + Math.random()*4, 1.2, pickColor());
    drop(r.right - 4, r.bottom - r.height / 2, r.right + 46, r.top + r.height / 2 + 24 + Math.random()*20, 8 + Math.random()*4, 1.2, pickColor());
    drop(r.left + r.width * 0.35, r.top + 2, r.left + r.width * 0.15, r.top - 42 - Math.random()*14, 6 + Math.random()*4, 1.1, pickColor());
    drop(r.left + r.width * 0.72, r.bottom - 2, r.left + r.width * 0.88, r.bottom + 42 + Math.random()*14, 6 + Math.random()*4, 1.1, pickColor());
  }

  function onHover(e) {
    if (reduceMotion) return;
    if (e && e.pointerType && e.pointerType !== 'mouse') return;
    var now = Date.now();
    if (now - (this._splashAt || 0) < HOVER_COOLDOWN) return;
    this._splashAt = now;
    hoverSplash(this);
  }

  function onPress(e) {
    if (reduceMotion) return;
    if (e && typeof e.button === 'number' && e.button !== 0) return;
    splatter(this);
  }

  function bind() {
    document.querySelectorAll(SELECTORS).forEach(function(btn) {
      if (btn.dataset.splatter) return;
      btn.dataset.splatter = '1';
      if (window.PointerEvent) {
        btn.addEventListener('pointerdown', onPress);
      } else {
        btn.addEventListener('mousedown', onPress);
        btn.addEventListener('touchstart', onPress, {passive: true});
      }
    });

    document.querySelectorAll(HOVER_SELECTORS).forEach(function(btn) {
      if (btn.dataset.splashHover) return;
      btn.dataset.splashHover = '1';
      if (window.PointerEvent) {
        btn.addEventListener('pointerenter', onHover);
      } else {
        btn.addEventListener('mouseenter', onHover);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bind);
  } else { bind(); }

  if (window.MutationObserver) {
    new MutationObserver(bind).observe(document.body, {childList:true, subtree:true});
  }
})();
