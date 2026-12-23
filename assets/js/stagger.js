// Cards appear one after another
document.addEventListener('DOMContentLoaded', function () {
  const grids = document.querySelectorAll('.kwins-stagger');

  if (!grids.length || !('IntersectionObserver' in window)) {
    return;
  }

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) {
        return;
      }

      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.15 });

  grids.forEach(function (grid) {
    const items = grid.querySelectorAll('.product-card');
    const container = items.length ? items[0].parentElement : null;

    if (!container) {
      return;
    }

    const columns = getComputedStyle(container).gridTemplateColumns.split(' ').length || 1;

    grid.classList.add('is-ready');

    items.forEach(function (item, index) {
      item.style.setProperty('--kwins-delay', (index % columns) * 200 + 'ms');
      observer.observe(item);
    });
  });
});
