import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { listRoles, createRole, updateRole, deleteRole, type Role } from "../services/roleApi";
import { toast } from "sonner@2.0.3";

export function RoleManagement({ roles: initialRoles, setRoles: setInitialRoles }: { roles: Role[], setRoles: (updater: (prev: Role[]) => Role[]) => void }) {
  const [roles, setRoles] = useState<Role[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    loadRoles();
  }, []);

  const loadRoles = async () => {
    try {
      const data = await listRoles();
      setRoles(data);
    } catch (e) {
      console.error('Failed to load roles:', e);
      toast.error('Failed to load roles');
    }
  };

  const addRole = async () => {
    if (!name.trim()) {
      toast.error('Role name is required');
      return;
    }
    try {
      const created = await createRole({ name: name.trim(), description: description.trim() || undefined });
      setRoles(prev => [created, ...prev]);
      setName("");
      setDescription("");
      toast.success('Role added successfully');
    } catch (e: any) {
      toast.error(e.message || 'Failed to add role');
    }
  };

  const updateRoleData = async () => {
    if (!editingId || !name.trim()) {
      toast.error('Role name is required');
      return;
    }
    try {
      const updated = await updateRole(editingId, { name: name.trim(), description: description.trim() || undefined });
      setRoles(prev => prev.map(r => r.id === editingId ? updated : r));
      setName("");
      setDescription("");
      setEditingId(null);
      toast.success('Role updated successfully');
    } catch (e: any) {
      toast.error(e.message || 'Failed to update role');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this role?')) return;
    try {
      await deleteRole(id);
      setRoles(prev => prev.filter(r => r.id !== id));
      toast.success('Role deleted successfully');
    } catch (e: any) {
      toast.error(e.message || 'Failed to delete role');
    }
  };

  const handleEdit = (role: Role) => {
    setEditingId(role.id || '');
    setName(role.name);
    setDescription(role.description || '');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setName("");
    setDescription("");
  };

  return (
    <div className="space-y-6">
      <div className="mb-4">
        <h2 className="text-slate-900">Roles</h2>
        <p className="text-slate-600">Add and view roles</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{editingId ? 'Edit Role' : 'Add Role'}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <Input placeholder="Role name" value={name} onChange={e => setName(e.target.value)} />
            <Input placeholder="Description (optional)" value={description} onChange={e => setDescription(e.target.value)} />
            <div className="flex gap-2">
              {editingId ? (
                <>
                  <Button onClick={updateRoleData} className="flex-1">Update</Button>
                  <Button onClick={cancelEdit} variant="outline">Cancel</Button>
                </>
              ) : (
                <Button onClick={addRole} className="w-full">Add</Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All Roles</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {roles.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center text-slate-600">No roles yet</TableCell>
                </TableRow>
              ) : roles.map(r => (
                <TableRow key={r.id}>
                  <TableCell>{r.name}</TableCell>
                  <TableCell>{r.description ?? '-'}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleEdit(r)}>Edit</Button>
                      <Button variant="outline" size="sm" onClick={() => handleDelete(r.id!)}>Delete</Button>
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
