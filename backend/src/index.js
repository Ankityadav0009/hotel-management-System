import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';

import hotelsRouter from './routes/hotels.js';
import roomsRouter from './routes/rooms.js';
import bookingsRouter from './routes/bookings.js';
import roomTypesRouter from './routes/roomtypes.js';
import employeesRouter from './routes/employees.js';
import rolesRouter from './routes/roles.js';
import usersRouter from './routes/users.js';
import menusRouter from './routes/menus.js';
import roleMenuMapsRouter from './routes/rolemenumaps.js';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'hotel-management-backend' });
});

app.use('/api/hotels', hotelsRouter);
app.use('/api/rooms', roomsRouter);
app.use('/api/bookings', bookingsRouter);
app.use('/api/roomtypes', roomTypesRouter);
app.use('/api/employees', employeesRouter);
app.use('/api/roles', rolesRouter);
app.use('/api/users', usersRouter);
app.use('/api/menus', menusRouter);
app.use('/api/rolemenumaps', roleMenuMapsRouter);

const PORT = process.env.PORT || 4000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hotel_management';

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });


