// Live search: exact match first, then Fuse.js
document.addEventListener('DOMContentLoaded', function () {
  const data = window.kwinsSearch;
  const forms = document.querySelectorAll('.product-search');

  if (!data || !forms.length) {
    return;
  }

  let index = null;
  let fuse = null;
  let timer;

  const escape = function (value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  };

  const load = function () {
    if (!index) {
      index = fetch(data.ajax + '?action=kwins_search_index&nonce=' + encodeURIComponent(data.nonce), { credentials: 'same-origin' })
        .then(function (response) {
          return response.json();
        })
        .then(function (result) {
          const items = result.success ? result.data : [];

          if (window.Fuse) {
            fuse = new window.Fuse(items, {
              keys: [
                { name: 'name', weight: 0.75 },
                { name: 'sku', weight: 0.25 },
              ],
              threshold: 0.4,
              ignoreLocation: true,
              minMatchCharLength: 2,
            });
          }

          return items;
        })
        .catch(function () {
          index = null;
          return [];
        });
    }

    return index;
  };

  const find = function (items, query) {
    const tokens = query.toLowerCase().split(/\s+/).filter(function (token) {
      return token.length >= 2;
    });
    const exact = items.filter(function (item) {
      const haystack = (item.name + ' ' + item.sku).toLowerCase();

      return tokens.every(function (token) {
        return haystack.indexOf(token) !== -1;
      });
    });

    if (exact.length || !fuse) {
      return exact;
    }

    return fuse.search(query).map(function (row) {
      return row.item;
    });
  };

  const results = function (query) {
    return data.search + '?s=' + encodeURIComponent(query) + '&post_type=product';
  };

  const drop = function (wrap) {
    let element = wrap.querySelector('.kwins-search-drop');

    if (!element) {
      element = document.createElement('div');
      element.className = 'kwins-search-drop';
      wrap.appendChild(element);
    }

    return element;
  };

  const hide = function (except) {
    document.querySelectorAll('.kwins-search-drop.is-open').forEach(function (element) {
      if (element !== except) {
        element.classList.remove('is-open');
      }
    });
  };

  const render = function (wrap, items, query) {
    const element = drop(wrap);
    let html = '';

    if (!items.length) {
      html = '<div class="kwins-search-drop__empty">Nothing found</div>';
    } else {
      html = items.slice(0, 5).map(function (item) {
        const image = item.image
          ? '<img class="kwins-search-drop__img" src="' + escape(item.image) + '" alt="" width="48" height="48" loading="lazy">'
          : '<span class="kwins-search-drop__img"></span>';
        return '<a class="kwins-search-drop__item" href="' + escape(item.url) + '">' + image
          + '<span class="kwins-search-drop__body"><span class="kwins-search-drop__name">' + escape(item.name) + '</span>'
          + '<span class="kwins-search-drop__meta"><span class="kwins-search-drop__price">' + escape(item.price) + '</span></span></span></a>';
      }).join('');

      if (items.length > 5) {
        html += '<a class="kwins-search-drop__all" href="' + escape(results(query)) + '">View all (' + items.length + ')</a>';
      }
    }

    element.innerHTML = html;
    hide(element);
    element.classList.add('is-open');
  };

  forms.forEach(function (form) {
    const input = form.querySelector('.product-search__input');
    const wrap = form.querySelector('.product-search__field') || form;
    const type = document.createElement('input');

    type.type = 'hidden';
    type.name = 'post_type';
    type.value = 'product';
    form.appendChild(type);

    if (!input) {
      return;
    }

    input.setAttribute('autocomplete', 'off');
    input.addEventListener('focus', load);
    input.addEventListener('input', function () {
      const query = input.value.trim();

      clearTimeout(timer);

      if (query.length < 2) {
        hide(null);
        return;
      }

      timer = setTimeout(function () {
        load().then(function (items) {
          if (input.value.trim() === query) {
            render(wrap, find(items, query), query);
          }
        });
      }, 200);
    });
  });

  document.addEventListener('click', function (event) {
    if (!event.target.closest('.product-search__field, .kwins-search-drop')) {
      hide(null);
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      hide(null);
    }
  });
});
