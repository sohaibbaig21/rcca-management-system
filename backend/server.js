require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const rccaRoutes = require('./routes/rcca');
require('./models/Notification');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const geminiRoute = require('./routes/gemini');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' })); // Increase limit to 10MB for base64 images
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Error handling middleware for large payloads
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 413) {
    return res.status(413).json({ 
      error: 'Payload too large. Please reduce the size of your images.' 
    });
  }
  next(err);
});

// Routes
app.use('/api/rcca', rccaRoutes);
app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/api/gemini', geminiRoute);

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/rcca_db', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('MongoDB connected'))
.catch(err => console.log(err));

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
}); 