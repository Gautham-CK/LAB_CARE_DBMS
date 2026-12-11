
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const verifyToken = require('./middleware/auth');

const app = express();

app.use(cors());
app.use(express.json());

// Public health check
app.get('/', (req, res) => {
  res.send('LabCare Backend is Running!');
});

// Authentication
app.use('/api', verifyToken);

// API routes
app.use('/api/users', require('./routes/users'));
app.use(['/api/labs', '/api/laboratories'], require('./routes/labs'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/equipment', require('./routes/equipment'));
app.use('/api/complaints', require('./routes/complaints'));
app.use('/api/assignments', require('./routes/assignments'));
app.use(
  ['/api/maintenance', '/api/maintenance-logs'],
  require('./routes/maintenance')
);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message });
});

// Start server - ONLY ONE app.listen()
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`LabCare backend running on port ${PORT}`);
});

server.on('error', (err) => {
  console.error('Server error:', err);
});
