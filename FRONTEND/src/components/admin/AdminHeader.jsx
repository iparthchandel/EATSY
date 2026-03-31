import { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';
import { Bell, Search, LogOut, Moon, Sun, Menu } from 'lucide-react';

const AdminHeader = ({ toggleMobileSidebar }) => {
  const { currentUser, logout } = useContext(AuthContext);
  const { isDarkMode, toggleTheme } = useContext(ThemeContext);
  
  return (
    <header className="bg-card border-b border-border py-4 px-6 sticky top-0 z-30">
      <div className="flex items-center justify-between">
        <div className="flex md:hidden">
          <button 
            className="text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Toggle menu"
            onClick={toggleMobileSidebar}
          >
            <Menu size={20} />
          </button>
        </div>
        
        <div className="hidden md:flex">
          <h1 className="text-xl font-semibold">
            Admin Dashboard
          </h1>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="relative">
            <button 
              className="p-2 rounded-full hover:bg-muted transition-colors"
              aria-label="Search"
            >
              <Search size={18} />
            </button>
          </div>
          
          <button 
            className="p-2 rounded-full hover:bg-muted transition-colors"
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          
          <div className="relative">
            <button 
              className="p-2 rounded-full hover:bg-muted transition-colors"
              aria-label="Notifications"
            >
              <Bell size={18} />
              <span className="absolute -top-1 -right-1 bg-eatsy-primary text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                3
              </span>
            </button>
          </div>
          
          <div className="border-l border-border pl-4 flex items-center">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-eatsy-primary flex items-center justify-center text-white">
                {currentUser?.name?.charAt(0)}
              </div>
              
              <div className="hidden sm:block">
                <div className="text-sm font-medium">
                  {currentUser?.name}
                </div>
                <div className="text-xs text-muted-foreground">
                  Administrator
                </div>
              </div>
              
              <button 
                onClick={logout}
                className="p-2 rounded-full hover:bg-muted transition-colors text-muted-foreground hover:text-destructive"
                aria-label="Log out"
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
