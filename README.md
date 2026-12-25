# Secret Scents — Luxury Perfume Website

Secret Scents is a full-stack perfume e-commerce website built for the
CS-371 Web Development term project. Customers can browse perfumes,
search and filter by category, view product details, add items to a cart
and place cash-on-delivery orders. An admin dashboard manages products,
stock and customer orders.

## Technologies

- Frontend: HTML, CSS, JavaScript, Bootstrap 5
- Backend: Node.js, Express.js
- Database: PostgreSQL
- Tools: Git, GitHub, VS Code

## Database Tables

- categories — Men, Women, Unisex
- products — perfumes with price, stock, size and fragrance notes
- customers — customer name, email, phone and address
- orders — order total and status
- order_items — products inside each order

## Setup Steps

1. Install Node.js and PostgreSQL.
2. Create a PostgreSQL database named `secret_scents`.
3. Run `backend/schema.sql` in the database to create tables and sample data.
4. Create `backend/.env` with DB_HOST, DB_PORT, DB_NAME, DB_USER,
   DB_PASSWORD and PORT values.
5. Open a terminal in the `backend` folder and run `npm install`.
6. Start the server with `node server.js`.
7. Open `http://localhost:5000` in the browser.

## API Endpoints

### Products
- GET /api/products — list perfumes, supports search, category, featured
- GET /api/products/:id — one perfume
- POST /api/products — add perfume
- PUT /api/products/:id — update perfume
- PATCH /api/products/:id/stock — update stock only
- DELETE /api/products/:id — delete perfume

### Categories
- GET /api/categories
- POST /api/categories
- PUT /api/categories/:id
- DELETE /api/categories/:id

### Orders and Customers
- POST /api/orders — place an order
- GET /api/orders — list orders with customer and items
- PATCH /api/orders/:id/status — update order status
- DELETE /api/orders/:id — delete order
- GET /api/customers — list customers
- GET /api/dashboard/stats — dashboard totals
- GET /api/health — server and database check

## Pages

- index.html — Home with featured fragrances
- shop.html — all perfumes with search and filter
- product.html — perfume detail page
- checkout.html — cart and order form
- dashboard.html — admin dashboard