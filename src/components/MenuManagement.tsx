import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Checkbox } from "./ui/checkbox";
import { Badge } from "./ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Plus, Pencil, Trash2, ChevronRight, ChevronDown } from "lucide-react";
import { listMenus, createMenu, updateMenu, deleteMenu, type Menu } from "../services/menuApi";
import { toast } from "sonner@2.0.3";

export function MenuManagement() {
  const [menus, setMenus] = useState<Menu[]>([]);
  const [form, setForm] = useState<Omit<Menu, 'id' | '_id'>>({
    name: '',
    label: '',
    icon: '',
    route: '',
    order: 0,
    isActive: true,
    parentMenu: undefined,
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadMenus();
  }, []);

  const loadMenus = async () => {
    try {
      const data = await listMenus();
      // Ensure subMenus is properly formatted
      const formattedData = data.map((menu: any) => ({
        ...menu,
        subMenus: Array.isArray(menu.subMenus) ? menu.subMenus : []
      }));
      setMenus(formattedData);
    } catch (e) {
      console.error('Failed to load menus:', e);
      toast.error('Failed to load menus');
    }
  };

  const addMenu = async () => {
    if (!form.name || !form.label) {
      toast.error('Name and label are required');
      return;
    }
    try {
      const created = await createMenu(form);
      await loadMenus();
      setForm({ name: '', label: '', icon: '', route: '', order: 0, isActive: true, parentMenu: undefined });
      toast.success('Menu added successfully');
    } catch (e: any) {
      toast.error(e.message || 'Failed to add menu');
    }
  };

  const updateMenuData = async () => {
    if (!editingId || !form.name || !form.label) {
      toast.error('Name and label are required');
      return;
    }
    try {
      await updateMenu(editingId, form);
      await loadMenus();
      setForm({ name: '', label: '', icon: '', route: '', order: 0, isActive: true, parentMenu: undefined });
      setEditingId(null);
      toast.success('Menu updated successfully');
    } catch (e: any) {
      toast.error(e.message || 'Failed to update menu');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this menu? This will also delete all submenus.')) return;
    try {
      await deleteMenu(id);
      await loadMenus();
      toast.success('Menu deleted successfully');
    } catch (e: any) {
      toast.error(e.message || 'Failed to delete menu');
    }
  };

  const handleEdit = (menu: Menu) => {
    setEditingId(menu.id || '');
    setForm({
      name: menu.name,
      label: menu.label,
      icon: menu.icon || '',
      route: menu.route || '',
      order: menu.order || 0,
      isActive: menu.isActive ?? true,
      parentMenu: typeof menu.parentMenu === 'object' ? menu.parentMenu._id : menu.parentMenu,
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm({ name: '', label: '', icon: '', route: '', order: 0, isActive: true, parentMenu: undefined });
  };

  const toggleRow = (id: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedRows(newExpanded);
  };

  const parentMenus = menus.filter(m => {
    const parent = m.parentMenu;
    return !parent || (typeof parent === 'object' && !parent._id) || parent === null || parent === '';
  });
  
  const getSubMenus = (parentId: string) => menus.filter(m => {
    const parent = m.parentMenu;
    if (!parent) return false;
    if (typeof parent === 'object') {
      return parent._id === parentId || parent.id === parentId;
    }
    return parent === parentId;
  });

  return (
    <div className="space-y-6">
      <div className="mb-4">
        <h2 className="text-slate-900 text-2xl font-bold">Menu Management</h2>
        <p className="text-slate-600">Create and manage navigation menus and submenus</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{editingId ? 'Edit Menu' : 'Add Menu'}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            <Input placeholder="Menu Name (ID)" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            <Input placeholder="Label (Display)" value={form.label} onChange={e => setForm(f => ({ ...f, label: e.target.value }))} />
            <Input placeholder="Icon (lucide name)" value={form.icon} onChange={e => setForm(f => ({ ...f, icon: e.target.value }))} />
            <Input placeholder="Route (e.g., /dashboard)" value={form.route} onChange={e => setForm(f => ({ ...f, route: e.target.value }))} />
            <Input type="number" placeholder="Order" value={form.order} onChange={e => setForm(f => ({ ...f, order: parseInt(e.target.value) || 0 }))} />
            <Select value={form.parentMenu as string || ''} onValueChange={(val) => setForm(f => ({ ...f, parentMenu: val || undefined }))}>
              <SelectTrigger>
                <SelectValue placeholder="Parent Menu (optional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">None (Top Level)</SelectItem>
                {parentMenus.map(m => (
                  <SelectItem key={m.id} value={m.id!}>{m.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex items-center gap-2">
              <Checkbox checked={form.isActive} onCheckedChange={(checked) => setForm(f => ({ ...f, isActive: checked as boolean }))} />
              <label className="text-sm">Active</label>
            </div>
            <div className="flex gap-2">
              {editingId ? (
                <>
                  <Button onClick={updateMenuData} className="flex-1">Update</Button>
                  <Button onClick={cancelEdit} variant="outline">Cancel</Button>
                </>
              ) : (
                <Button onClick={addMenu} className="w-full">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Menu
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Menus & Submenus</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12"></TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Label</TableHead>
                <TableHead>Icon</TableHead>
                <TableHead>Route</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Parent</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {parentMenus.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center text-slate-600">No menus yet</TableCell>
                </TableRow>
              ) : (
                parentMenus.map(menu => {
                  const subMenus = getSubMenus(menu.id!);
                  const isExpanded = expandedRows.has(menu.id!);
                  return (
                    <>
                      <TableRow key={menu.id} className="font-medium">
                        <TableCell>
                          {subMenus.length > 0 && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => toggleRow(menu.id!)}
                              className="h-6 w-6 p-0"
                            >
                              {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                            </Button>
                          )}
                        </TableCell>
                        <TableCell>{menu.name}</TableCell>
                        <TableCell>{menu.label}</TableCell>
                        <TableCell>{menu.icon || '-'}</TableCell>
                        <TableCell>{menu.route || '-'}</TableCell>
                        <TableCell>{menu.order}</TableCell>
                        <TableCell>
                          <Badge variant={menu.isActive ? "default" : "secondary"}>
                            {menu.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell>-</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" onClick={() => handleEdit(menu)}>Edit</Button>
                            <Button variant="outline" size="sm" onClick={() => handleDelete(menu.id!)}>Delete</Button>
                          </div>
                        </TableCell>
                      </TableRow>
                      {isExpanded && subMenus.map(subMenu => (
                        <TableRow key={subMenu.id} className="bg-slate-50">
                          <TableCell></TableCell>
                          <TableCell className="pl-8">
                            <span className="text-slate-500">└─ {subMenu.name}</span>
                          </TableCell>
                          <TableCell>{subMenu.label}</TableCell>
                          <TableCell>{subMenu.icon || '-'}</TableCell>
                          <TableCell>{subMenu.route || '-'}</TableCell>
                          <TableCell>{subMenu.order}</TableCell>
                          <TableCell>
                            <Badge variant={subMenu.isActive ? "default" : "secondary"}>
                              {subMenu.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell>{menu.label}</TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button variant="outline" size="sm" onClick={() => handleEdit(subMenu)}>Edit</Button>
                              <Button variant="outline" size="sm" onClick={() => handleDelete(subMenu.id!)}>Delete</Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </>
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

