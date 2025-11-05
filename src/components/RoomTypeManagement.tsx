import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Plus, Pencil, Trash2, Users, DollarSign } from "lucide-react";
import { toast } from "sonner@2.0.3";
import type { RoomType } from '../App';
import { listRoomTypes, createRoomType, updateRoomType, deleteRoomType } from "../services/roomTypeApi";

interface RoomTypeManagementProps {
  roomTypes: RoomType[];
  setRoomTypes: React.Dispatch<React.SetStateAction<RoomType[]>>;
}

export function RoomTypeManagement({ roomTypes: initialRoomTypes, setRoomTypes: setInitialRoomTypes }: RoomTypeManagementProps) {
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingType, setEditingType] = useState<RoomType | null>(null);
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('table');
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    basePrice: '',
    capacity: '',
    amenities: ''
  });

  useEffect(() => {
    loadRoomTypes();
  }, []);

  const loadRoomTypes = async () => {
    try {
      const data = await listRoomTypes();
      setRoomTypes(data.map((rt: any) => ({
        id: rt._id || rt.id,
        name: rt.name,
        description: rt.description || '',
        basePrice: rt.basePrice,
        capacity: rt.capacity,
        amenities: rt.amenities || []
      })));
    } catch (e) {
      console.error('Failed to load room types:', e);
      toast.error('Failed to load room types');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      basePrice: '',
      capacity: '',
      amenities: ''
    });
    setEditingType(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.basePrice || !formData.capacity) {
      toast.error('Please fill in all required fields');
      return;
    }

    const amenitiesArray = formData.amenities
      .split(',')
      .map(a => a.trim())
      .filter(a => a.length > 0);

    try {
      if (editingType) {
        // Update existing
        const updated = await updateRoomType(editingType.id!, {
          name: formData.name,
          description: formData.description,
          basePrice: parseFloat(formData.basePrice),
          capacity: parseInt(formData.capacity),
          amenities: amenitiesArray
        });
        setRoomTypes(prev => prev.map(rt => 
          rt.id === editingType.id 
            ? {
                id: updated._id || updated.id,
                name: updated.name,
                description: updated.description || '',
                basePrice: updated.basePrice,
                capacity: updated.capacity,
                amenities: updated.amenities || []
              }
            : rt
        ));
        toast.success('Room type updated successfully');
        setEditingType(null);
      } else {
        // Add new
        const created = await createRoomType({
          name: formData.name,
          description: formData.description,
          basePrice: parseFloat(formData.basePrice),
          capacity: parseInt(formData.capacity),
          amenities: amenitiesArray
        });
        setRoomTypes(prev => [{
          id: created._id || created.id,
          name: created.name,
          description: created.description || '',
          basePrice: created.basePrice,
          capacity: created.capacity,
          amenities: created.amenities || []
        }, ...prev]);
        toast.success('Room type added successfully');
        setIsAddDialogOpen(false);
      }
      
      resetForm();
    } catch (e: any) {
      toast.error(e.message || 'Failed to save room type');
    }
  };

  const handleEdit = (roomType: RoomType) => {
    setEditingType(roomType);
    setFormData({
      name: roomType.name,
      description: roomType.description,
      basePrice: roomType.basePrice.toString(),
      capacity: roomType.capacity.toString(),
      amenities: roomType.amenities.join(', ')
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this room type?')) return;
    try {
      await deleteRoomType(id);
      setRoomTypes(prev => prev.filter(rt => rt.id !== id));
      toast.success('Room type deleted successfully');
    } catch (e: any) {
      toast.error(e.message || 'Failed to delete room type');
    }
  };

  const RoomTypeForm = () => (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="name">Room Type Name *</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="e.g., Deluxe Suite"
        />
      </div>

      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Describe this room type..."
          rows={3}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="basePrice">Base Price ($) *</Label>
          <Input
            id="basePrice"
            type="number"
            step="0.01"
            value={formData.basePrice}
            onChange={(e) => setFormData({ ...formData, basePrice: e.target.value })}
            placeholder="150.00"
          />
        </div>

        <div>
          <Label htmlFor="capacity">Capacity (guests) *</Label>
          <Input
            id="capacity"
            type="number"
            value={formData.capacity}
            onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
            placeholder="2"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="amenities">Amenities (comma-separated)</Label>
        <Input
          id="amenities"
          value={formData.amenities}
          onChange={(e) => setFormData({ ...formData, amenities: e.target.value })}
          placeholder="WiFi, TV, Mini Bar, Ocean View"
        />
      </div>

      <div className="flex gap-2 justify-end">
        <Button 
          type="button" 
          variant="outline"
          onClick={() => {
            setIsAddDialogOpen(false);
            setEditingType(null);
            resetForm();
          }}
        >
          Cancel
        </Button>
        <Button type="submit">
          {editingType ? 'Update' : 'Add'} Room Type
        </Button>
      </div>
    </form>
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-slate-900">Room Types</h2>
          <p className="text-slate-600">Manage different types of rooms in your hotel</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="w-4 h-4 mr-2" />
              Add Room Type
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Room Type</DialogTitle>
              <DialogDescription>
                Create a new room type with pricing and amenities
              </DialogDescription>
            </DialogHeader>
            <RoomTypeForm />
          </DialogContent>
        </Dialog>
      </div>

      <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as 'cards' | 'table')}>
        <TabsList>
          <TabsTrigger value="table">Table View</TabsTrigger>
          <TabsTrigger value="cards">Card View</TabsTrigger>
        </TabsList>

        <TabsContent value="table">
          <Card>
            <CardHeader>
              <CardTitle>Room Types</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Base Price</TableHead>
                    <TableHead>Capacity</TableHead>
                    <TableHead>Amenities</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {roomTypes.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-slate-600">No room types yet</TableCell>
                    </TableRow>
                  ) : roomTypes.map((roomType) => (
                    <TableRow key={roomType.id}>
                      <TableCell className="font-medium">{roomType.name}</TableCell>
                      <TableCell>{roomType.description || '-'}</TableCell>
                      <TableCell>${roomType.basePrice}/night</TableCell>
                      <TableCell>{roomType.capacity} guests</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {roomType.amenities.slice(0, 3).map((amenity, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {amenity}
                            </Badge>
                          ))}
                          {roomType.amenities.length > 3 && (
                            <Badge variant="secondary" className="text-xs">
                              +{roomType.amenities.length - 3}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Dialog open={editingType?.id === roomType.id} onOpenChange={(open) => {
                            if (!open) {
                              setEditingType(null);
                              resetForm();
                            }
                          }}>
                            <DialogTrigger asChild>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => handleEdit(roomType)}
                              >
                                <Pencil className="w-4 h-4 mr-1" />
                                Edit
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Edit Room Type</DialogTitle>
                                <DialogDescription>
                                  Update room type details and amenities
                                </DialogDescription>
                              </DialogHeader>
                              <RoomTypeForm />
                            </DialogContent>
                          </Dialog>
                          
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(roomType.id)}
                          >
                            <Trash2 className="w-4 h-4 mr-1" />
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cards">

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {roomTypes.map((roomType) => (
          <Card key={roomType.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <CardTitle>{roomType.name}</CardTitle>
                  <CardDescription className="mt-2">
                    {roomType.description || 'No description'}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-slate-700">
                  <DollarSign className="w-4 h-4" />
                  <span>${roomType.basePrice}/night</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <Users className="w-4 h-4" />
                  <span>{roomType.capacity} guests</span>
                </div>
              </div>

              {roomType.amenities.length > 0 && (
                <div>
                  <p className="text-sm text-slate-600 mb-2">Amenities:</p>
                  <div className="flex flex-wrap gap-2">
                    {roomType.amenities.map((amenity, index) => (
                      <Badge key={index} variant="secondary">
                        {amenity}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <Dialog open={editingType?.id === roomType.id} onOpenChange={(open) => {
                  if (!open) {
                    setEditingType(null);
                    resetForm();
                  }
                }}>
                  <DialogTrigger asChild>
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="flex-1"
                      onClick={() => handleEdit(roomType)}
                    >
                      <Pencil className="w-4 h-4 mr-2" />
                      Edit
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Edit Room Type</DialogTitle>
                      <DialogDescription>
                        Update room type details and amenities
                      </DialogDescription>
                    </DialogHeader>
                    <RoomTypeForm />
                  </DialogContent>
                </Dialog>
                
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => handleDelete(roomType.id)}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

          {roomTypes.length === 0 && (
            <Card>
              <CardContent className="py-12">
                <div className="text-center text-slate-600">
                  <p>No room types yet. Add your first room type to get started.</p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
