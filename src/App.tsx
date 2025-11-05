import { useState, useEffect } from 'react';
import { listHotels } from "./services/hotelApi";
import { listRoomTypes } from "./services/roomTypeApi";
import { listRooms } from "./services/roomApi";
import { listBookings } from "./services/bookingApi";
import { listRoles } from "./services/roleApi";
import { listUsers } from "./services/userApi";
import { Toaster } from "./components/ui/sonner";
import { Layout } from "./components/Layout";
import { Login } from "./components/Login";
import { Dashboard } from "./components/Dashboard";
import { RoomManagement } from "./components/RoomManagement";
import { RoomTypeManagement } from "./components/RoomTypeManagement";
import { BookingManagement } from "./components/BookingManagement";
import { EmployeeManagement } from "./components/EmployeeManagement";
import { HotelManagement } from "./components/HotelManagement";
import { RoleMenuMapping } from "./components/RoleMenuMapping";
import { UserHotelMapping } from "./components/UserHotelMapping";
import { RoleManagement, type Role } from "./components/RoleManagement";
import { MenuManagement } from "./components/MenuManagement";

export interface RoomType {
  id: string;
  name: string;
  description: string;
  basePrice: number;
  capacity: number;
  amenities: string[];
}

export interface Room {
  id: string;
  roomNumber: string;
  roomTypeId: string;
  floor: number;
  status: 'available' | 'occupied' | 'maintenance';
}

export interface Booking {
  id: string;
  roomId: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalPrice: number;
  status: 'confirmed' | 'checked-in' | 'checked-out' | 'cancelled';
  bookingType: 'normal' | 'future';
  createdAt: string;
}

export interface Hotel {
  id: string;
  name: string;
  code: string;
  city: string;
  address: string;
}

export interface AppUser {
  id: string;
  username: string;
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<string>('');
  const [currentView, setCurrentView] = useState('bookings'); // Default to bookings

