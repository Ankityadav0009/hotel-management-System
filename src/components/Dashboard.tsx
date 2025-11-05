import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Building2, DoorOpen, CalendarCheck, TrendingUp } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import type { Room, Booking, RoomType } from '../App';

interface DashboardProps {
  rooms: Room[];
  bookings: Booking[];
  roomTypes: RoomType[];
}

export function Dashboard({ rooms, bookings, roomTypes }: DashboardProps) {
  // Calculate stats
  const totalRooms = rooms.length;
  const availableRooms = rooms.filter(r => r.status === 'available').length;
  const occupiedRooms = rooms.filter(r => r.status === 'occupied').length;
  const maintenanceRooms = rooms.filter(r => r.status === 'maintenance').length;
  const occupancyRate = totalRooms > 0 ? ((occupiedRooms / totalRooms) * 100).toFixed(1) : '0';
  
  const activeBookings = bookings.filter(b => b.status === 'confirmed' || b.status === 'checked-in').length;
  const totalRevenue = bookings
    .filter(b => b.status !== 'cancelled')
    .reduce((sum, b) => sum + b.totalPrice, 0);

  // Room status data for pie chart
  const roomStatusData = [
    { name: 'Available', value: availableRooms, color: '#10b981' },
    { name: 'Occupied', value: occupiedRooms, color: '#2563eb' },
    { name: 'Maintenance', value: maintenanceRooms, color: '#f59e0b' }
  ];

  // Bookings by room type
  const bookingsByType = roomTypes.map(type => {
    const typeRoomIds = rooms.filter(r => r.roomTypeId === type.id).map(r => r.id);
    const count = bookings.filter(b => 
      typeRoomIds.includes(b.roomId) && b.status !== 'cancelled'
    ).length;
    return {
      name: type.name,
      bookings: count
    };
  });

  // Recent bookings
  const recentBookings = [...bookings]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="mb-8">
        <h2 className="text-slate-900">Dashboard</h2>
        <p className="text-slate-600">Overview of your hotel operations</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-blue-600">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm text-slate-600">Total Rooms</CardTitle>
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Building2 className="w-5 h-5 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-slate-900">{totalRooms}</div>
            <p className="text-xs text-slate-600 mt-1">
              {availableRooms} available
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-600">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm text-slate-600">Occupancy Rate</CardTitle>
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <DoorOpen className="w-5 h-5 text-green-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-slate-900">{occupancyRate}%</div>
            <p className="text-xs text-slate-600 mt-1">
              {occupiedRooms} rooms occupied
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-600">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm text-slate-600">Active Bookings</CardTitle>
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <CalendarCheck className="w-5 h-5 text-purple-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-slate-900">{activeBookings}</div>
            <p className="text-xs text-slate-600 mt-1">
              Total: {bookings.length}
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-emerald-600">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm text-slate-600">Total Revenue</CardTitle>
            <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-slate-900">${totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-slate-600 mt-1">
              From all bookings
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Room Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={roomStatusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {roomStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Bookings by Room Type</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={bookingsByType}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="bookings" fill="#2563eb" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Bookings */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Bookings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentBookings.length === 0 ? (
              <p className="text-slate-600 text-center py-4">No bookings yet</p>
            ) : (
              recentBookings.map((booking) => {
                const room = rooms.find(r => r.id === booking.roomId);
                const roomType = roomTypes.find(rt => rt.id === room?.roomTypeId);
                
                return (
                  <div key={booking.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="text-slate-900">{booking.guestName}</p>
                      <p className="text-sm text-slate-600">
                        Room {room?.roomNumber} - {roomType?.name}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        {booking.checkIn} to {booking.checkOut}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge variant={
                        booking.status === 'checked-in' ? 'default' :
                        booking.status === 'confirmed' ? 'secondary' :
                        booking.status === 'checked-out' ? 'outline' : 'destructive'
                      }>
                        {booking.status}
                      </Badge>
                      <p className="text-sm text-slate-900 mt-2">${booking.totalPrice}</p>
                      {booking.bookingType === 'future' && (
                        <Badge variant="outline" className="mt-1">Future</Badge>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
