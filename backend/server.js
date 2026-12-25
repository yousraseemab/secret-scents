const express = require('express');
const path = require('path');
const pool = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '..', 'frontend')));

app.get('/api/health', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT NOW() AS time');
    res.status(200).json({
      success: true,
      message: 'Server and database are connected',
      time: result.rows[0].time,
    });
  } catch (err) {
    next(err);
  }
});

app.get('/api/products', async (req, res, next) => {
  try {
    const { search, category, featured } = req.query;
    const conditions = [];
    const values = [];

    if (search && search.trim()) {
      values.push(`%${search.trim()}%`);
      conditions.push(`p.name ILIKE $${values.length}`);
    }
    if (category && category.trim() && category.trim().toLowerCase() !== 'all') {
      values.push(category.trim());
      conditions.push(`c.name = $${values.length}`);
    }
    if (featured === 'true') {
      conditions.push('p.is_featured = TRUE');
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await pool.query(
      `SELECT p.*, c.name AS category_name
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       ${where}
       ORDER BY p.id`,
      values
    );
    res.status(200).json({ success: true, data: result.rows });
  } catch (err) {
    next(err);
  }
});

app.get('/api/products/:id', async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT p.*, c.name AS category_name
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.status(200).json({ success: true, data: result.rows[0] });
  } catch (err) {
    next(err);
  }
});

app.post('/api/products', async (req, res, next) => {
  try {
    const { name, description, price, stock, size_ml, fragrance_notes, image_url, is_featured, category_id } = req.body;
    if (!name || price === undefined || Number(price) < 0) {
      return res.status(400).json({ success: false, message: 'Name and a valid price are required' });
    }
    const result = await pool.query(
      `INSERT INTO products (name, description, price, stock, size_ml, fragrance_notes, image_url, is_featured, category_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [name, description, price, stock || 0, size_ml, fragrance_notes, image_url, is_featured || false, category_id]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err) {
    next(err);
  }
});

app.put('/api/products/:id', async (req, res, next) => {
  try {
    const { name, description, price, stock, size_ml, fragrance_notes, image_url, is_featured, category_id } = req.body;
    if (!name || price === undefined || Number(price) < 0) {
      return res.status(400).json({ success: false, message: 'Name and a valid price are required' });
    }
    const result = await pool.query(
      `UPDATE products SET name=$1, description=$2, price=$3, stock=$4, size_ml=$5,
       fragrance_notes=$6, image_url=$7, is_featured=$8, category_id=$9
       WHERE id=$10 RETURNING *`,
      [name, description, price, stock || 0, size_ml, fragrance_notes, image_url, is_featured || false, category_id, req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.status(200).json({ success: true, data: result.rows[0] });
  } catch (err) {
    next(err);
  }
});

app.patch('/api/products/:id/stock', async (req, res, next) => {
  try {
    const { stock } = req.body;
    if (stock === undefined || Number(stock) < 0) {
      return res.status(400).json({ success: false, message: 'Valid stock is required' });
    }
    const result = await pool.query(
      'UPDATE products SET stock=$1 WHERE id=$2 RETURNING *',
      [stock, req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.status(200).json({ success: true, data: result.rows[0] });
  } catch (err) {
    next(err);
  }
});

app.delete('/api/products/:id', async (req, res, next) => {
  try {
    const result = await pool.query('DELETE FROM products WHERE id=$1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.status(200).json({ success: true, message: 'Product deleted' });
  } catch (err) {
    next(err);
  }
});

app.get('/api/categories', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM categories ORDER BY id');
    res.status(200).json({ success: true, data: result.rows });
  } catch (err) {
    next(err);
  }
});

app.post('/api/categories', async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Category name is required' });
    }
    const result = await pool.query(
      'INSERT INTO categories (name, description) VALUES ($1,$2) RETURNING *',
      [name, description]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err) {
    next(err);
  }
});

app.put('/api/categories/:id', async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Category name is required' });
    }
    const result = await pool.query(
      'UPDATE categories SET name=$1, description=$2 WHERE id=$3 RETURNING *',
      [name, description, req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    res.status(200).json({ success: true, data: result.rows[0] });
  } catch (err) {
    next(err);
  }
});

app.delete('/api/categories/:id', async (req, res, next) => {
  try {
    const result = await pool.query('DELETE FROM categories WHERE id=$1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    res.status(200).json({ success: true, message: 'Category deleted' });
  } catch (err) {
    next(err);
  }
});

app.post('/api/orders', async (req, res, next) => {
  const client = await pool.connect();
  try {
    const { customer, items } = req.body;
    if (!customer || !customer.name || !customer.email || !customer.phone) {
      return res.status(400).json({ success: false, message: 'Customer name, email and phone are required' });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'At least one item is required' });
    }

    await client.query('BEGIN');

    const customerResult = await client.query(
      `INSERT INTO customers (name, email, phone, address)
       VALUES ($1,$2,$3,$4)
       ON CONFLICT (email) DO UPDATE SET name=$1, phone=$3, address=$4
       RETURNING *`,
      [customer.name, customer.email, customer.phone, customer.address]
    );
    const customerId = customerResult.rows[0].id;

    let total = 0;
    const orderLines = [];
    for (const item of items) {
      const productResult = await client.query(
        'SELECT * FROM products WHERE id=$1 FOR UPDATE',
        [item.product_id]
      );
      if (productResult.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(404).json({ success: false, message: 'Product not found' });
      }
      const product = productResult.rows[0];
      const quantity = Number(item.quantity) || 1;
      if (product.stock < quantity) {
        await client.query('ROLLBACK');
        return res.status(400).json({ success: false, message: `${product.name} is out of stock` });
      }
      total += Number(product.price) * quantity;
      orderLines.push({ product, quantity });
    }

    const orderResult = await client.query(
      'INSERT INTO orders (customer_id, total_amount) VALUES ($1,$2) RETURNING *',
      [customerId, total]
    );
    const order = orderResult.rows[0];

    for (const line of orderLines) {
      await client.query(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ($1,$2,$3,$4)',
        [order.id, line.product.id, line.quantity, line.product.price]
      );
      await client.query(
        'UPDATE products SET stock = stock - $1 WHERE id=$2',
        [line.quantity, line.product.id]
      );
    }

    await client.query('COMMIT');
    res.status(201).json({ success: true, message: 'Order placed successfully', data: order });
  } catch (err) {
    await client.query('ROLLBACK');
    next(err);
  } finally {
    client.release();
  }
});

app.get('/api/orders', async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT o.*, c.name AS customer_name, c.email AS customer_email, c.phone AS customer_phone,
        COALESCE(json_agg(json_build_object(
          'product_id', p.id, 'product_name', p.name,
          'quantity', oi.quantity, 'price', oi.price
        )) FILTER (WHERE oi.id IS NOT NULL), '[]') AS items
       FROM orders o
       JOIN customers c ON c.id = o.customer_id
       LEFT JOIN order_items oi ON oi.order_id = o.id
       LEFT JOIN products p ON p.id = oi.product_id
       GROUP BY o.id, c.name, c.email, c.phone
       ORDER BY o.id DESC`
    );
    res.status(200).json({ success: true, data: result.rows });
  } catch (err) {
    next(err);
  }
});

