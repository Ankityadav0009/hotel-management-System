import { useState, useEffect } from 'react';
import { LayoutDashboard, Calendar, DoorOpen, Building2, Menu, X, LogOut, ChevronLeft, ChevronRight, Users, Building, Shield, Link2, UserCog, Settings, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from './ui/button';
import { Logo } from './Logo';
import { getMenuTree, type Menu } from '../services/menuApi';
import * as Icons from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  currentView: string;
  onViewChange: (view: string) => void;
  username: string;
  onLogout: () => void;
}

export function Layout({ children, currentView, onViewChange, username, onLogout }: LayoutProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [menus, setMenus] = useState<Menu[]>([]);
  const [expandedMenus, setExpandedMenus] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadMenus();
    const savedState = localStorage.getItem('av_sidebar_collapsed');
    if (savedState !== null) {
      setIsSidebarCollapsed(JSON.parse(savedState));
    }
  }, []);

  const loadMenus = async () => {
    try {
      const data = await getMenuTree();
      console.log('Loaded menus from API:', data);
      // Ensure subMenus are properly formatted
      const formattedMenus = data.map((menu: any) => {
        const menuId = menu._id || menu.id;
        let subMenusArray: any[] = [];
        
        if (menu.subMenus) {
          if (Array.isArray(menu.subMenus) && menu.subMenus.length > 0) {
            subMenusArray = menu.subMenus.map((sub: any) => ({
              ...sub,
              id: sub._id || sub.id,
              route: sub.route || sub.name,
              subMenus: []
            }));
          }
        }
        
        return {
          ...menu,
          id: menuId,
          route: menu.route || menu.name,
          subMenus: subMenusArray
        };
      });
      
      console.log('Formatted menus with submenus:', formattedMenus);
      // Debug: Check mappings menu
      const mappingsMenu = formattedMenus.find((m: any) => m.name === 'mappings');
      if (mappingsMenu) {
        console.log('Mappings menu found:', mappingsMenu);
        console.log('Submenus:', mappingsMenu.subMenus);
        console.log('Submenus count:', mappingsMenu.subMenus?.length || 0);
      }
      setMenus(formattedMenus);
    } catch (e) {
      console.error('Failed to load menus:', e);
      // Fallback to default menus
      setMenus([
        { id: 'dashboard', name: 'dashboard', label: 'Dashboard', icon: 'LayoutDashboard', route: 'dashboard', order: 0, subMenus: [] } as Menu,
        { id: 'bookings', name: 'bookings', label: 'Bookings', icon: 'Calendar', route: 'bookings', order: 1, subMenus: [] } as Menu,
        { id: 'rooms', name: 'rooms', label: 'Rooms', icon: 'DoorOpen', route: 'rooms', order: 2, subMenus: [] } as Menu,
        { id: 'room-types', name: 'room-types', label: 'Room Types', icon: 'Building2', route: 'room-types', order: 3, subMenus: [] } as Menu,
        { id: 'roles', name: 'roles', label: 'Roles', icon: 'UserCog', route: 'roles', order: 4, subMenus: [] } as Menu,
        { id: 'employees', name: 'employees', label: 'Employees', icon: 'Users', route: 'employees', order: 5, subMenus: [] } as Menu,
        { id: 'hotels', name: 'hotels', label: 'Hotels', icon: 'Building', route: 'hotels', order: 6, subMenus: [] } as Menu,
      ]);
    }
  };

  const toggleSidebar = () => {
    const newState = !isSidebarCollapsed;
    setIsSidebarCollapsed(newState);
    localStorage.setItem('av_sidebar_collapsed', JSON.stringify(newState));
  };

  const toggleMenu = (menuId: string) => {
    const newExpanded = new Set(expandedMenus);
    if (newExpanded.has(menuId)) {
      newExpanded.delete(menuId);
    } else {
      newExpanded.add(menuId);
    }
    setExpandedMenus(newExpanded);
  };

  const getIcon = (iconName?: string) => {
    if (!iconName) return Menu;
    const IconComponent = (Icons as any)[iconName];
    return IconComponent || Menu;
  };

  const renderMenuItem = (menu: Menu, level: number = 0) => {
    const Icon = getIcon(menu.icon);
    const route = menu.route || menu.name;
    const isActive = currentView === route;
    
    // Check for submenus - ensure it's an array and has items
    const subMenusArray = Array.isArray(menu.subMenus) ? menu.subMenus : [];
    const hasSubMenus = subMenusArray.length > 0;
    const isExpanded = expandedMenus.has(menu.id!);
    const paddingLeft = level * 20;

    if (hasSubMenus) {
      return (
        <div key={menu.id}>
          <button
            onClick={() => toggleMenu(menu.id!)}
            className={`w-full flex items-center ${isSidebarCollapsed ? 'justify-center' : 'gap-3'} px-4 py-3 rounded-lg transition-all text-gray-700 hover:bg-gray-100`}
            style={{ paddingLeft: isSidebarCollapsed ? undefined : `${paddingLeft + 16}px` }}
            title={isSidebarCollapsed ? menu.label : undefined}
          >
            <Icon className="w-5 h-5 flex-shrink-0" />
            {!isSidebarCollapsed && (
              <>
                <span className="flex-1 text-left">{menu.label}</span>
                {isExpanded ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </>
            )}
          </button>
          {!isSidebarCollapsed && isExpanded && hasSubMenus && (
            <div className="ml-4 space-y-1 mt-1 border-l-2 border-gray-200 pl-2">
              {subMenusArray
                .sort((a, b) => (a.order || 0) - (b.order || 0))
                .map((subMenu: any) => {
                  const subMenuId = subMenu._id || subMenu.id;
                  const subMenuRoute = subMenu.route || subMenu.name;
                  return renderMenuItem({
                    ...subMenu,
                    id: subMenuId,
                    route: subMenuRoute,
                    subMenus: []
                  }, level + 1);
                })}
            </div>
          )}
        </div>
      );
    }

    return (
      <button
        key={menu.id}
        onClick={() => {
          const route = menu.route || menu.name;
          if (route) {
            onViewChange(route);
          }
        }}
        className={`w-full flex items-center ${isSidebarCollapsed ? 'justify-center' : 'gap-3'} px-4 py-3 rounded-lg transition-all ${
          isActive
            ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
            : 'text-gray-700 hover:bg-gray-100'
        }`}
        style={{ paddingLeft: isSidebarCollapsed ? undefined : `${paddingLeft + 16}px` }}
        title={isSidebarCollapsed ? menu.label : undefined}
      >
        <Icon className="w-5 h-5 flex-shrink-0" />
        {!isSidebarCollapsed && <span>{menu.label}</span>}
      </button>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header - Oyo Style */}
      <header className="sticky top-0 z-50 w-full border-b bg-white shadow-sm">
        <div className="flex h-16 items-center px-4 lg:px-6">
          <Button
            variant="ghost"
            size="sm"
            className="lg:hidden mr-2"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>

          <div className="flex items-center gap-3">
            <Logo className="w-10 h-10" />
            <div className="hidden sm:block">
              <h1 className="text-lg font-bold text-gray-900">Hotel Management</h1>
              <p className="text-xs text-gray-500">Admin Panel</p>
            </div>
          </div>

          <div className="flex-1" />

          <div className="flex items-center gap-4">
            <div className="hidden md:block text-right">
              <p className="text-sm font-medium text-gray-900 capitalize">{username}</p>
              <p className="text-xs text-gray-500">Administrator</p>
            </div>
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-full flex items-center justify-center text-white shadow-md">
              <span className="text-sm font-semibold uppercase">{username.charAt(0)}</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onLogout}
              className="text-gray-600 hover:text-red-600"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Sidebar - Oyo Style */}
        <aside className={`hidden lg:flex flex-col border-r bg-white shadow-sm transition-all duration-300 ${
          isSidebarCollapsed ? 'w-20' : 'w-64'
        }`}>
          <div className="flex items-center justify-end p-2 border-b">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleSidebar}
              className="text-gray-600 hover:bg-gray-100"
              title={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {isSidebarCollapsed ? (
                <ChevronRight className="w-5 h-5" />
              ) : (
                <ChevronLeft className="w-5 h-5" />
              )}
            </Button>
          </div>

          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {menus.length > 0 ? (
              menus
                .sort((a, b) => (a.order || 0) - (b.order || 0))
                .map((menu) => renderMenuItem(menu))
            ) : (
              <div className="text-sm text-gray-500 p-4">Loading menus...</div>
            )}
          </nav>

          {!isSidebarCollapsed && (
            <div className="p-4 border-t bg-gray-50">
              <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                <p className="text-xs font-medium text-blue-900">Need help?</p>
                <p className="text-xs text-blue-700 mt-1">
                  Contact support for assistance
                </p>
              </div>
            </div>
          )}
        </aside>

        {/* Mobile Sidebar */}
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div 
              className="absolute inset-0 bg-black/50"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <aside className="absolute left-0 top-16 bottom-0 w-64 bg-white shadow-lg">
              <nav className="p-4 space-y-1 overflow-y-auto">
                {menus.length > 0 ? (
                  menus
                    .sort((a, b) => (a.order || 0) - (b.order || 0))
                    .map((menu) => renderMenuItem(menu))
                ) : (
                  <div className="text-sm text-gray-500 p-4">Loading menus...</div>
                )}
              </nav>
            </aside>
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-gray-50">
          <div className="container mx-auto px-4 lg:px-8 py-6">
            {children}
          </div>
        </main>
      </div>

      {/* Footer */}
      <footer className="border-t bg-white mt-auto">
        <div className="container mx-auto px-4 lg:px-8 py-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2 text-gray-600 text-sm">
              <Logo className="w-4 h-4" />
              <span>© 2025 Hotel Management System. All rights reserved.</span>
            </div>
            <div className="flex gap-6 text-sm text-gray-600">
              <a href="#" className="hover:text-blue-600 transition-colors">Privacy</a>
              <a href="#" className="hover:text-blue-600 transition-colors">Terms</a>
              <a href="#" className="hover:text-blue-600 transition-colors">Support</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
