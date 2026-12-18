const express = require('express');
const Booking = require('./Booking');
const Room = require('./Room');
const Customer = require('./Customer');
const router = express.Router();


router.post('/', async (req, res) => {
  try {
    const { customerId, roomId, checkInDate, checkOutDate, numberOfGuests } = req.body;

    const customer = await Customer.findById(customerId);
    if (!customer) return res.status(404).json({ error: 'Customer not found' });

    const room = await Room.findById(roomId);
    if (!room) return res.status(404).json({ error: 'Room not found' });
    if (room.status !== 'Available') return res.status(400).json({ error: 'Room is under maintenance' });
    if (numberOfGuests > room.capacity) return res.status(400).json({ error: 'Guests exceed room capacity' });

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    if (isNaN(checkIn) || isNaN(checkOut) || checkOut <= checkIn) {
      return res.status(400).json({ error: 'checkOutDate must be after checkInDate' });
    }

    const overlap = await Booking.findOne({
      roomId,
      bookingStatus: 'Confirmed',
      checkInDate: { $lt: checkOut },
      checkOutDate: { $gt: checkIn }
    });
    if (overlap) return res.status(409).json({ error: 'Room already booked for these dates' });

    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    const totalAmount = nights * room.pricePerNight;

    const booking = await Booking.create({
      customerId,
      roomId,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      numberOfGuests,
      totalAmount
    });

    res.status(201).json(booking);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


router.get('/', async (req, res) => {
  try {
    const bookings = await Booking.find().populate('customerId').populate('roomId');
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


router.get('/customer/:customerId', async (req, res) => {
  try {
    const bookings = await Booking.find({ customerId: req.params.customerId })
      .populate('customerId')
      .populate('roomId');
    res.json(bookings);
  } catch (err) {
    res.status(400).json({ error: 'Invalid customer ID' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('customerId')
      .populate('roomId');
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    res.json(booking);
  } catch (err) {
    res.status(400).json({ error: 'Invalid booking ID' });
  }
});


router.put('/:id/cancel', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    if (booking.bookingStatus === 'Cancelled') {
      return res.status(400).json({ error: 'Booking is already cancelled' });
    }
    booking.bookingStatus = 'Cancelled';
    await booking.save();
    res.json(booking);
  } catch (err) {
    res.status(400).json({ error: 'Invalid booking ID' });
  }
});

module.exports = router;