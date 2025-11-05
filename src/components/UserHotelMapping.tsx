import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Badge } from "./ui/badge";
import type { Hotel } from "./HotelManagement";
import { listUsers, createUser, updateUser, deleteUser, type User } from "../services/userApi";
import { listHotels } from "../services/hotelApi";
import { listRoles } from "../services/roleApi";
import { toast } from "sonner@2.0.3";

type Props = {
  hotels: Hotel[];
  users: User[];
  userHotelMap: Record<string, string | null>;
  setUserHotelMap: (updater: (prev: Record<string, string | null>) => Record<string, string | null>) => void;
};

export function UserHotelMapping({ hotels: initialHotels, users: initialUsers, userHotelMap: initialUserHotelMap, setUserHotelMap: setInitialUserHotelMap }: Props) {
  const [users, setUsers] = useState<User[]>([]);
  const [hotels, setHotels] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [form, setForm] = useState({ username: '', email: '', password: '', role: '', hotel: '' });
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    loadUsers();
    loadHotels();
    loadRoles();
  }, []);

  const loadUsers = async () => {
    try {
      const data = await listUsers();
      setUsers(data);
    } catch (e) {
      console.error('Failed to load users:', e);
      toast.error('Failed to load users');
    }
  };

  const loadHotels = async () => {
    try {
      const data = await listHotels();
      setHotels(data);
    } catch (e) {
      console.error('Failed to load hotels:', e);
    }
  };

  const loadRoles = async () => {
    try {
      const data = await listRoles();
      setRoles(data);
    } catch (e) {
      console.error('Failed to load roles:', e);
    }
  };

  const addUser = async () => {
    if (!form.username) {
      toast.error('Username is required');
      return;
    }
    try {
      const created = await createUser({
        username: form.username,
        email: form.email || undefined,
        password: form.password || undefined,
        role: form.role || undefined,
        hotel: form.hotel || null,
      });
      setUsers(prev => [created, ...prev]);
      if (form.hotel) {
        setInitialUserHotelMap(prev => ({ ...prev, [created.id!]: form.hotel }));
      }
      setForm({ username: '', email: '', password: '', role: '', hotel: '' });
      toast.success('User added successfully');
    } catch (e: any) {
      toast.error(e.message || 'Failed to add user');
    }
  };

  const updateUserData = async () => {
    if (!editingId || !form.username) {
      toast.error('Username is required');
      return;
    }
    try {
      const updated = await updateUser(editingId, {
        username: form.username,
        email: form.email || undefined,
        password: form.password || undefined,
        role: form.role || undefined,
        hotel: form.hotel || null,
      });
      setUsers(prev => prev.map(u => u.id === editingId ? updated : u));
      setInitialUserHotelMap(prev => ({ ...prev, [editingId]: form.hotel || null }));
      setForm({ username: '', email: '', password: '', role: '', hotel: '' });
      setEditingId(null);
      toast.success('User updated successfully');
    } catch (e: any) {
      toast.error(e.message || 'Failed to update user');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      await deleteUser(id);
      setUsers(prev => prev.filter(u => u.id !== id));
      setInitialUserHotelMap(prev => {
        const updated = { ...prev };
        delete updated[id];
        return updated;
      });
      toast.success('User deleted successfully');
    } catch (e: any) {
      toast.error(e.message || 'Failed to delete user');
    }
  };

  const handleEdit = (user: User) => {
    setEditingId(user.id || '');
    setForm({
      username: user.username,
      email: user.email || '',
      password: '',
      role: typeof user.role === 'object' ? user.role._id : user.role || '',
      hotel: typeof user.hotel === 'object' ? user.hotel._id : user.hotel || '',
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm({ username: '', email: '', password: '', role: '', hotel: '' });
  };

  const updateMapping = async (userId: string, hotelId: string) => {
    try {
      await updateUser(userId, { hotel: hotelId || null });
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, hotel: hotelId ? hotels.find(h => (h._id || h.id) === hotelId) : null } : u));
      setInitialUserHotelMap(prev => ({ ...prev, [userId]: hotelId || null }));
      toast.success('Hotel mapping updated');
    } catch (e: any) {
      toast.error(e.message || 'Failed to update mapping');
    }
  };

  return (
    <div className="space-y-6">
      <div className="mb-4">
        <h2 className="text-slate-900">User Hotel Mapping</h2>
        <p className="text-slate-600">Manage users and assign hotels</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{editingId ? 'Edit User' : 'Add User'}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
            <Input placeholder="Username" value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} />
            <Input placeholder="Email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
            <Input placeholder="Password" type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
            <Select value={form.role} onValueChange={(val) => setForm(f => ({ ...f, role: val }))}>
              <SelectTrigger>
                <SelectValue placeholder="Role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">None</SelectItem>
                {roles.map(r => (
                  <SelectItem key={r._id || r.id} value={r._id || r.id}>{r.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={form.hotel} onValueChange={(val) => setForm(f => ({ ...f, hotel: val }))}>
              <SelectTrigger>
                <SelectValue placeholder="Hotel" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">None</SelectItem>
                {hotels.map(h => (
                  <SelectItem key={h._id || h.id} value={h._id || h.id}>{h.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex gap-2">
              {editingId ? (
                <>
                  <Button onClick={updateUserData} className="flex-1">Update</Button>
                  <Button onClick={cancelEdit} variant="outline">Cancel</Button>
                </>
              ) : (
                <Button onClick={addUser} className="w-full">Add</Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Users & Hotel Assignments</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Username</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Hotel</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-slate-600">No users yet</TableCell>
                </TableRow>
              ) : users.map(u => {
                const currentHotelId = typeof u.hotel === 'object' ? u.hotel._id : u.hotel;
                return (
                  <TableRow key={u.id}>
                    <TableCell>{u.username}</TableCell>
                    <TableCell>{u.email || '-'}</TableCell>
                    <TableCell>{typeof u.role === 'object' ? u.role.name : roles.find(r => (r._id || r.id) === u.role)?.name || '-'}</TableCell>
                    <TableCell>
                      <Select value={currentHotelId || ''} onValueChange={(val) => updateMapping(u.id!, val)}>
                        <SelectTrigger className="w-48">
                          <SelectValue placeholder="Select hotel" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="">None</SelectItem>
                          {hotels.map(h => (
                            <SelectItem key={h._id || h.id} value={h._id || h.id}>{h.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleEdit(u)}>Edit</Button>
                        <Button variant="outline" size="sm" onClick={() => handleDelete(u.id!)}>Delete</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
