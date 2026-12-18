# Patil Green Farms website

Open `index.html` in a browser to view the site. This is a static wholesale storefront concept using the supplied farm photography. No products, prices, certifications, or payment flow have been invented.

## Add products

Edit `products.js` and put approved product objects in `window.PGF_PRODUCTS`. For example:

```js
window.PGF_PRODUCTS = [
  {
    id: 'unique-sku',
    name: 'Approved product name',
    category: 'Approved category',
    description: 'Short, approved description',
    packSize: 'Approved pack size',
    image: 'assets/product-photo.webp',
    imageAlt: 'Description of the product photo'
  }
];
```

When products are added, the catalog preview switches to a searchable, filterable product grid. Visitors can add items to an enquiry list and copy it to share with the team. The list is saved in the visitor’s browser. The contact button currently opens EPC Group’s website; replace it with confirmed farm contact details when available.

The site uses a Google Fonts import with system font fallbacks. All photos and site code are stored locally.