app.patch('/api/orders/:id/status', async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowed = ['pending', 'confirmed', 'delivered', 'cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }
    const result = await pool.query(
      'UPDATE orders SET status=$1 WHERE id=$2 RETURNING *',
      [status, req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    res.status(200).json({ success: true, data: result.rows[0] });
  } catch (err) {
    next(err);
  }
});

app.delete('/api/orders/:id', async (req, res, next) => {
  try {
    const result = await pool.query('DELETE FROM orders WHERE id=$1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    res.status(200).json({ success: true, message: 'Order deleted' });
  } catch (err) {
    next(err);
  }
});

app.get('/api/customers', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM customers ORDER BY id DESC');
    res.status(200).json({ success: true, data: result.rows });
  } catch (err) {
    next(err);
  }
});

app.get('/api/dashboard/stats', async (req, res, next) => {
  try {
    const products = await pool.query('SELECT COUNT(*) AS total FROM products');
    const orders = await pool.query('SELECT COUNT(*) AS total FROM orders');
    const revenue = await pool.query(
      "SELECT COALESCE(SUM(total_amount),0) AS total FROM orders WHERE status <> 'cancelled'"
    );
    const lowStock = await pool.query('SELECT COUNT(*) AS total FROM products WHERE stock <= 5');
    res.status(200).json({
      success: true,
      data: {
        totalProducts: Number(products.rows[0].total),
        totalOrders: Number(orders.rows[0].total),
        totalRevenue: Number(revenue.rows[0].total),
        lowStockProducts: Number(lowStock.rows[0].total),
      },
    });
  } catch (err) {
    next(err);
  }
});

app.use('/api', (req, res) => {
  res.status(404).json({ success: false, message: 'API route not found' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ success: false, message: 'Server error' });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

module.exports = app;