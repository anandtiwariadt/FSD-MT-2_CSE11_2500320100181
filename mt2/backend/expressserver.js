require('dotenv').config();
const express = require('express');
const connectDB = require('./db');
const roomRoutes = require('./roomRoutes');
const customerroutes = require('./customerRoutes');
const bookingRoutes = require('./bookingRoutes');
const app = express();
app.use(express.json());

app.use('/api/rooms', roomRoutes);
app.use('/api/customers', customerroutes);
app.use('/api/bookings', bookingRoutes);


const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('DB connection failed:', err.message);
    process.exit(1);
  });