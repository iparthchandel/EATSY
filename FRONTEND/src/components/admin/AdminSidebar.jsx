import { NavLink, Link } from 'react-router-dom';
import { Home, ShoppingBag, Coffee, Utensils, Settings, X, ExternalLink } from 'lucide-react';

const AdminSidebar = ({ closeMobileSidebar }) => {
  const navItems = [
    { to: '/admin', icon: <Home size={20} />, label: 'Dashboard' },
    { to: '/admin/restaurants', icon: <Coffee size={20} />, label: 'Restaurants' },
    { to: '/admin/dishes', icon: <Utensils size={20} />, label: 'Dishes' },
    // { to: '/admin/orders', icon: <ShoppingBag size={20} />, label: 'Orders' },
    // { to: '/admin/settings', icon: <Settings size={20} />, label: 'Settings' },
  ];

  return (
    <div className="h-full flex flex-col bg-card border-r border-border">
      {/* Sidebar header with close button for mobile */}
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div className="text-xl font-bold">Eatsy Admin</div>
        
        {/* Close button - only visible on mobile */}
        <button 
          className="md:hidden text-muted-foreground hover:text-foreground p-1 rounded-md"
          onClick={closeMobileSidebar}
          aria-label="Close sidebar"
        >
          <X size={20} />
        </button>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 overflow-y-auto p-4">
        <ul className="space-y-2">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.to === '/admin'}
                className={({ isActive }) => `
                  flex items-center px-4 py-2 rounded-md transition-colors
                  ${isActive 
                    ? 'bg-primary text-primary-foreground' 
                    : 'text-foreground hover:bg-muted'}
                `}
                onClick={() => {
                  // Close sidebar on mobile when clicking a link
                  if (window.innerWidth < 768) {
                    closeMobileSidebar();
                  }
                }}
              >
                <span className="mr-3">{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
        
        {/* Divider */}
        <div className="h-px bg-border my-4"></div>
        
        {/* Link to main site */}
        <Link
          to="/"
          className="flex items-center space-x-3 px-3 py-2 rounded-md transition-colors text-foreground hover:bg-muted"
          onClick={closeMobileSidebar}
        >
          <ExternalLink size={20} />
          <span>Eatsy Home</span>
        </Link>
      </nav>

      {/* Sidebar footer */}
      <div className="p-4 border-t border-border">
        <div className="text-xs text-muted-foreground">
          <p>Eatsy Admin v1.0</p>
        </div>
      </div>
    </div>
  );
};

export default AdminSidebar;
