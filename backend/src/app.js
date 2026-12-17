const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const authRoutes = require('./routes/authRoutes');
const noteRoutes = require('./routes/noteRoutes');

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/notes', noteRoutes);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ message: 'Route not found.' });
});

// Centralized error handler
app.use((err, _req, res, _next) => {
  if (err.name === 'ValidationError') {
    const firstMessage = Object.values(err.errors)[0]?.message || 'Validation failed.';
    return res.status(400).json({ message: firstMessage });
  }

  if (err.code === 11000) {
    return res.status(400).json({ message: 'Duplicate field value entered.' });
  }

  console.error(err);
  return res.status(err.statusCode || 500).json({
    message: err.message || 'Internal server error.',
  });
});

module.exports = app;
