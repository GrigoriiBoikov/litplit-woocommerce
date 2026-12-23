// Catalogue menu
document.addEventListener('DOMContentLoaded', function () {
  const menu = document.getElementById('kwins-cat-menu');

  if (!menu) {
    return;
  }

  const panel = menu.querySelector('.kwins-cat-menu__panel');
  let current = null;
  let scrollStart = 0;

  const place = function (button) {
    const rect = button.getBoundingClientRect();
    const mobile = window.innerWidth < 768;
    const width = mobile ? window.innerWidth - 40 : Math.min(360, window.innerWidth - 40);
    const left = mobile ? 20 : Math.min(rect.left, window.innerWidth - width - 20);

    panel.style.top = Math.round(rect.bottom + 10) + 'px';
    panel.style.left = Math.round(left) + 'px';
    panel.style.width = Math.round(width) + 'px';
    panel.style.maxHeight = Math.max(200, window.innerHeight - rect.bottom - 30) + 'px';
  };

  const close = function () {
    document.body.classList.remove('kwins-cat-menu-open');
    menu.setAttribute('aria-hidden', 'true');

    if (current) {
      current.closest('.kwins-catalog-btn').classList.remove('is-open');
      current.setAttribute('aria-expanded', 'false');
    }

    current = null;
  };

  const open = function (button) {
    close();
    current = button;
    place(button);
    scrollStart = window.scrollY;
    menu.setAttribute('aria-hidden', 'false');
    button.setAttribute('aria-expanded', 'true');
    button.closest('.kwins-catalog-btn').classList.add('is-open');
    document.body.classList.add('kwins-cat-menu-open');
  };

  document.addEventListener('click', function (event) {
    const button = event.target.closest('.kwins-catalog-btn a');

    if (button) {
      if (event.ctrlKey || event.metaKey) {
        return;
      }

      event.preventDefault();

      if (button === current) {
        close();
      } else {
        open(button);
      }

      return;
    }

    if (current && !panel.contains(event.target)) {
      close();
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      close();
    }
  });

  window.addEventListener('resize', close);
  window.addEventListener('scroll', function () {
    if (current && Math.abs(window.scrollY - scrollStart) > 30) {
      close();
    }
  }, { passive: true });
});
