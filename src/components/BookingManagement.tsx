import { useState, useEffect } from 'react';
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Plus, Pencil, Trash2, Calendar, Filter } from "lucide-react";
import { toast } from "sonner@2.0.3";
import type { Booking, Room, RoomType } from '../App';
import { createBooking, updateBooking, deleteBooking } from "../services/bookingApi";
import { listHotels } from "../services/hotelApi";

interface BookingManagementProps {
  bookings: Booking[];
  setBookings: React.Dispatch<React.SetStateAction<Booking[]>>;
  rooms: Room[];
  roomTypes: RoomType[];
}

export function BookingManagement({ bookings, setBookings, rooms, roomTypes }: BookingManagementProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [bookingType, setBookingType] = useState<'normal' | 'future'>('normal');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [hotels, setHotels] = useState<any[]>([]);
  
  const [formData, setFormData] = useState({
    roomId: '',
    guestName: '',
    guestEmail: '',
    guestPhone: '',
    checkIn: '',
    checkOut: '',
    guests: '',
    status: 'confirmed' as Booking['status'],
    hotel: ''
  });

  useEffect(() => {
    loadHotels();
  }, []);

  const loadHotels = async () => {
    try {
      const data = await listHotels();
      setHotels(data);
    } catch (e) {
      console.error('Failed to load hotels:', e);
    }
  };

  const resetForm = () => {
    setFormData({
      roomId: '',
      guestName: '',
      guestEmail: '',
      guestPhone: '',
      checkIn: '',
      checkOut: '',
      guests: '',
      status: 'confirmed'
    });
    setEditingBooking(null);
  };

  const calculateTotalPrice = (roomId: string, checkIn: string, checkOut: string): number => {
    const room = rooms.find(r => r.id === roomId);
    if (!room) return 0;
    
    const roomType = roomTypes.find(rt => rt.id === room.roomTypeId);
    if (!roomType) return 0;

    const nights = Math.ceil(
      (new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24)
    );

    return roomType.basePrice * Math.max(1, nights);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.roomId || !formData.guestName || !formData.guestEmail || 
        !formData.checkIn || !formData.checkOut || !formData.guests) {
      toast.error('Please fill in all required fields');
      return;
    }

    // Validate dates
    const checkInDate = new Date(formData.checkIn);
    const checkOutDate = new Date(formData.checkOut);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (checkOutDate <= checkInDate) {
      toast.error('Check-out date must be after check-in date');
      return;
    }

    if (bookingType === 'future' && checkInDate < today) {
      toast.error('Future bookings must have a check-in date in the future');
      return;
    }

    const totalPrice = calculateTotalPrice(formData.roomId, formData.checkIn, formData.checkOut);

    try {
      const selectedRoom = rooms.find(r => r.id === formData.roomId);
      const hotel = hotels[0];
      const hotelId = hotel?._id || hotel?.id || hotels[0]?._id || hotels[0]?.id;

      if (editingBooking) {
        // Update existing
        const updated = await updateBooking(editingBooking.id!, {
          room: formData.roomId,
          guestName: formData.guestName,
          guestEmail: formData.guestEmail,
          guestPhone: formData.guestPhone,
          checkIn: formData.checkIn,
          checkOut: formData.checkOut,
          guests: parseInt(formData.guests),
          status: formData.status,
          totalPrice,
          bookingType,
          hotel: hotelId
        });
        setBookings(prev => prev.map(b => b.id === editingBooking.id ? {
          ...b,
          roomId: typeof updated.room === 'object' ? updated.room._id : updated.room,
          guestName: updated.guestName,
          guestEmail: updated.guestEmail || '',
          guestPhone: updated.guestPhone || '',
          checkIn: typeof updated.checkIn === 'string' ? updated.checkIn : new Date(updated.checkIn).toISOString().split('T')[0],
          checkOut: typeof updated.checkOut === 'string' ? updated.checkOut : new Date(updated.checkOut).toISOString().split('T')[0],
          guests: updated.guests || 1,
          totalPrice: updated.totalPrice || 0,
          status: updated.status,
          bookingType: updated.bookingType || 'normal'
        } : b));
        toast.success('Booking updated successfully');
        setEditingBooking(null);
      } else {
        // Add new
        const created = await createBooking({
          room: formData.roomId,
          guestName: formData.guestName,
          guestEmail: formData.guestEmail,
          guestPhone: formData.guestPhone,
          checkIn: formData.checkIn,
          checkOut: formData.checkOut,
          guests: parseInt(formData.guests),
          totalPrice,
          status: formData.status,
          bookingType,
          hotel: hotelId
        });
        setBookings(prev => [{
          id: created._id || created.id,
          roomId: typeof created.room === 'object' ? created.room._id : created.room,
          guestName: created.guestName,
          guestEmail: created.guestEmail || '',
          guestPhone: created.guestPhone || '',
          checkIn: typeof created.checkIn === 'string' ? created.checkIn : new Date(created.checkIn).toISOString().split('T')[0],
          checkOut: typeof created.checkOut === 'string' ? created.checkOut : new Date(created.checkOut).toISOString().split('T')[0],
          guests: created.guests || 1,
          totalPrice: created.totalPrice || 0,
          status: created.status,
          bookingType: created.bookingType || 'normal',
          createdAt: created.createdAt || new Date().toISOString().split('T')[0]
        }, ...prev]);
        toast.success(`${bookingType === 'future' ? 'Future booking' : 'Booking'} created successfully`);
        setIsAddDialogOpen(false);
      }
      
      resetForm();
    } catch (e: any) {
      toast.error(e.message || 'Failed to save booking');
    }
  };

  const handleEdit = (booking: Booking) => {
    setEditingBooking(booking);
    setFormData({
      roomId: booking.roomId,
      guestName: booking.guestName,
      guestEmail: booking.guestEmail,
      guestPhone: booking.guestPhone,
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      guests: booking.guests.toString(),
      status: booking.status
    });
    setBookingType(booking.bookingType);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this booking?')) return;
    try {
      await deleteBooking(id);
      setBookings(prev => prev.filter(b => b.id !== id));
      toast.success('Booking deleted successfully');
    } catch (e: any) {
      toast.error(e.message || 'Failed to delete booking');
    }
  };

  const handleStatusChange = (bookingId: string, newStatus: Booking['status']) => {
    setBookings(prev => prev.map(b => 
      b.id === bookingId ? { ...b, status: newStatus } : b
    ));
    toast.success(`Booking status updated to ${newStatus}`);
  };

  // Get available rooms for booking
  const getAvailableRooms = () => {
    return rooms.filter(r => r.status === 'available');
  };

  // Filter bookings
  const filteredBookings = bookings.filter(booking => {
    if (filterStatus !== 'all' && booking.status !== filterStatus) return false;
    return true;
  });

  const getStatusColor = (status: Booking['status']) => {
    switch (status) {
      case 'confirmed': return 'secondary';
      case 'checked-in': return 'default';
      case 'checked-out': return 'outline';
      case 'cancelled': return 'destructive';
    }
  };

  const BookingForm = () => (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <Label>Booking Type</Label>
          <Tabs value={bookingType} onValueChange={(v) => setBookingType(v as 'normal' | 'future')}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="normal">Normal Booking</TabsTrigger>
              <TabsTrigger value="future">Future Booking</TabsTrigger>
            </TabsList>
          </Tabs>
          <p className="text-xs text-slate-600 mt-2">
            {bookingType === 'future' 
              ? 'Schedule a booking for a future date' 
              : 'Create a booking for immediate or near-term dates'}
          </p>
        </div>
      </div>

      <div>
        <Label htmlFor="guestName">Guest Name *</Label>
        <Input
          id="guestName"
          value={formData.guestName}
          onChange={(e) => setFormData({ ...formData, guestName: e.target.value })}
          placeholder="John Doe"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="guestEmail">Email *</Label>
          <Input
            id="guestEmail"
            type="email"
            value={formData.guestEmail}
            onChange={(e) => setFormData({ ...formData, guestEmail: e.target.value })}
            placeholder="john@example.com"
          />
        </div>
        <div>
          <Label htmlFor="guestPhone">Phone *</Label>
          <Input
            id="guestPhone"
            type="tel"
            value={formData.guestPhone}
            onChange={(e) => setFormData({ ...formData, guestPhone: e.target.value })}
            placeholder="+1234567890"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="room">Room *</Label>
        <Select
          value={formData.roomId}
          onValueChange={(value) => setFormData({ ...formData, roomId: value })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select a room" />
          </SelectTrigger>
          <SelectContent>
            {getAvailableRooms().map((room) => {
              const roomType = roomTypes.find(rt => rt.id === room.roomTypeId);
              return (
                <SelectItem key={room.id} value={room.id}>
                  Room {room.roomNumber} - {roomType?.name} (${roomType?.basePrice}/night)
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="checkIn">Check-in Date *</Label>
          <Input
            id="checkIn"
            type="date"
            value={formData.checkIn}
            onChange={(e) => setFormData({ ...formData, checkIn: e.target.value })}
          />
        </div>
        <div>
          <Label htmlFor="checkOut">Check-out Date *</Label>
          <Input
            id="checkOut"
            type="date"
            value={formData.checkOut}
            onChange={(e) => setFormData({ ...formData, checkOut: e.target.value })}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="guests">Number of Guests *</Label>
        <Input
          id="guests"
          type="number"
          value={formData.guests}
          onChange={(e) => setFormData({ ...formData, guests: e.target.value })}
          placeholder="2"
          min="1"
        />
      </div>

      {formData.roomId && formData.checkIn && formData.checkOut && (
        <div className="p-4 bg-slate-100 rounded-lg">
          <p className="text-sm text-slate-600">Total Price</p>
          <p className="text-slate-900">
            ${calculateTotalPrice(formData.roomId, formData.checkIn, formData.checkOut).toFixed(2)}
          </p>
        </div>
      )}

      <div>
        <Label htmlFor="status">Status *</Label>
        <Select
          value={formData.status}
          onValueChange={(value) => setFormData({ ...formData, status: value as Booking['status'] })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="checked-in">Checked In</SelectItem>
            <SelectItem value="checked-out">Checked Out</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex gap-2 justify-end">
        <Button 
          type="button" 
          variant="outline"
          onClick={() => {
            setIsAddDialogOpen(false);
            setEditingBooking(null);
            resetForm();
          }}
        >
          Cancel
        </Button>
        <Button type="submit">
          {editingBooking ? 'Update' : 'Create'} Booking
        </Button>
      </div>
    </form>
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h2 className="text-slate-900">Booking Management</h2>
          <p className="text-slate-600">Manage all reservations and bookings</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="w-4 h-4 mr-2" />
              New Booking
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Booking</DialogTitle>
              <DialogDescription>
                Add a new booking to the system
              </DialogDescription>
            </DialogHeader>
            <BookingForm />
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <Filter className="w-4 h-4 text-slate-600" />
            <div>
              <Label htmlFor="filterStatus" className="text-xs">Status</Label>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="checked-in">Checked In</SelectItem>
                  <SelectItem value="checked-out">Checked Out</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bookings Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Guest</TableHead>
                  <TableHead>Room</TableHead>
                  <TableHead>Check-in</TableHead>
                  <TableHead>Check-out</TableHead>
                  <TableHead>Guests</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBookings.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-slate-600">
                      No bookings found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredBookings.map((booking) => {
                    const room = rooms.find(r => r.id === booking.roomId);
                    const roomType = roomTypes.find(rt => rt.id === room?.roomTypeId);
                    return (
                      <TableRow key={booking.id}>
                        <TableCell>
                          <div>
                            <p>{booking.guestName}</p>
                            <p className="text-xs text-slate-600">{booking.guestEmail}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p>Room {room?.roomNumber}</p>
                            <p className="text-xs text-slate-600">{roomType?.name}</p>
                          </div>
                        </TableCell>
                        <TableCell>{booking.checkIn}</TableCell>
                        <TableCell>{booking.checkOut}</TableCell>
                        <TableCell>{booking.guests}</TableCell>
                        <TableCell>${booking.totalPrice}</TableCell>
                        <TableCell>
                          <Select
                            value={booking.status}
                            onValueChange={(value) => handleStatusChange(booking.id, value as Booking['status'])}
                          >
                            <SelectTrigger className="w-[130px]">
                              <Badge variant={getStatusColor(booking.status)}>
                                {booking.status}
                              </Badge>
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="confirmed">Confirmed</SelectItem>
                              <SelectItem value="checked-in">Checked In</SelectItem>
                              <SelectItem value="checked-out">Checked Out</SelectItem>
                              <SelectItem value="cancelled">Cancelled</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {booking.bookingType}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex gap-2 justify-end">
                            <Dialog open={editingBooking?.id === booking.id} onOpenChange={(open) => {
                              if (!open) {
                                setEditingBooking(null);
                                resetForm();
                              }
                            }}>
                              <DialogTrigger asChild>
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => handleEdit(booking)}
                                >
                                  <Pencil className="w-4 h-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-h-[90vh] overflow-y-auto">
                                <DialogHeader>
                                  <DialogTitle>Edit Booking</DialogTitle>
                                  <DialogDescription>
                                    Update booking details
                                  </DialogDescription>
                                </DialogHeader>
                                <BookingForm />
                              </DialogContent>
                            </Dialog>
                            
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(booking.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
