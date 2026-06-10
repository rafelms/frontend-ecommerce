import { Link } from 'react-router-dom';
import { ShoppingCart, ArrowRight } from 'lucide-react';
import useCart from '../../hooks/useCart';
import CartItem from './CartItem';
import { Button } from '../ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter
} from '../ui/sheet';

export default function CartDrawer({ children }) {
  const { items, itemCount, subtotal } = useCart();

  return (
    <Sheet>
      <SheetTrigger asChild>
        {children}
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md flex flex-col p-0">
        <SheetHeader className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50">
          <SheetTitle className="flex items-center gap-2 text-slate-900 dark:text-slate-50">
            <ShoppingCart className="h-5 w-5" />
            Meu Carrinho
            <span className="bg-slate-200 text-slate-700 dark:text-slate-300 text-xs py-0.5 px-2 rounded-full ml-2">
              {itemCount} itens
            </span>
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-500 dark:text-slate-400 space-y-4">
              <ShoppingCart className="h-16 w-16 text-slate-200" />
              <p>Seu carrinho está vazio.</p>
              <Button variant="outline" asChild className="mt-4">
                <Link to="/produtos">Continuar Comprando</Link>
              </Button>
            </div>
          ) : (
            items.map((item) => (
              <CartItem key={item.productId} item={item} />
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex flex-col gap-4">
            <div className="flex justify-between text-slate-900 dark:text-slate-50">
              <span className="font-medium text-slate-500 dark:text-slate-400">Subtotal</span>
              <span className="font-bold text-xl">R$ {subtotal.toFixed(2)}</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 text-center">Frete e impostos calculados no checkout.</p>
            <Button size="lg" className="w-full bg-slate-900 hover:bg-slate-800 text-slate-50" asChild>
              <Link to="/checkout">
                Finalizar Compra <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
