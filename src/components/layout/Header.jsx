import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, Search, MapPin, Menu, LogOut, Package, Settings, Moon, Sun, Loader2, X } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { shippingApi } from '../../api/endpoints/shipping';
import { Sheet, SheetContent, SheetTrigger } from '../ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import useAuth from '../../hooks/useAuth';
import useCart from '../../hooks/useCart';
import CartDrawer from '../cart/CartDrawer';
import useTheme from '../../hooks/useTheme';

export default function Header() {
  const { user, isAuthenticated, logout, isAdmin } = useAuth();
  const { itemCount } = useCart();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  // CEP shipping quote
  const [cepValue, setCepValue] = useState('');
  const [cepResult, setCepResult] = useState(null);
  const [cepLoading, setCepLoading] = useState(false);
  const [cepError, setCepError] = useState(false);
  const cepRef = useRef(null);

  const handleCepQuery = async () => {
    const digits = cepValue.replace(/\D/g, '');
    if (digits.length !== 8) return;
    setCepLoading(true);
    setCepResult(null);
    setCepError(false);
    try {
      const res = await shippingApi.quote(digits, 0);
      setCepResult(res.data);
    } catch {
      setCepError(true);
    } finally {
      setCepLoading(false);
    }
  };

  const handleCepKeyDown = (e) => {
    if (e.key === 'Enter') handleCepQuery();
  };

  const clearCep = () => {
    setCepValue('');
    setCepResult(null);
    setCepError(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-100 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Logo & Mobile Menu */}
        <div className="flex items-center gap-4">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden" aria-label="Menu principal">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left">
              <nav className="flex flex-col gap-4 mt-8">
                <Link to="/" className="text-lg font-medium text-slate-800 dark:text-slate-200">Home</Link>
                <Link to="/produtos" className="text-lg font-medium text-slate-600 dark:text-slate-400">Produtos</Link>
                {isAuthenticated ? (
                  <>
                    <Link to="/minha-conta" className="text-lg font-medium text-slate-600 dark:text-slate-400">Minha Conta</Link>
                    <Link to="/meus-pedidos" className="text-lg font-medium text-slate-600 dark:text-slate-400">Meus Pedidos</Link>
                    {isAdmin && <Link to="/admin" className="text-lg font-medium text-emerald-600">Área Admin</Link>}
                    <button onClick={handleLogout} className="text-left text-lg font-medium text-rose-500 mt-4">Sair</button>
                  </>
                ) : (
                  <Link to="/login" className="text-lg font-medium text-slate-600 dark:text-slate-400 mt-4">Entrar / Cadastrar</Link>
                )}
              </nav>
            </SheetContent>
          </Sheet>
          <Link to="/" className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-200">
            SoftBuy
          </Link>
        </div>

        {/* Desktop Navigation & Search */}
        <div className="hidden md:flex flex-1 items-center justify-center max-w-xl gap-4">
          <Link to="/produtos" className="text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:text-slate-50 transition-colors">
            Produtos
          </Link>
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
            <Input 
              type="search" 
              placeholder="Buscar produtos..." 
              className="pl-9 bg-slate-50/50 border-slate-200 dark:border-slate-700 focus-visible:ring-slate-300"
            />
          </div>
        </div>

        {/* Actions: CEP, Account, Cart */}
        <div className="flex items-center gap-2 md:gap-4">
          {/* CEP Frete Rápido */}
          <div className="hidden lg:block relative">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 text-slate-50">
              {cepLoading
                ? <Loader2 className="h-4 w-4 text-slate-400 animate-spin" />
                : <MapPin className="h-4 w-4 text-slate-400" />
              }
              <Input
                ref={cepRef}
                placeholder="Consultar CEP"
                className="h-7 w-32 border-0 bg-transparent p-0 focus-visible:ring-0 text-sm"
                maxLength={9}
                value={cepValue}
                onChange={(e) => {
                  const raw = e.target.value.replace(/\D/g, '').slice(0, 8);
                  const formatted = raw.length > 5 ? `${raw.slice(0,5)}-${raw.slice(5)}` : raw;
                  setCepValue(formatted);
                  if (!formatted) clearCep();
                }}
                onBlur={handleCepQuery}
                onKeyDown={handleCepKeyDown}
                aria-label="Consultar frete por CEP"
              />
              {cepValue && (
                <button onClick={clearCep} className="text-slate-300 hover:text-slate-500 transition-colors" aria-label="Limpar CEP">
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
            {/* Resultado do frete */}
            {(cepResult || cepError) && (
              <div className="absolute top-full left-0 mt-2 w-64 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 shadow-lg p-4 z-50 animate-in fade-in slide-in-from-top-1 duration-150 text-slate-50">
                {cepError ? (
                  <p className="text-xs text-rose-500">CEP não encontrado. Verifique e tente novamente.</p>
                ) : (
                  <>
                    <div className="flex items-center gap-2 mb-2">
                      <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <p className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate">
                        {cepResult.city}, {cepResult.state}
                      </p>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Prazo estimado: <span className="font-medium text-slate-700 dark:text-slate-300">{cepResult.estimatedDays} dias úteis</span>
                      </p>
                      <span className="text-xs font-bold text-slate-900 dark:text-slate-50">
                        {cepResult.freeShipping || cepResult.cost === 0 ? '🎉 Grátis' : `R$ ${cepResult.cost?.toFixed(2)}`}
                      </span>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="hidden sm:flex items-center gap-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:text-slate-50">
                  <User className="h-5 w-5" />
                  <span className="text-sm font-medium max-w-[100px] truncate">{user?.name?.split(' ')[0]}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Minha Conta</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/minha-conta" className="cursor-pointer flex items-center">
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Perfil</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/meus-pedidos" className="cursor-pointer flex items-center">
                    <Package className="mr-2 h-4 w-4" />
                    <span>Meus Pedidos</span>
                  </Link>
                </DropdownMenuItem>
                {isAdmin && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link to="/admin" className="cursor-pointer flex items-center text-emerald-600">
                        <Settings className="mr-2 h-4 w-4" />
                        <span>Painel Admin</span>
                      </Link>
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-rose-500 focus:text-rose-600">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Sair</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link to="/login">
              <Button variant="ghost" className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:text-slate-50 font-medium">
                Entrar
              </Button>
            </Link>
          )}
          
          <CartDrawer>
            <Button variant="ghost" size="icon" className="relative text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:text-slate-50" aria-label="Carrinho de compras">
              <ShoppingCart className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-slate-800 text-[10px] font-medium text-white">
                  {itemCount}
                </span>
              )}
            </Button>
          </CartDrawer>
          
          <Button variant="ghost" size="icon" onClick={toggleTheme} className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:text-slate-50" aria-label="Alternar tema">
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
        </div>
      </div>
    </header>
  );
}
