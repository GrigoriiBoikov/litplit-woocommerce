// Custom select
document.addEventListener('DOMContentLoaded', function () {
  const selects = document.querySelectorAll('.kwins-select');

  if (!selects.length) {
    return;
  }

  const close = function (except) {
    selects.forEach(function (select) {
      if (select !== except) {
        select.classList.remove('is-open');
      }
    });
  };

  selects.forEach(function (select) {
    const value = select.querySelector('.kwins-select__value');
    const toggle = select.querySelector('.kwins-select__toggle');

    if (!toggle) {
      return;
    }

    toggle.addEventListener('click', function () {
      close(select);

      if (select.querySelectorAll('.kwins-select__option').length > 1) {
        select.classList.toggle('is-open');
      }
    });

    select.querySelectorAll('.kwins-select__option').forEach(function (option) {
      option.addEventListener('click', function () {
        select.querySelectorAll('.kwins-select__option').forEach(function (item) {
          item.classList.toggle('is-current', item === option);
        });

        value.textContent = option.textContent;
        select.classList.remove('is-open');
        select.dispatchEvent(new CustomEvent('kwins:select', { bubbles: true }));
      });
    });
  });

  document.addEventListener('click', function (event) {
    if (!event.target.closest('.kwins-select')) {
      close(null);
    }
  });
});
