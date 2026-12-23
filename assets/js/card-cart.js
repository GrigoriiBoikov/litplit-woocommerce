// Catalogue: quantity and cart on a product card
document.addEventListener('DOMContentLoaded', function () {
  const data = window.kwinsCart;
  const queue = new Map();
  let busy = false;

  if (!data) {
    return;
  }

  const send = function () {
    if (busy || !queue.size) {
      return;
    }

    const [product, qty] = queue.entries().next().value;
    const body = new FormData();

    queue.delete(product);
    busy = true;
    body.append('action', 'kwins_cart_set');
    body.append('nonce', data.nonce);
    body.append('product', product);
    body.append('variation', 0);
    body.append('qty', qty);

    fetch(data.ajax, { method: 'POST', body: body, credentials: 'same-origin' })
      .then(function (response) {
        return response.json();
      })
      .then(function (result) {
        if (!result.success) {
          return;
        }

        if (!queue.has(product)) {
          set(product, result.data.qty);
        }

        document.dispatchEvent(new CustomEvent('kwins:cart', { detail: { count: result.data.count } }));
      })
      .finally(function () {
        busy = false;
        send();
      });
  };

  const set = function (product, qty) {
    document.querySelectorAll('.card-qty[data-product="' + product + '"]').forEach(function (counter) {
      counter.dataset.qty = qty;
      counter.textContent = Math.max(1, qty);
    });
  };

  const save = function (product, qty) {
    qty = Math.max(0, qty);
    set(product, qty);
    queue.set(product, qty);
    send();
  };

  document.addEventListener('click', function (event) {
    const item = event.target.closest('.loop-products .product-card');
    const counter = item ? item.querySelector('.card-qty') : null;

    if (!item) {
      return;
    }

    const button = event.target.closest('.card-add a');

    if (button && button.getAttribute('href') !== '#' && button.hasAttribute('href')) {
      return;
    }

    if (button || event.target.closest('.product-card-qty')) {
      event.preventDefault();
    }

    if (!counter) {
      return;
    }

    const qty = parseInt(counter.dataset.qty, 10) || 0;

    if (button) {
      save(counter.dataset.product, 1);
    } else if (event.target.closest('.card-qty-plus')) {
      save(counter.dataset.product, qty + 1);
    } else if (event.target.closest('.card-qty-minus')) {
      save(counter.dataset.product, qty - 1);
    }
  });
});
