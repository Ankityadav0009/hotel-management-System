import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { listEmployees, createEmployee, updateEmployee, deleteEmployee, type Employee } from "../services/employeeApi";
import { listHotels } from "../services/hotelApi";
import { toast } from "sonner@2.0.3";

export function EmployeeManagement() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [hotels, setHotels] = useState<any[]>([]);
  const [form, setForm] = useState<Omit<Employee, 'id' | '_id'>>({ name: '', role: '', email: '', phone: '', hotel: undefined });
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    loadEmployees();
    loadHotels();
  }, []);

  const loadEmployees = async () => {
    try {
      const data = await listEmployees();
      setEmployees(data);
    } catch (e) {
      console.error('Failed to load employees:', e);
      toast.error('Failed to load employees');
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

  const addEmployee = async () => {
    if (!form.name || !form.role) {
      toast.error('Name and role are required');
      return;
    }
    try {
      const created = await createEmployee(form);
      setEmployees(prev => [created, ...prev]);
      setForm({ name: '', role: '', email: '', phone: '', hotel: undefined });
      toast.success('Employee added successfully');
    } catch (e: any) {
      toast.error(e.message || 'Failed to add employee');
    }
  };

  const updateEmp = async () => {
    if (!editingId || !form.name || !form.role) {
      toast.error('Name and role are required');
      return;
    }
    try {
      const updated = await updateEmployee(editingId, form);
      setEmployees(prev => prev.map(emp => emp.id === editingId ? updated : emp));
      setForm({ name: '', role: '', email: '', phone: '', hotel: undefined });
      setEditingId(null);
      toast.success('Employee updated successfully');
    } catch (e: any) {
      toast.error(e.message || 'Failed to update employee');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this employee?')) return;
    try {
      await deleteEmployee(id);
      setEmployees(prev => prev.filter(emp => emp.id !== id));
      toast.success('Employee deleted successfully');
    } catch (e: any) {
      toast.error(e.message || 'Failed to delete employee');
    }
  };

  const handleEdit = (emp: Employee) => {
    setEditingId(emp.id || '');
    setForm({
      name: emp.name,
      role: emp.role,
      email: emp.email || '',
      phone: emp.phone || '',
      hotel: typeof emp.hotel === 'object' ? emp.hotel._id : emp.hotel || undefined,
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm({ name: '', role: '', email: '', phone: '', hotel: undefined });
  };

  return (
    <div className="space-y-6">
      <div className="mb-4">
        <h2 className="text-slate-900">Employee Management</h2>
        <p className="text-slate-600">Add and view employees</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{editingId ? 'Edit Employee' : 'Add Employee'}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
            <Input placeholder="Full name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            <Input placeholder="Role" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))} />
            <Input placeholder="Email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
            <Input placeholder="Phone" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
            <Select value={typeof form.hotel === 'string' ? form.hotel : form.hotel?._id || ''} onValueChange={(val) => setForm(f => ({ ...f, hotel: val || undefined }))}>
              <SelectTrigger>
                <SelectValue placeholder="Hotel (optional)" />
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
                  <Button onClick={updateEmp} className="flex-1">Update</Button>
                  <Button onClick={cancelEdit} variant="outline">Cancel</Button>
                </>
              ) : (
                <Button onClick={addEmployee} className="w-full">Add</Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Employees</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Hotel</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {employees.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-slate-600">No employees yet</TableCell>
                </TableRow>
              ) : employees.map(emp => (
                <TableRow key={emp.id}>
                  <TableCell>{emp.name}</TableCell>
                  <TableCell>{emp.role}</TableCell>
                  <TableCell>{emp.email || '-'}</TableCell>
                  <TableCell>{emp.phone || '-'}</TableCell>
                  <TableCell>{typeof emp.hotel === 'object' ? emp.hotel.name : (emp.hotel ? hotels.find(h => (h._id || h.id) === emp.hotel)?.name : '-')}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleEdit(emp)}>Edit</Button>
                      <Button variant="outline" size="sm" onClick={() => handleDelete(emp.id!)}>Delete</Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
