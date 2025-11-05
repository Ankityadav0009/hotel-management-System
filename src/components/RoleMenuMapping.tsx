import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Checkbox } from "./ui/checkbox";
import { Separator } from "./ui/separator";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import type { Role } from "./RoleManagement";
import { listMenus, type Menu } from "../services/menuApi";
import { listRoles } from "../services/roleApi";
import { bulkUpdateRoleMenuMap, getMenusByRole } from "../services/roleMenuMapApi";
import { toast } from "sonner@2.0.3";

type Props = {
  roles: Role[];
  roleMenuMap: Record<string, string[]>;
  setRoleMenuMap: (updater: (prev: Record<string, string[]>) => Record<string, string[]>) => void;
};

export function RoleMenuMapping({ roles: initialRoles, roleMenuMap: initialRoleMenuMap, setRoleMenuMap: setInitialRoleMenuMap }: Props) {
  const [roles, setRoles] = useState<Role[]>([]);
  const [menus, setMenus] = useState<Menu[]>([]);
  const [roleMenuMap, setRoleMenuMap] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState<Record<string, boolean>>({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [rolesData, menusData] = await Promise.all([
        listRoles(),
        listMenus()
      ]);
      
      setRoles(rolesData.map((r: any) => ({ id: r._id || r.id, name: r.name, description: r.description })));
      setMenus(menusData.filter((m: any) => m.isActive !== false));
      
      // Load existing mappings
      const mappings: Record<string, string[]> = {};
      for (const role of rolesData) {
        try {
          const roleMenus = await getMenusByRole(role._id || role.id);
          mappings[role._id || role.id] = roleMenus.map((m: any) => m._id || m.id);
        } catch (e) {
          mappings[role._id || role.id] = [];
        }
      }
      setRoleMenuMap(mappings);
    } catch (e) {
      console.error('Failed to load data:', e);
      toast.error('Failed to load data');
    }
  };

  const toggle = async (roleId: string, menuId: string) => {
    const current = roleMenuMap[roleId] ?? [];
    const has = current.includes(menuId);
    const next = has ? current.filter(id => id !== menuId) : [...current, menuId];
    
    setRoleMenuMap(prev => ({ ...prev, [roleId]: next }));
    
    // Save to backend
    setLoading(prev => ({ ...prev, [roleId]: true }));
    try {
      await bulkUpdateRoleMenuMap(roleId, next);
      toast.success('Menu mapping updated');
    } catch (e: any) {
      // Revert on error
      setRoleMenuMap(prev => ({ ...prev, [roleId]: current }));
      toast.error(e.message || 'Failed to update mapping');
    } finally {
      setLoading(prev => ({ ...prev, [roleId]: false }));
    }
  };

  const parentMenus = menus.filter(m => !m.parentMenu);
  const getSubMenus = (parentId: string) => menus.filter(m => 
    typeof m.parentMenu === 'object' ? m.parentMenu._id === parentId : m.parentMenu === parentId
  );

  return (
    <div className="space-y-6">
      <div className="mb-4">
        <h2 className="text-slate-900 text-2xl font-bold">Role Menu Mapping</h2>
        <p className="text-slate-600">Control which menus are visible per role</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {roles.map(role => (
          <Card key={role.id} className="relative">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{role.name}</CardTitle>
                {loading[role.id!] && (
                  <Badge variant="secondary">Saving...</Badge>
                )}
              </div>
              {role.description && (
                <p className="text-sm text-slate-600 mt-1">{role.description}</p>
              )}
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {parentMenus.map(menu => {
                  const subMenus = getSubMenus(menu.id!);
                  const hasSubMenus = subMenus.length > 0;
                  const allSubMenusSelected = hasSubMenus && subMenus.every(sm => 
                    (roleMenuMap[role.id!] ?? []).includes(sm.id!)
                  );
                  const someSubMenusSelected = hasSubMenus && subMenus.some(sm => 
                    (roleMenuMap[role.id!] ?? []).includes(sm.id!)
                  );
                  
                  return (
                    <div key={menu.id} className="space-y-2">
                      <div className="flex items-center gap-3">
                        <Checkbox
                          id={`${role.id}-${menu.id}`}
                          checked={(roleMenuMap[role.id!] ?? []).includes(menu.id!) || allSubMenusSelected}
                          ref={(el) => {
                            if (el) {
                              el.indeterminate = someSubMenusSelected && !allSubMenusSelected;
                            }
                          }}
                          onCheckedChange={() => {
                            if (hasSubMenus) {
                              // Toggle all submenus
                              subMenus.forEach(sm => toggle(role.id!, sm.id!));
                            }
                            toggle(role.id!, menu.id!);
                          }}
                        />
                        <label htmlFor={`${role.id}-${menu.id}`} className="text-sm font-medium cursor-pointer flex-1">
                          {menu.label}
                        </label>
                      </div>
                      {hasSubMenus && (
                        <div className="pl-6 space-y-1">
                          {subMenus.map(subMenu => (
                            <div key={subMenu.id} className="flex items-center gap-3">
                              <Checkbox
                                id={`${role.id}-${subMenu.id}`}
                                checked={(roleMenuMap[role.id!] ?? []).includes(subMenu.id!)}
                                onCheckedChange={() => toggle(role.id!, subMenu.id!)}
                              />
                              <label htmlFor={`${role.id}-${subMenu.id}`} className="text-sm text-slate-600 cursor-pointer flex-1">
                                {subMenu.label}
                              </label>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Separator />
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          <strong>Note:</strong> Menu mappings are saved automatically. Changes take effect after refresh.
        </p>
      </div>
    </div>
  );
}
