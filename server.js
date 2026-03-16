import express from 'express';
import mysql from 'mysql2';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'root', // <--- ПРОВЕРЬТЕ ПАРОЛЬ
  database: 'bookcity',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

const query = (sql, params) => new Promise((resolve, reject) => {
  pool.query(sql, params, (err, res) => {
    if (err) reject(err);
    else resolve(res);
  });
});

// --- AUTH ---
app.post('/api/register', async (req, res) => {
  const { first_name, last_name, email, phone, password } = req.body;
  try {
    // В реальном проекте пароль нужно хешировать (bcrypt)
    const result = await query(
      'INSERT INTO customers (first_name, last_name, email, phone, password_hash) VALUES (?, ?, ?, ?, ?)',
      [first_name, last_name, email, phone, password]
    );
    res.json({ message: 'Регистрация успешна', id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: 'Ошибка регистрации (возможно, email занят)' });
  }
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const users = await query('SELECT * FROM customers WHERE email = ? AND password_hash = ?', [email, password]);
    if (users.length === 0) return res.status(401).json({ error: 'Неверный логин или пароль' });
    
    // Простая имитация админа
    const user = users[0];
    user.isAdmin = user.email === 'admin@bookcity.com'; 
    
    // Обновляем last_login
    await query('UPDATE customers SET last_login = NOW() WHERE customer_id = ?', [user.customer_id]);
    
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- BOOKS & MANAGEMENT ---
app.get('/api/books', async (req, res) => {
  try {
    const results = await query(`
      SELECT b.*, p.name as publisher_name 
      FROM books b 
      LEFT JOIN publishers p ON b.publisher_id = p.publisher_id
    `);
    const booksWithAuthors = await Promise.all(results.map(async (book) => {
      const authors = await query(`
        SELECT a.author_id, a.name 
        FROM authors a 
        JOIN book_authors ba ON a.author_id = ba.author_id 
        WHERE ba.book_id = ?`, [book.book_id]);
      return { ...book, author_ids: authors.map(a => a.author_id), authors_list: authors };
    }));
    res.json(booksWithAuthors);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/books', async (req, res) => {
  const { title, isbn, price, quantity_in_stock, publisher_id, publication_year, description, cover_image_url, author_ids } = req.body;
  try {
    const result = await query(
      `INSERT INTO books (title, isbn, price, quantity_in_stock, publisher_id, publication_year, description, cover_image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, isbn, price, quantity_in_stock, publisher_id, publication_year, description, cover_image_url]
    );
    const bookId = result.insertId;
    if (author_ids && author_ids.length > 0) {
      for (const authId of author_ids) {
        await query('INSERT INTO book_authors (book_id, author_id) VALUES (?, ?)', [bookId, authId]);
      }
    }
    res.json({ message: 'Книга добавлена', id: bookId });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// --- DICTIONARIES ---
app.get('/api/authors', async (req, res) => {
  try { res.json(await query('SELECT * FROM authors')); } catch (e) { res.status(500).json(e); }
});
app.post('/api/authors', async (req, res) => {
  try { await query('INSERT INTO authors (name, biography) VALUES (?, ?)', [req.body.name, req.body.biography]); res.json({msg:'OK'}); } catch (e) { res.status(500).json(e); }
});

app.get('/api/publishers', async (req, res) => {
  try { res.json(await query('SELECT * FROM publishers')); } catch (e) { res.status(500).json(e); }
});
app.post('/api/publishers', async (req, res) => {
  try { await query('INSERT INTO publishers (name, email, phone) VALUES (?, ?, ?)', [req.body.name, req.body.email, req.body.phone]); res.json({msg:'OK'}); } catch (e) { res.status(500).json(e); }
});

app.get('/api/promotions', async (req, res) => {
  try { res.json(await query('SELECT * FROM promotions')); } catch (e) { res.status(500).json(e); }
});
app.post('/api/promotions', async (req, res) => {
  try {
    const { name, start_date, end_date, discount_type, discount_value, code_word } = req.body;
    await query(
      'INSERT INTO promotions (name, start_date, end_date, discount_type, discount_value, code_word, is_active) VALUES (?, ?, ?, ?, ?, ?, 1)', 
      [name, start_date, end_date, discount_type, discount_value, code_word]
    );
    res.json({ message: 'OK' });
  } catch (e) { res.status(500).json(e); }
});

// --- ORDERS & PROFILE ---
app.post('/api/orders', async (req, res) => {
  const { customer_id, items, total_amount, net_amount, discount_amount, promotion_id, order_type = 'sale' } = req.body;
  
  try {
    // 1. Order
    const orderRes = await query(
      'INSERT INTO orders (customer_id, order_type, total_amount, net_amount, discount_amount, promotion_id, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [customer_id, order_type, total_amount, net_amount, discount_amount || 0, promotion_id || null, order_type === 'sale' ? 'completed' : 'reserved']
    );
    const orderId = orderRes.insertId;

    // 2. Items & Stock
    for (const item of items) {
      await query(
        'INSERT INTO order_items (order_id, book_id, quantity, unit_price) VALUES (?, ?, ?, ?)',
        [orderId, item.book.book_id, item.qty, item.book.price]
      );
      if (order_type === 'sale') {
         await query('UPDATE books SET quantity_in_stock = GREATEST(0, quantity_in_stock - ?) WHERE book_id = ?', [item.qty, item.book.book_id]);
      } else if (order_type === 'reservation') {
         await query('UPDATE books SET reserved_quantity = reserved_quantity + ? WHERE book_id = ?', [item.qty, item.book.book_id]);
      }
    }

    // 3. Invoice
    if (order_type === 'sale') {
      const invoiceNum = `INV-${Date.now()}-${Math.floor(Math.random()*1000)}`;
      await query(
        'INSERT INTO invoices (order_id, invoice_number, total_amount, paid_status) VALUES (?, ?, ?, 1)',
        [orderId, invoiceNum, net_amount]
      );
    }
    res.json({ message: 'Заказ создан', orderId });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/orders/user/:id', async (req, res) => {
  try {
    const orders = await query('SELECT * FROM orders WHERE customer_id = ? ORDER BY order_date DESC', [req.params.id]);
    // Подгружаем items для каждого заказа
    const fullOrders = await Promise.all(orders.map(async (o) => {
      const items = await query('SELECT oi.*, b.title FROM order_items oi JOIN books b ON oi.book_id = b.book_id WHERE oi.order_id = ?', [o.order_id]);
      return { ...o, items };
    }));
    res.json(fullOrders);
  } catch (e) { res.status(500).json(e); }
});

app.get('/api/invoices/user/:id', async (req, res) => {
  try {
    const sql = `
      SELECT i.*, o.order_date 
      FROM invoices i 
      JOIN orders o ON i.order_id = o.order_id 
      WHERE o.customer_id = ?
      ORDER BY i.created_at DESC`;
    res.json(await query(sql, [req.params.id]));
  } catch (e) { res.status(500).json(e); }
});

// --- ANALYTICS ---
app.get('/api/reports/sales', async (req, res) => {
  const { start_date, end_date } = req.query;
  try {
    const sql = `
      SELECT DATE(order_date) as date, SUM(net_amount) as total 
      FROM orders 
      WHERE status = 'completed' 
      ${start_date ? `AND order_date >= '${start_date}'` : ''}
      ${end_date ? `AND order_date <= '${end_date}'` : ''}
      GROUP BY DATE(order_date)
      ORDER BY date ASC
    `;
    res.json(await query(sql));
  } catch (err) { res.status(500).json(err); }
});

// Отчет по эффективности акций
app.get('/api/reports/promotions-impact', async (req, res) => {
  try {
    const promotions = await query('SELECT * FROM promotions');
    const impactData = [];

    for (const promo of promotions) {
      // Продажи во время акции
      const during = await query(
        'SELECT SUM(net_amount) as total FROM orders WHERE status="completed" AND order_date BETWEEN ? AND ?',
        [promo.start_date, promo.end_date]
      );
      
      // Продажи за такой же период ДО акции (для сравнения)
      const duration = (new Date(promo.end_date) - new Date(promo.start_date));
      const preStart = new Date(new Date(promo.start_date).getTime() - duration);
      
      const before = await query(
        'SELECT SUM(net_amount) as total FROM orders WHERE status="completed" AND order_date BETWEEN ? AND ?',
        [preStart, promo.start_date]
      );

      impactData.push({
        name: promo.name,
        during: during[0].total || 0,
        before: before[0].total || 0
      });
    }
    res.json(impactData);
  } catch (e) { res.status(500).json(e); }
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Сервер API запущен: http://localhost:${PORT}`);
});