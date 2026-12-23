// Cart counter in the header
document.addEventListener('kwins:cart', function (event) {
  document.querySelectorAll('.kwins-cart-count').forEach(function (badge) {
    badge.textContent = event.detail.count;
    badge.dataset.count = event.detail.count;
    badge.classList.remove('is-bump');
    void badge.offsetWidth;
    badge.classList.add('is-bump');
  });
});

// Cart page
document.addEventListener('DOMContentLoaded', function () {
  const data = window.kwinsCart;
  const items = document.querySelector('.cart-items');

  if (!data || !items) {
    return;
  }

  const queue = new Map();
  let busy = false;

  const text = function (root, selector, value) {
    const element = root.querySelector(selector + '');

    if (element) {
      element.textContent = value;
    }
  };

  const totals = function (result) {
    text(document, '.cart-sum', result.sum);
    text(document, '.cart-discount', result.discount);
    text(document, '.cart-total', result.total);
    document.dispatchEvent(new CustomEvent('kwins:cart', { detail: { count: result.count } }));

    if (!result.count) {
      document.body.classList.add('kwins-cart-is-empty');
    }
  };

  const request = function (action, fields) {
    const body = new FormData();

    body.append('action', action);
    body.append('nonce', data.nonce);
    Object.keys(fields).forEach(function (key) {
      body.append(key, fields[key]);
    });

    return fetch(data.ajax, { method: 'POST', body: body, credentials: 'same-origin' }).then(function (response) {
      return response.json();
    });
  };

  const collapse = function (row) {
    row.style.height = row.offsetHeight + 'px';
    row.offsetHeight;
    row.classList.add('is-removing');
    row.style.height = '0px';
    setTimeout(function () {
      row.remove();
    }, 300);
  };

  const send = function () {
    if (busy || !queue.size) {
      return;
    }

    const [row, qty] = queue.entries().next().value;

    queue.delete(row);
    busy = true;

    request('kwins_cart_update', { key: row.dataset.key, qty: qty })
      .then(function (result) {
        if (!result.success) {
          return;
        }

        if (!queue.has(row)) {
          text(row, '.cart-line-total', result.data.line);
        }

        totals(result.data);
      })
      .finally(function () {
        busy = false;
        send();
      });
  };

  const save = function (row, qty) {
    qty = Math.max(0, qty);
    row.dataset.qty = qty;
    text(row, '.cart-qty-value', qty);

    if (!qty) {
      collapse(row);
    }

    queue.set(row, qty);
    send();
  };

  items.addEventListener('click', function (event) {
    const row = event.target.closest('.kwins-cart-item');

    if (!row || row.classList.contains('is-removing')) {
      return;
    }

    const value = row.querySelector('.cart-qty-value');
    const qty = row.dataset.qty ? parseInt(row.dataset.qty, 10) : parseInt(value.textContent, 10);

    if (event.target.closest('.cart-qty-plus')) {
      event.preventDefault();
      save(row, qty + 1);
    } else if (event.target.closest('.cart-qty-minus')) {
      event.preventDefault();
      save(row, qty - 1);
    } else if (event.target.closest('.cart-remove')) {
      event.preventDefault();
      save(row, 0);
    }
  });

  const clear = document.querySelector('.cart-clear a');

  if (clear) {
    clear.addEventListener('click', function (event) {
      event.preventDefault();
      items.querySelectorAll('.kwins-cart-item').forEach(collapse);
      request('kwins_cart_clear', {}).then(function (result) {
        if (result.success) {
          totals(result.data);
        }
      });
    });
  }
});