  // Check for existing session on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('av_guest_house_user');
    if (savedUser) {
      setCurrentUser(savedUser);
      setIsAuthenticated(true);
    }
  }, []);

  // Load data from backend after auth
  useEffect(() => {
    if (!isAuthenticated) return;
    (async () => {
      try {
        // Load hotels
        const hotelsData = await listHotels();
        setHotels(hotelsData.map((h: any) => ({ id: h._id || h.id, name: h.name, code: h.code, city: h.city || '', address: h.address || '' })));
      } catch (e) {
        console.warn('Failed to load hotels from API:', e);
      }
      
      try {
        // Load room types
        const roomTypesData = await listRoomTypes();
        setRoomTypes(roomTypesData.map((rt: any) => ({
          id: rt._id || rt.id,
          name: rt.name,
          description: rt.description || '',
          basePrice: rt.basePrice,
          capacity: rt.capacity,
          amenities: rt.amenities || []
        })));
      } catch (e) {
        console.warn('Failed to load room types from API:', e);
      }
      
      try {
        // Load rooms
        const roomsData = await listRooms();
        setRooms(roomsData.map((r: any) => ({
          id: r._id || r.id,
          roomNumber: r.roomNumber,
          roomTypeId: r.roomTypeId || (typeof r.roomType === 'object' ? r.roomType._id : r.roomType),
          floor: r.floor,
          status: r.status
        })));
      } catch (e) {
        console.warn('Failed to load rooms from API:', e);
      }
      
      try {
        // Load bookings
        const bookingsData = await listBookings();
        setBookings(bookingsData.map((b: any) => ({
          id: b._id || b.id,
          roomId: b.roomId || (typeof b.room === 'object' ? b.room._id : b.room),
          guestName: b.guestName,
          guestEmail: b.guestEmail || '',
          guestPhone: b.guestPhone || '',
          checkIn: b.checkIn,
          checkOut: b.checkOut,
          guests: b.guests || 1,
          totalPrice: b.totalPrice || 0,
          status: b.status,
          bookingType: b.bookingType || 'normal',
          createdAt: b.createdAt
        })));
      } catch (e) {
        console.warn('Failed to load bookings from API:', e);
      }
      
      try {
        // Load roles
        const rolesData = await listRoles();
        setRoles(rolesData.map((r: any) => ({
          id: r._id || r.id,
          name: r.name,
          description: r.description
        })));
      } catch (e) {
        console.warn('Failed to load roles from API:', e);
      }
      
      try {
        // Load users
        const usersData = await listUsers();
        setUsers(usersData.map((u: any) => ({
          id: u._id || u.id,
          username: u.username
        })));
        
        // Load user hotel mappings
        const mappings: Record<string, string | null> = {};
        usersData.forEach((u: any) => {
          mappings[u._id || u.id] = typeof u.hotel === 'object' ? u.hotel._id : u.hotel || null;
        });
        setUserHotelMap(mappings);
      } catch (e) {
        console.warn('Failed to load users from API:', e);
      }
    })();
  }, [isAuthenticated]);

  const handleLogin = (username: string) => {
    setCurrentUser(username);
    setIsAuthenticated(true);
    localStorage.setItem('av_guest_house_user', username);
  };

  const handleLogout = () => {
    setCurrentUser('');
    setIsAuthenticated(false);
    localStorage.removeItem('av_guest_house_user');
    setCurrentView('bookings'); // Reset to default view
  };

  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);

  const [hotels, setHotels] = useState<Hotel[]>([]);

  const [roles, setRoles] = useState<Role[]>([]);
  const [roleMenuMap, setRoleMenuMap] = useState<Record<string, string[]>>({});
  const [users, setUsers] = useState<AppUser[]>([]);
  const [userHotelMap, setUserHotelMap] = useState<Record<string, string | null>>({});

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <Dashboard 
            rooms={rooms} 
            bookings={bookings} 
            roomTypes={roomTypes}
          />
        );
      case 'bookings':
        return (
          <BookingManagement 
            bookings={bookings}
            setBookings={setBookings}
            rooms={rooms}
            roomTypes={roomTypes}
          />
        );
      case 'rooms':
        return (
          <RoomManagement 
            rooms={rooms}
            setRooms={setRooms}
            roomTypes={roomTypes}
          />
        );
      case 'room-types':
        return (
          <RoomTypeManagement 
            roomTypes={roomTypes}
            setRoomTypes={setRoomTypes}
          />
        );
      case 'roles':
        return <RoleManagement roles={roles} setRoles={(updater) => setRoles(prev => updater(prev))} />;
      case 'employees':
        return <EmployeeManagement />;
      case 'hotels':
        return <HotelManagement hotels={hotels} setHotels={(updater) => setHotels(prev => updater(prev))} />;
      case 'role-menu':
        return <RoleMenuMapping roles={roles} roleMenuMap={roleMenuMap} setRoleMenuMap={(updater) => setRoleMenuMap(prev => updater(prev))} />;
      case 'user-hotel':
        return <UserHotelMapping hotels={hotels} users={users} userHotelMap={userHotelMap} setUserHotelMap={(updater) => setUserHotelMap(prev => updater(prev))} />;
      case 'menus':
        return <MenuManagement />;
      default:
        return (
          <BookingManagement 
            bookings={bookings}
            setBookings={setBookings}
            rooms={rooms}
            roomTypes={roomTypes}
          />
        );
    }
  };

  // Show login screen if not authenticated
  if (!isAuthenticated) {
    return (
      <>
        <Toaster />
        <Login onLogin={handleLogin} />
      </>
    );
  }

  // Show main application if authenticated
  return (
    <>
      <Toaster />
      <Layout 
        currentView={currentView} 
        onViewChange={setCurrentView}
        username={currentUser}
        onLogout={handleLogout}
      >
        {renderView()}
      </Layout>
    </>
  );
}
