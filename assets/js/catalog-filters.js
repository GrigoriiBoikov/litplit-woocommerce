// Catalogue: filters and sorting without a page reload
document.addEventListener('DOMContentLoaded', function () {
  const selects = document.querySelectorAll('.kwins-filters .kwins-select, .kwins-sort');
  const prices = document.querySelectorAll('.kwins-price__input');

  if (!selects.length && !prices.length) {
    return;
  }

  let request = 0;
  let timer;

  const load = function (url) {
    const grid = document.querySelector('.loop-products');
    const current = ++request;

    if (grid) {
      grid.classList.add('is-loading');
    }

    fetch(url.toString())
      .then(function (response) {
        return response.text();
      })
      .then(function (html) {
        if (current !== request) {
          return;
        }

        const fresh = new DOMParser().parseFromString(html, 'text/html').querySelector('.loop-products');
        const old = document.querySelector('.loop-products');

        if (fresh && old) {
          old.replaceWith(fresh);
        }

        window.history.replaceState(null, '', url.toString());
      })
      .catch(function () {
        window.location.href = url.toString();
      });
  };

  const apply = function () {
    const url = new URL(window.location.href);
    const set = function (param, value) {
      if (value) {
        url.searchParams.set(param, value);
      } else {
        url.searchParams.delete(param);
      }
    };

    url.pathname = url.pathname.replace(/\/page\/\d+\/?$/, '/');

    selects.forEach(function (select) {
      const option = select.querySelector('.kwins-select__option.is-current');
      set(select.dataset.param, option ? option.dataset.value : '');
    });

    prices.forEach(function (input) {
      set(input.dataset.param, input.value);
    });

    load(url);
  };

  selects.forEach(function (select) {
    select.addEventListener('kwins:select', apply);
  });

  prices.forEach(function (input) {
    input.addEventListener('input', function () {
      input.value = input.value.replace(/\D/g, '');
      clearTimeout(timer);
      timer = setTimeout(apply, 800);
    });
  });
});
