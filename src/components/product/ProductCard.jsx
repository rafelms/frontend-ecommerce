import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { Button } from '../ui/button';
import useCart from '../../hooks/useCart';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  
  const hasDiscount = product.promotionalPrice && product.promotionalPrice < product.price;
  const currentPrice = hasDiscount ? product.promotionalPrice : product.price;

  const handleAddToCart = (e) => {
    e.preventDefault(); // Prevent link navigation if button is clicked
    addItem(product.id, 1);
  };

  return (
    <Link to={`/produtos/${product.slug}`} className="group relative flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 overflow-hidden hover:shadow-md transition-shadow text-slate-50">
      {hasDiscount && (
        <span className="absolute top-3 left-3 bg-rose-500 text-white text-xs font-bold px-2 py-1 rounded-md z-10">
          OFERTA
        </span>
      )}
      
      <div className="aspect-square bg-slate-50 dark:bg-slate-950 relative overflow-hidden flex items-center justify-center p-4">
        {product.primaryImageUrl ? (
          <img 
            src={product.primaryImageUrl} 
            alt={product.name} 
            className="object-contain w-full h-full mix-blend-multiply dark:mix-blend-normal group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full bg-slate-100 rounded flex items-center justify-center text-slate-300">
            Sem Imagem
          </div>
        )}
      </div>

      <div className="p-4 flex flex-col flex-1">
        <span className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-1">
          {product.categoryName}
        </span>
        <h3 className="text-sm font-medium text-slate-800 dark:text-slate-200 line-clamp-2 flex-1 mb-3 group-hover:text-slate-600 dark:text-slate-400 transition-colors">
          {product.name}
        </h3>
        
        <div className="flex items-end justify-between gap-2 mt-auto">
          <div>
            {hasDiscount && (
              <span className="text-xs text-slate-400 line-through block mb-0.5">
                R$ {product.price.toFixed(2)}
              </span>
            )}
            <span className="text-lg font-bold text-slate-900 dark:text-slate-50 leading-none">
              R$ {currentPrice.toFixed(2)}
            </span>
          </div>
          
          <Button 
            size="icon" 
            className="rounded-full h-9 w-9 bg-slate-800 hover:bg-slate-700 shadow-sm"
            onClick={handleAddToCart}
          >
            <ShoppingCart className="h-4 w-4" />
            <span className="sr-only">Adicionar</span>
          </Button>
        </div>
      </div>
    </Link>
  );
}
