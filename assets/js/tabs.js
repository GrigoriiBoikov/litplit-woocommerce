// Tabs on the custom projects page
document.addEventListener('DOMContentLoaded', function () {
  const panes = document.querySelectorAll('.kwins-tab-pane');

  if (!panes.length) {
    return;
  }

  const show = function (id) {
    const target = document.getElementById(id);

    if (!target || !target.classList.contains('kwins-tab-pane')) {
      return false;
    }

    panes.forEach(function (pane) {
      pane.classList.toggle('is-active', pane === target);
    });

    closeDrops();

    return true;
  };

  const closeDrops = function () {
    document.querySelectorAll('.kwins-tab-drop.is-open').forEach(function (drop) {
      drop.classList.remove('is-open');
    });
  };

  if (window.location.hash) {
    show(window.location.hash.slice(1));
  }

  document.addEventListener('click', function (event) {
    const toggle = event.target.closest('.kwins-tab-drop__toggle');

    if (toggle) {
      event.preventDefault();
      event.stopPropagation();
      toggle.closest('.kwins-tab-drop').classList.toggle('is-open');
      return;
    }

    const link = event.target.closest('.kwins-tab-pane a[href^="#"]');

    if (!link || !show(link.getAttribute('href').slice(1))) {
      if (!event.target.closest('.kwins-tab-drop')) {
        closeDrops();
      }
      return;
    }

    event.preventDefault();
    event.stopPropagation();
  }, true);
});
