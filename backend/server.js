const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

const nodemailer = require('nodemailer');

// Use ethereal email for testing
let transporter;
nodemailer.createTestAccount((err, account) => {
  if (err) {
      console.error('Failed to create a testing account. ' + err.message);
      return process.exit(1);
  }
  transporter = nodemailer.createTransport({
      host: account.smtp.host,
      port: account.smtp.port,
      secure: account.smtp.secure,
      auth: {
          user: account.user,
          pass: account.pass
      }
  });
});

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database', err.message);
  } else {
    console.log('Connected to the SQLite database.');
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE,
      password TEXT,
      verification_code TEXT,
      is_verified INTEGER DEFAULT 0
    )`);
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/signup', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const verificationCode = Math.floor(1000 + Math.random() * 9000).toString();

  db.run('INSERT INTO users (email, password, verification_code) VALUES (?, ?, ?)',
    [email, password, verificationCode],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(409).json({ error: 'Email already exists' });
        }
        return res.status(500).json({ error: 'Database error' });
      }

      const mailOptions = {
        from: '"Food Delivery" <noreply@fooddelivery.com>',
        to: email,
        subject: 'Your Verification Code',
        text: `Your verification code is: ${verificationCode}`
      };

      transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
          console.log('Error sending mail:', error);
          // In a real app we might handle this differently, but for testing it's fine.
        } else {
          console.log('Message sent: %s', info.messageId);
          console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
        }
      });

      res.status(201).json({ message: 'User created. Please check your email for the verification code.' });
    }
  );
});

app.post('/api/verify', (req, res) => {
  const { email, code } = req.body;
  if (!email || !code) {
    return res.status(400).json({ error: 'Email and code are required' });
  }

  db.get('SELECT * FROM users WHERE email = ? AND verification_code = ?', [email, code], (err, row) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (!row) {
      return res.status(401).json({ error: 'Invalid email or verification code' });
    }

    db.run('UPDATE users SET is_verified = 1 WHERE id = ?', [row.id], (err) => {
      if (err) {
        return res.status(500).json({ error: 'Database error while verifying user' });
      }
      res.json({ message: 'Email verified successfully!' });
    });
  });
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  db.get('SELECT * FROM users WHERE email = ? AND password = ?', [email, password], (err, row) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (!row) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (row.is_verified === 0) {
      return res.status(403).json({ error: 'Please verify your email address', needs_verification: true });
    }

    res.json({ message: 'Login successful!', user: { id: row.id, email: row.email } });
  });
});

const foods = [
  { id: 1, name: 'Margherita Pizza', description: 'Classic cheese and tomato pizza', price: 12.99, restaurantId: 1, image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=500&q=80' },
  { id: 2, name: 'Cheeseburger', description: 'Juicy beef patty with cheese', price: 8.99, restaurantId: 2, image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&q=80' },
  { id: 3, name: 'Sushi Combo', description: 'Assorted fresh sushi rolls', price: 24.50, restaurantId: 3, image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=500&q=80' },
  { id: 4, name: 'Pad Thai', description: 'Traditional Thai noodles with peanuts', price: 14.00, restaurantId: 4, image: 'https://images.unsplash.com/photo-1559314809-0d155014e29e?w=500&q=80' },
  { id: 5, name: 'Tacos al Pastor', description: 'Authentic Mexican pork tacos', price: 10.50, restaurantId: 5, image: 'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=500&q=80' },
  { id: 6, name: 'Pasta Carbonara', description: 'Creamy pasta with pancetta', price: 16.00, restaurantId: 1, image: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=500&q=80' }
];

const restaurants = [
  { id: 1, name: "Luigi's Italian", rating: 4.8, description: "Authentic Italian cuisine." },
  { id: 2, name: "Burger Joint", rating: 4.5, description: "Best burgers in town." },
  { id: 3, name: "Sakura Sushi", rating: 4.9, description: "Fresh sushi and Japanese dishes." },
  { id: 4, name: "Thai Spice", rating: 4.6, description: "Spicy and flavorful Thai food." },
  { id: 5, name: "El Camino", rating: 4.7, description: "Traditional Mexican street food." }
];

app.get('/api/foods', (req, res) => {
  res.json(foods);
});

app.get('/api/restaurants', (req, res) => {
  res.json(restaurants);
});

app.get('/api/restaurants/:id', (req, res) => {
  const restaurantId = parseInt(req.params.id);
  const restaurant = restaurants.find(r => r.id === restaurantId);
  if (!restaurant) return res.status(404).json({ error: 'Restaurant not found' });

  const restaurantFoods = foods.filter(f => f.restaurantId === restaurantId);
  res.json({ ...restaurant, foods: restaurantFoods });
});

app.listen(port, () => {
  console.log(`Backend server listening at http://localhost:${port}`);
});

module.exports = { app, db };
