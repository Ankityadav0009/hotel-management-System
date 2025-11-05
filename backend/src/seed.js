import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Hotel } from './models/Hotel.js';
import { RoomType } from './models/RoomType.js';
import { Room } from './models/Room.js';
import { Booking } from './models/Booking.js';
import { Menu } from './models/Menu.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hotel_management';

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB');

  // Clear existing data
  await Hotel.deleteMany({});
  await RoomType.deleteMany({});
  await Room.deleteMany({});
  await Booking.deleteMany({});
  await Menu.deleteMany({});
  console.log('Cleared existing data');

  // Create Hotels
  const hotels = await Hotel.create([
    { name: 'Grand Plaza Hotel', code: 'GPH', city: 'Mumbai', address: 'Marine Drive, Mumbai' },
    { name: 'Luxury Suites', code: 'LS', city: 'Delhi', address: 'Connaught Place, New Delhi' },
    { name: 'Beach Resort', code: 'BR', city: 'Goa', address: 'Calangute Beach, Goa' },
    { name: 'Mountain View Inn', code: 'MVI', city: 'Manali', address: 'Mall Road, Manali' },
    { name: 'City Center Hotel', code: 'CCH', city: 'Bangalore', address: 'MG Road, Bangalore' },
  ]);
  console.log(`Created ${hotels.length} hotels`);

  // Create Room Types
  const roomTypes = await RoomType.create([
    { name: 'Standard Room', description: 'Comfortable room with essential amenities', basePrice: 120, capacity: 2, amenities: ['WiFi', 'TV', 'Air Conditioning', 'Queen Bed'] },
    { name: 'Deluxe Suite', description: 'Spacious suite with premium amenities', basePrice: 250, capacity: 2, amenities: ['WiFi', 'TV', 'Mini Bar', 'Ocean View', 'King Bed'] },
    { name: 'Executive Suite', description: 'Luxury suite with separate living area', basePrice: 350, capacity: 4, amenities: ['WiFi', 'TV', 'Mini Bar', 'Ocean View', 'King Bed', 'Living Room', 'Kitchenette'] },
    { name: 'Presidential Suite', description: 'Ultra-luxury suite with premium services', basePrice: 500, capacity: 6, amenities: ['WiFi', 'TV', 'Mini Bar', 'Ocean View', 'King Bed', 'Living Room', 'Kitchenette', 'Butler Service', 'Jacuzzi'] },
    { name: 'Family Room', description: 'Spacious room perfect for families', basePrice: 180, capacity: 4, amenities: ['WiFi', 'TV', 'Air Conditioning', 'Queen Bed', 'Extra Beds'] },
  ]);
  console.log(`Created ${roomTypes.length} room types`);

  // Create Rooms (at least 10)
  const rooms = [];
  let roomCounter = 1;
  
  for (const hotel of hotels) {
    // Create 3-4 rooms per hotel
    for (let i = 0; i < 3; i++) {
      const floor = Math.floor(roomCounter / 10) + 1;
      const roomType = roomTypes[roomCounter % roomTypes.length];
      const statuses = ['available', 'occupied', 'maintenance'];
      const status = statuses[roomCounter % statuses.length];
      
      const room = await Room.create({
        roomNumber: `${floor}${String(roomCounter % 100).padStart(2, '0')}`,
        roomType: roomType._id,
        floor: floor,
        status: status,
        hotel: hotel._id
      });
      rooms.push(room);
      roomCounter++;
    }
  }
  console.log(`Created ${rooms.length} rooms`);

  // Create Bookings (at least 10)
  const bookings = [];
  const guestNames = [
    'John Smith', 'Sarah Johnson', 'Michael Brown', 'Emily Davis', 'David Wilson',
    'Lisa Anderson', 'Robert Taylor', 'Jennifer Martinez', 'William Thomas', 'Amanda Garcia',
    'James Jackson', 'Michelle White', 'Christopher Harris', 'Jessica Martin', 'Daniel Thompson'
  ];
  
  const statuses = ['confirmed', 'checked-in', 'checked-out', 'cancelled'];
  const bookingTypes = ['normal', 'future'];
  
  for (let i = 0; i < 12; i++) {
    const room = rooms[i % rooms.length];
    const hotel = hotels.find(h => h._id.toString() === room.hotel.toString());
    const checkIn = new Date();
    checkIn.setDate(checkIn.getDate() + (i * 2));
    const checkOut = new Date(checkIn);
    checkOut.setDate(checkOut.getDate() + Math.floor(Math.random() * 5) + 1);
    
    const basePrice = roomTypes.find(rt => rt._id.toString() === room.roomType.toString())?.basePrice || 200;
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    const totalPrice = basePrice * nights;
    
    const booking = await Booking.create({
      room: room._id,
      guestName: guestNames[i % guestNames.length],
      guestEmail: `guest${i + 1}@example.com`,
      guestPhone: `+91${String(Math.floor(Math.random() * 1000000000)).padStart(10, '0')}`,
      checkIn: checkIn,
      checkOut: checkOut,
      guests: Math.floor(Math.random() * 3) + 1,
      totalPrice: totalPrice,
      status: statuses[i % statuses.length],
      bookingType: bookingTypes[i % bookingTypes.length],
      hotel: hotel._id
    });
    bookings.push(booking);
  }
  console.log(`Created ${bookings.length} bookings`);

  // Create Default Menus
  const defaultMenus = await Menu.create([
    { name: 'dashboard', label: 'Dashboard', icon: 'LayoutDashboard', route: 'dashboard', order: 0, isActive: true },
    { name: 'bookings', label: 'Bookings', icon: 'Calendar', route: 'bookings', order: 1, isActive: true },
    { name: 'rooms', label: 'Rooms', icon: 'DoorOpen', route: 'rooms', order: 2, isActive: true },
    { name: 'room-types', label: 'Room Types', icon: 'Building2', route: 'room-types', order: 3, isActive: true },
    { name: 'roles', label: 'Roles', icon: 'UserCog', route: 'roles', order: 4, isActive: true },
    { name: 'employees', label: 'Employees', icon: 'Users', route: 'employees', order: 5, isActive: true },
    { name: 'hotels', label: 'Hotels', icon: 'Building', route: 'hotels', order: 6, isActive: true },
    { name: 'menus', label: 'Menu Management', icon: 'Menu', route: 'menus', order: 7, isActive: true },
  ]);
  
  // Create Mappings parent menu
  const mappingsMenu = await Menu.create({
    name: 'mappings',
    label: 'Mappings',
    icon: 'Link2',
    route: '',
    order: 8,
    isActive: true,
  });
  
  // Create submenus under Mappings
  const roleMenuMapping = await Menu.create({
    name: 'role-menu',
    label: 'Role Menu Mapping',
    icon: 'Shield',
    route: 'role-menu',
    order: 0,
    isActive: true,
    parentMenu: mappingsMenu._id,
  });
  
  const userHotelMapping = await Menu.create({
    name: 'user-hotel',
    label: 'User-Hotel Mapping',
    icon: 'Link2',
    route: 'user-hotel',
    order: 1,
    isActive: true,
    parentMenu: mappingsMenu._id,
  });
  
  // Update mappings menu with submenus
  await Menu.findByIdAndUpdate(mappingsMenu._id, {
    subMenus: [roleMenuMapping._id, userHotelMapping._id]
  });
  
  console.log(`Created ${defaultMenus.length + 3} menus (including mappings)`);

  console.log('\n✅ Seeding completed successfully!');
  console.log(`- Hotels: ${hotels.length}`);
  console.log(`- Room Types: ${roomTypes.length}`);
  console.log(`- Rooms: ${rooms.length}`);
  console.log(`- Bookings: ${bookings.length}`);
  console.log(`- Menus: ${defaultMenus.length + 3}`);
  
  await mongoose.disconnect();
}

seed().catch((e) => {
  console.error('Seeding error:', e);
  process.exit(1);
});
