import { useState, useEffect } from 'react';
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Badge } from "./ui/badge";
import { Plus, Pencil, Trash2, Filter } from "lucide-react";
import { toast } from "sonner@2.0.3";
import type { Room, RoomType } from '../App';
import { listRooms, createRoom, updateRoom, deleteRoom } from "../services/roomApi";
import { listHotels } from "../services/hotelApi";

interface RoomManagementProps {
  rooms: Room[];
  setRooms: React.Dispatch<React.SetStateAction<Room[]>>;
  roomTypes: RoomType[];
}

type RoomFormData = {
  roomNumber: string;
  roomTypeId: string;
  floor: string;
  status: 'available' | 'occupied' | 'maintenance';
  hotel: string;
};

export function RoomManagement({ rooms, setRooms, roomTypes }: RoomManagementProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterFloor, setFilterFloor] = useState<string>('all');
  const [hotels, setHotels] = useState<any[]>([]);
  
  const [formData, setFormData] = useState<RoomFormData>({
    roomNumber: '',
    roomTypeId: '',
    floor: '',
    status: 'available',
    hotel: ''
  });

  useEffect(() => {
    loadHotels();
  }, []);

  const loadHotels = async () => {
    try {
      const data = await listHotels();
      setHotels(data);
      if (data.length > 0 && !formData.hotel) {
        setFormData(prev => ({ ...prev, hotel: data[0]._id || data[0].id }));
      }
    } catch (e) {
      console.error('Failed to load hotels:', e);
    }
  };

  const resetForm = () => {
    setFormData({
      roomNumber: '',
      roomTypeId: '',
      floor: '',
      status: 'available',
      hotel: hotels[0]?._id || hotels[0]?.id || ''
    });
    setEditingRoom(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.roomNumber || !formData.roomTypeId || !formData.floor || !formData.hotel) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      if (editingRoom) {
        // Update existing
        const updated = await updateRoom(editingRoom.id!, {
          roomNumber: formData.roomNumber,
          roomType: formData.roomTypeId,
          floor: parseInt(formData.floor),
          status: formData.status,
          hotel: formData.hotel
        });
        setRooms(prev => prev.map(r => r.id === editingRoom.id ? {
          ...r,
          roomNumber: updated.roomNumber,
          roomTypeId: typeof updated.roomType === 'object' ? updated.roomType._id : updated.roomType,
          floor: updated.floor,
          status: updated.status
        } : r));
        toast.success('Room updated successfully');
        setEditingRoom(null);
      } else {
        // Add new
        const created = await createRoom({
          roomNumber: formData.roomNumber,
          roomType: formData.roomTypeId,
          floor: parseInt(formData.floor),
          status: formData.status,
          hotel: formData.hotel
        });
        setRooms(prev => [{
          id: created._id || created.id,
          roomNumber: created.roomNumber,
          roomTypeId: typeof created.roomType === 'object' ? created.roomType._id : created.roomType,
          floor: created.floor,
          status: created.status
        }, ...prev]);
        toast.success('Room added successfully');
        setIsAddDialogOpen(false);
      }
      
      resetForm();
    } catch (e: any) {
      toast.error(e.message || 'Failed to save room');
    }
  };

  const handleEdit = (room: Room) => {
    setEditingRoom(room);
    setFormData({
      roomNumber: room.roomNumber,
      roomTypeId: room.roomTypeId,
      floor: room.floor.toString(),
      status: room.status,
      hotel: hotels[0]?._id || hotels[0]?.id || ''
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this room?')) return;
    try {
      await deleteRoom(id);
      setRooms(prev => prev.filter(r => r.id !== id));
      toast.success('Room deleted successfully');
    } catch (e: any) {
      toast.error(e.message || 'Failed to delete room');
    }
  };

  // Filter rooms
  const filteredRooms = rooms.filter(room => {
    if (filterStatus !== 'all' && room.status !== filterStatus) return false;
    if (filterFloor !== 'all' && room.floor.toString() !== filterFloor) return false;
    return true;
  });

  // Get unique floors
  const floors = Array.from(new Set(rooms.map(r => r.floor))).sort((a, b) => a - b);

  const getStatusColor = (status: Room['status']) => {
    switch (status) {
      case 'available': return 'default';
      case 'occupied': return 'secondary';
      case 'maintenance': return 'destructive';
    }
  };

  const RoomForm = () => (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="roomNumber">Room Number *</Label>
        <Input
          id="roomNumber"
          value={formData.roomNumber}
          onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
          placeholder="e.g., 101"
        />
      </div>

      <div>
        <Label htmlFor="roomType">Room Type *</Label>
        <Select
          value={formData.roomTypeId}
          onValueChange={(value) => setFormData({ ...formData, roomTypeId: value })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select room type" />
          </SelectTrigger>
          <SelectContent>
            {roomTypes.map((type) => (
              <SelectItem key={type.id} value={type.id}>
                {type.name} - ${type.basePrice}/night
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="floor">Floor *</Label>
        <Input
          id="floor"
          type="number"
          value={formData.floor}
          onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
          placeholder="1"
        />
      </div>

      <div>
        <Label htmlFor="status">Status *</Label>
        <Select
          value={formData.status}
          onValueChange={(value) => setFormData({ ...formData, status: value as Room['status'] })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="available">Available</SelectItem>
            <SelectItem value="occupied">Occupied</SelectItem>
            <SelectItem value="maintenance">Maintenance</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex gap-2 justify-end">
        <Button 
          type="button" 
          variant="outline"
          onClick={() => {
            setIsAddDialogOpen(false);
            setEditingRoom(null);
            resetForm();
          }}
        >
          Cancel
        </Button>
        <Button type="submit">
          {editingRoom ? 'Update' : 'Add'} Room
        </Button>
      </div>
    </form>
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h2 className="text-slate-900">Room Management</h2>
          <p className="text-slate-600">Manage all rooms in your hotel</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="w-4 h-4 mr-2" />
              Add Room
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Room</DialogTitle>
              <DialogDescription>
                Add a new room to your hotel inventory
              </DialogDescription>
            </DialogHeader>
            <RoomForm />
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <Filter className="w-4 h-4 text-slate-600" />
            <div className="flex flex-wrap gap-4">
              <div>
                <Label htmlFor="filterStatus" className="text-xs">Status</Label>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="available">Available</SelectItem>
                    <SelectItem value="occupied">Occupied</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="filterFloor" className="text-xs">Floor</Label>
                <Select value={filterFloor} onValueChange={setFilterFloor}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Floors</SelectItem>
                    {floors.map(floor => (
                      <SelectItem key={floor} value={floor.toString()}>
                        Floor {floor}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Rooms Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Room Number</TableHead>
                <TableHead>Room Type</TableHead>
                <TableHead>Floor</TableHead>
                <TableHead>Price/Night</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRooms.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-slate-600">
                    No rooms found
                  </TableCell>
                </TableRow>
              ) : (
                filteredRooms.map((room) => {
                  const roomType = roomTypes.find(rt => rt.id === room.roomTypeId);
                  return (
                    <TableRow key={room.id}>
                      <TableCell>{room.roomNumber}</TableCell>
                      <TableCell>{roomType?.name || 'Unknown'}</TableCell>
                      <TableCell>{room.floor}</TableCell>
                      <TableCell>${roomType?.basePrice || 0}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusColor(room.status)}>
                          {room.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-2 justify-end">
                          <Dialog open={editingRoom?.id === room.id} onOpenChange={(open) => {
                            if (!open) {
                              setEditingRoom(null);
                              resetForm();
                            }
                          }}>
                            <DialogTrigger asChild>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => handleEdit(room)}
                              >
                                <Pencil className="w-4 h-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Edit Room</DialogTitle>
                                <DialogDescription>
                                  Update room details
                                </DialogDescription>
                              </DialogHeader>
                              <RoomForm />
                            </DialogContent>
                          </Dialog>
                          
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(room.id)}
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
        </CardContent>
      </Card>
    </div>
  );
}
