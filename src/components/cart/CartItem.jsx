import { Minus, Plus, Trash2, Loader2 } from 'lucide-react';
import useCart from '../../hooks/useCart';
import { cn } from '../../lib/utils';

/**
 * CartItem — item individual dentro do CartDrawer.
 * @param {object} item — CartItemResponse da API
 */
export default function CartItem({ item }) {
  const { addItem, removeItem, loading } = useCart();

  const handleIncrement = () => addItem(item.productId, item.quantity + 1);
  const handleDecrement = () => {
    if (item.quantity > 1) {
      // Como a API faz upsert pelo POST ou PUT baseado no productId, 
      // passamos a nova quantidade absoluta esperada pelo backend.
      addItem(item.productId, item.quantity - 1);
    } else {
      removeItem(item.productId);
    }
  };
  const handleRemove = () => removeItem(item.productId);

  // Timer de expiração da reserva
  const expiresAt = item.expiresAt ? new Date(item.expiresAt) : null;
  const now = new Date();
  const minutesLeft = expiresAt ? Math.max(0, Math.floor((expiresAt - now) / 60000)) : null;

  return (
    <div className="flex gap-3 py-4 border-b border-slate-50 last:border-0">
      {/* Imagem */}
      <div className="h-16 w-16 rounded-lg bg-slate-100 overflow-hidden flex-shrink-0 border border-slate-100 dark:border-slate-800">
        {item.productImageUrl ? (
          <img
            src={item.productImageUrl}
            alt={item.productName}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-slate-300 text-xl">📦</div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-900 dark:text-slate-50 leading-snug truncate pr-2">
          {item.productName}
        </p>

        <p className="text-sm font-semibold text-slate-900 dark:text-slate-50 mt-0.5">
          R$ {item.unitPrice?.toFixed(2)}
        </p>

        {/* Timer de expiração */}
        {minutesLeft !== null && minutesLeft <= 30 && (
          <p className={cn(
            'text-xs mt-1',
            minutesLeft <= 5 ? 'text-rose-500' : 'text-amber-500'
          )}>
            ⏱ Reservado por {minutesLeft} min
          </p>
        )}

        {/* Quantidade */}
        <div className="flex items-center gap-2 mt-2">
          <button
            onClick={handleDecrement}
            disabled={loading}
            className="h-6 w-6 rounded-md border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-slate-50 dark:bg-slate-950 disabled:opacity-40 transition-colors"
            aria-label="Diminuir quantidade"
          >
            {item.quantity === 1 ? (
              <Trash2 className="h-3 w-3 text-rose-400" />
            ) : (
              <Minus className="h-3 w-3 text-slate-500 dark:text-slate-400" />
            )}
          </button>

          <span className="text-sm font-medium text-slate-800 dark:text-slate-200 min-w-[1.5rem] text-center">
            {loading ? <Loader2 className="h-3 w-3 animate-spin mx-auto" /> : item.quantity}
          </span>

          <button
            onClick={handleIncrement}
            disabled={loading}
            className="h-6 w-6 rounded-md border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-slate-50 dark:bg-slate-950 disabled:opacity-40 transition-colors"
            aria-label="Aumentar quantidade"
          >
            <Plus className="h-3 w-3 text-slate-500 dark:text-slate-400" />
          </button>

          <span className="text-xs text-slate-400 ml-1">
            = R$ {item.subtotal?.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Remover */}
      <button
        onClick={handleRemove}
        disabled={loading}
        className="self-start mt-0.5 text-slate-300 hover:text-rose-400 transition-colors disabled:opacity-40"
        aria-label="Remover item"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
