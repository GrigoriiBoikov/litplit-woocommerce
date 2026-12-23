# LitPlit

Online store for artistic cast iron: manhole covers, tiles, balusters, staircases and custom projects.

![LitPlit on desktop and mobile](docs/cover.webp)

**My role:** WordPress development, front end and back end  
**Stack:** WordPress, WooCommerce, ACF, PHP, JavaScript, Swiper, Fuse.js, CSS

## What the site does

- **Catalogue.** Price range, material, size and sorting work without a page reload, and the address bar keeps the chosen filters.
- **Product variations.** Price, SKU and quantity in the cart change with the selected option.
- **Cart without reloads.** Fast clicks go through a queue, so quantities do not get mixed up. Totals and discount update at once.
- **Search that forgives typos.** Exact matches come first, then similar ones. The product index is cached and rebuilt when a product changes.
- **Catalogue menu** built from the store categories.
- **Custom projects and portfolio** pages with tabs, project cards and request forms.

## Preview

![Scrolling through the home page](docs/scroll.webp)

<details>
<summary><b>More pages</b></summary>

**Catalogue**
![Catalogue](docs/category.webp)

**Product**
![Product](docs/product.webp)

**Custom projects**
![Custom projects](docs/custom.webp)

**Portfolio**
![Portfolio](docs/portfolio.webp)

</details>

### Mobile

![Mobile version](docs/mobile.webp)

## Code

| File | What is inside |
| --- | --- |
| [`inc/catalog-query.php`](inc/catalog-query.php) | Sorting and price range for the catalogue |
| [`inc/product.php`](inc/product.php) | Default variation, variation data, AJAX cart |
| [`inc/cart.php`](inc/cart.php) | Cart totals, discount, quantity |
| [`inc/product-search.php`](inc/product-search.php) | Typo-tolerant search with a cached index |
| [`inc/catalog-menu.php`](inc/catalog-menu.php) | Catalogue menu |
| [`assets/js`](assets/js) | Filters, variations, cart queue, search, menu |
| [`assets/css/style.css`](assets/css/style.css) | Custom styles |

This is a selection of the custom code, not a full copy of the site. Some selectors are simplified. The screenshots show an English version with placeholder contacts.
