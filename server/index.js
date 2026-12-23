const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');

const connectDB = require('./config/db');

dotenv.config();
connectDB();

const app = express();

// MIDDLEWARE
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());

// ROUTES
app.use('/api/auth',      require('./routes/authRoutes'));
app.use('/api/products',  require('./routes/productRoutes'));
app.use('/api/orders',    require('./routes/orderRoutes'));
app.use('/api/users',     require('./routes/userRoutes'));
app.use('/api/address',   require('./routes/addressRoutes'));
app.use('/api/wishlist',  require('./routes/wishlistRoutes'));
app.use('/api/categories',require('./routes/categoryRoutes'));
app.use('/api/chat',      require('./routes/chatRoutes'));

// Serve only compiled assets. Keep API failures out of the SPA fallback.
const path = require('node:path');
const dist = path.resolve(__dirname, '../client/dist');
app.get('/api/health', (_, res) => res.json({status: 'ok'}));
app.use('/api', (_, res) => res.status(404).json({message: 'Unknown endpoint'}));
app.use(express.static(dist));
app.get(/^\/(?:login|register|cart|checkout|admin|myorders|(?:order|product)\/[^/]+)?\/?$/, (req, res) => {
  res.sendFile(path.join(dist, 'index.html'), err => {
    if (err && !res.headersSent) res.status(503).send('Storefront build missing. Run npm run build at the repository root.');
  });
});

// SERVER START — SABSE LAST MEIN
const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`Server running on port ${PORT}`)
);