/* ==========================================================
   زرار الرجوع في الأندرويد: يقفل الشاشة المفتوحة، ويخرج من التطبيق
   بس لما يكون واقف على الشاشة الرئيسية
   ========================================================== */
(function () {
  function openScreens() {
    return Array.prototype.slice.call(document.querySelectorAll('[id$="Screen"].open, [class$="-screen"].open, .screen.open, .sheet.open, .modal.open'));
  }

  function closeTop() {
    const list = openScreens();
    if (!list.length) return false;
    const el = list[list.length - 1];
    const btn = el.querySelector('[data-av-close], [data-close], .av-back, .sheet-close');
    if (btn) {
      btn.click();
    } else {
      el.classList.remove('open');
    }
    document.body.style.overflow = '';
    if (typeof unmountAvatarSprite === 'function') { try { unmountAvatarSprite(); } catch (e) {} }
    if (typeof unmountAvatar3D === 'function') { try { unmountAvatar3D(); } catch (e) {} }
    return true;
  }

  // بينده من الـ MainActivity على ضغطة زرار الرجوع
  window.__androidBack = function () {
    try {
      return closeTop() ? 'handled' : 'exit';
    } catch (e) {
      return 'exit';
    }
  };

  // نفس السلوك في المتصفح
  window.addEventListener('popstate', function () {
    if (closeTop()) {
      try { history.pushState({ appDepth: 1 }, ''); } catch (e) {}
    }
  });
  try { history.replaceState({ appDepth: 0 }, ''); } catch (e) {}
})();
