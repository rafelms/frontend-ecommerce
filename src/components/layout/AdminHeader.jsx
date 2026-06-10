import { Menu, Search, Bell, Moon, Sun } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Sheet, SheetContent, SheetTrigger } from '../ui/sheet';
import { Link, useNavigate } from 'react-router-dom';
// Simulating an admin sidebar mobile version - ideally would refactor navigation to a shared component
import AdminSidebar from './AdminSidebar';
import useAuth from '../../hooks/useAuth';
import useTheme from '../../hooks/useTheme';

export default function AdminHeader() {
  const { theme, toggleTheme } = useTheme();
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="h-16 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-between px-4 lg:px-8 text-slate-50">
      <div className="flex items-center gap-4">
        {/* Mobile Sidebar Toggle */}
        <div className="md:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Menu Admin">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 bg-slate-900 border-r-0 text-slate-50">
               {/* Re-use sidebar for mobile inside the sheet */}
              <div className="text-white p-4">
                <Link to="/admin" className="text-xl font-bold tracking-tight">Admin Panel</Link>
                {/* For real implementation, abstract the AdminSidebar navLinks to avoid duplication */}
                <div className="mt-8 flex flex-col gap-4">
                  <Link to="/admin" className="text-slate-300">Dashboard</Link>
                  <Link to="/admin/produtos" className="text-slate-300">Produtos</Link>
                  <Link to="/admin/pedidos" className="text-slate-300">Pedidos</Link>
                  <Link to="/admin/categorias" className="text-slate-300">Categorias</Link>
                  <Link to="/admin/cupons" className="text-slate-300">Cupons</Link>
                </div>
                <div className="mt-8 pt-8 border-t border-slate-800 flex flex-col gap-4">
                  <Link to="/" className="text-emerald-400 font-medium">Ir para a Loja</Link>
                  <button onClick={handleLogout} className="text-left text-rose-400 font-medium">Sair do Sistema</button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>

        <div className="hidden lg:flex relative w-96">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
          <Input 
            type="search" 
            placeholder="Busca rápida..." 
            className="pl-9 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-700"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={toggleTheme} className="text-slate-500 dark:text-slate-400" aria-label="Alternar tema">
          {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>
        <Button variant="ghost" size="icon" className="text-slate-500 dark:text-slate-400" aria-label="Notificações">
          <Bell className="h-5 w-5" />
        </Button>
        <div className="h-8 w-px bg-slate-200"></div>
        <div className="flex items-center gap-3">
          <div className="hidden md:block text-right">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300 leading-none">Admin User</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">admin@softbuy.com</p>
          </div>
          <Avatar className="h-9 w-9 border border-slate-200 dark:border-slate-700">
            <AvatarImage src="" />
            <AvatarFallback className="bg-slate-100 text-slate-700 dark:text-slate-300">AD</AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}
