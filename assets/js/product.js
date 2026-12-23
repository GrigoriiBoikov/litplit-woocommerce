// Product page: variations and cart
document.addEventListener('DOMContentLoaded', function () {
  const data = window.kwinsProduct;
  const buy = document.querySelector('.product-buy');

  if (!data || !buy) {
    return;
  }

  const selects = document.querySelectorAll('.kwins-product-selects .kwins-select');
  const price = document.querySelector('.product-price');
  const sku = document.querySelector('.product-sku');
  const value = buy.querySelector('.product-qty-value');
  let current = null;

  const chosen = function () {
    const attributes = {};

    selects.forEach(function (select) {
      const option = select.querySelector('.kwins-select__option.is-current');
      attributes[select.dataset.param] = option ? option.dataset.value : '';
    });

    return attributes;
  };

  const matches = function (variation, attributes, keys) {
    return keys.every(function (key) {
      return !variation.attributes[key] || variation.attributes[key] === attributes[key];
    });
  };

  const pick = function (select, slug) {
    select.querySelectorAll('.kwins-select__option').forEach(function (option) {
      const active = option.dataset.value === slug;

      option.classList.toggle('is-current', active);

      if (active) {
        select.querySelector('.kwins-select__value').textContent = option.textContent;
      }
    });
  };

  const count = function () {
    return current ? current.qty : data.qty;
  };

  const render = function () {
    const qty = count();

    buy.classList.toggle('is-in-cart', qty > 0);

    if (value) {
      value.textContent = qty > 0 ? qty : 1;
    }

    if (current && price) {
      price.textContent = current.price;
    }

    if (current && sku) {
      sku.textContent = current.sku;
    }
  };

  const resolve = function (changed) {
    const attributes = chosen();
    let variation = data.variations.find(function (item) {
      return matches(item, attributes, Object.keys(attributes));
    });

    if (!variation && changed) {
      variation = data.variations.find(function (item) {
        return matches(item, attributes, [changed]);
      });
    }

    if (!variation) {
      variation = data.variations[0];
    }

    if (variation) {
      selects.forEach(function (select) {
        if (variation.attributes[select.dataset.param]) {
          pick(select, variation.attributes[select.dataset.param]);
        }
      });
    }

    current = variation || null;
    render();
  };

  const queue = new Map();
  let busy = false;

  const send = function () {
    if (busy || !queue.size) {
      return;
    }

    const [target, qty] = queue.entries().next().value;
    const body = new FormData();

    queue.delete(target);
    busy = true;
    body.append('action', 'kwins_cart_set');
    body.append('nonce', data.nonce);
    body.append('product', data.id);
    body.append('variation', target === data ? 0 : target.id);
    body.append('qty', qty);

    fetch(data.ajax, { method: 'POST', body: body, credentials: 'same-origin' })
      .then(function (response) {
        return response.json();
      })
      .then(function (result) {
        if (result.success && !queue.has(target)) {
          target.qty = result.data.qty;
          render();
        }

        if (result.success) {
          document.dispatchEvent(new CustomEvent('kwins:cart', { detail: { count: result.data.count } }));
        }
      })
      .finally(function () {
        busy = false;
        send();
      });
  };

  const save = function (qty) {
    const target = current || data;

    target.qty = Math.max(0, qty);
    render();
    queue.set(target, target.qty);
    send();
  };

  const bind = function (selector, callback) {
    const element = buy.querySelector(selector);

    if (element) {
      element.addEventListener('click', function (event) {
        event.preventDefault();
        callback();
      });
    }
  };

  bind('.product-add a', function () {
    save(1);
  });

  bind('.product-qty-plus', function () {
    save(count() + 1);
  });

  bind('.product-qty-minus', function () {
    save(count() - 1);
  });

  selects.forEach(function (select) {
    select.addEventListener('kwins:select', function () {
      resolve(select.dataset.param);
    });
  });

  if (selects.length) {
    resolve('');
  } else {
    render();
  }
});
