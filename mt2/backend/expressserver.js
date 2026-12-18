require('dotenv').config();
const express = require('express');
const connectDB = require('./db');
const roomRoutes = require('./roomRoutes');

const app = express();
app.use(express.json());

app.use('/api/rooms', roomRoutes);

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('DB connection failed:', err.message);
    process.exit(1);
  });