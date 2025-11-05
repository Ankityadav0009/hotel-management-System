import { api } from './api';

export type Menu = {
  _id?: string;
  id?: string;
  name: string;
  label: string;
  icon?: string;
  route?: string;
  order?: number;
  isActive?: boolean;
  parentMenu?: string | { _id: string; name: string; label: string };
  subMenus?: Menu[];
};

export async function listMenus(): Promise<Menu[]> {
  const data = await api.get('/api/menus');
  return data.map((menu: any) => ({
    ...menu,
    id: menu._id,
  }));
}

export async function getMenuTree(): Promise<Menu[]> {
  const data = await api.get('/api/menus/tree');
  console.log('Raw menu tree data from API:', data);
  
  return data.map((menu: any) => {
    // Ensure subMenus is always an array
    let subMenusArray: any[] = [];
    
    if (menu.subMenus) {
      if (Array.isArray(menu.subMenus) && menu.subMenus.length > 0) {
        subMenusArray = menu.subMenus.map((sub: any) => {
          // Handle both object and string ID formats
          const subId = sub._id || sub.id;
          const subRoute = sub.route || sub.name;
          
          return {
            ...sub,
            id: subId,
            _id: subId,
            route: subRoute,
            name: sub.name,
            label: sub.label,
            icon: sub.icon,
            order: sub.order || 0,
            isActive: sub.isActive !== false,
            subMenus: [] // No nested submenus for now
          };
        });
      }
    }
    
    const menuId = menu._id || menu.id;
    const menuRoute = menu.route || menu.name;
    
    const formattedMenu = {
      ...menu,
      id: menuId,
      _id: menuId,
      route: menuRoute,
      name: menu.name,
      label: menu.label,
      icon: menu.icon,
      order: menu.order || 0,
      isActive: menu.isActive !== false,
      subMenus: subMenusArray
    };
    
    if (menu.name === 'mappings') {
      console.log('Mappings menu formatted:', formattedMenu);
      console.log('Submenus array length:', subMenusArray.length);
      console.log('Submenus:', subMenusArray);
    }
    
    return formattedMenu;
  });
}

export async function createMenu(menu: Omit<Menu, '_id' | 'id'>): Promise<Menu> {
  const response = await api.post('/api/menus', {
    ...menu,
    parentMenu: typeof menu.parentMenu === 'object' ? (menu.parentMenu as any)._id : menu.parentMenu,
  });
  return {
    ...response,
    id: response._id,
  };
}

export async function updateMenu(id: string, menu: Partial<Menu>): Promise<Menu> {
  const response = await api.put(`/api/menus/${id}`, {
    ...menu,
    parentMenu: menu.parentMenu && typeof menu.parentMenu === 'object' ? (menu.parentMenu as any)._id : menu.parentMenu,
  });
  return {
    ...response,
    id: response._id,
  };
}

export async function deleteMenu(id: string): Promise<void> {
  await api.delete(`/api/menus/${id}`);
}
