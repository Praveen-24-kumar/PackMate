# PackMate Packaging E-Commerce Frontend

React + Vite frontend for a packaging-material B2B/B2C e-commerce platform.

## Included
- Home, shop, category and product details
- Search/filter/sort
- MOQ and quantity pricing UI
- Cart + persistent localStorage cart
- Wishlist
- Checkout with GST calculation
- Order creation demo + order tracking
- Bulk quotation form
- Custom packaging request
- Login/register demo screens
- Admin dashboard, products, orders and quotation screens
- Responsive desktop/tablet/mobile UI
- Axios API client ready for Node/Express backend

## Run

```bash
npm install
npm run dev
```

Frontend: http://localhost:5173

## Backend connection

Copy `.env.example` to `.env` and set:

VITE_API_URL=http://localhost:5000/api

The current frontend has local demo data so the UI can be run before the backend is connected. Replace demo form handlers with the matching REST endpoints when the backend is built.
