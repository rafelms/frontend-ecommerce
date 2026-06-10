import ProductCard from './ProductCard';
import { cn } from '../../lib/utils';

/**
 * ProductGrid — grid responsivo de produtos com estado de skeleton loading.
 * @param {Array}   products   — array de ProductSummaryResponse
 * @param {boolean} loading    — exibe skeletons quando true
 * @param {number}  skeletonCount — quantos skeletons mostrar (default 8)
 * @param {string}  className  — classes adicionais para o container
 */
export default function ProductGrid({ products = [], loading = false, skeletonCount = 8, className }) {
  if (loading) {
    return (
      <div className={cn('grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6', className)}>
        {Array.from({ length: skeletonCount }).map((_, i) => (
          <ProductSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (!products.length) return null;

  return (
    <div className={cn('grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6', className)}>
      {products.map(product => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

function ProductSkeleton() {
  return (
    <div className="bg-white/80 dark:bg-slate-900/80 rounded-xl border border-slate-100 dark:border-slate-800 overflow-hidden animate-pulse text-slate-50">
      <div className="aspect-square bg-slate-100 dark:bg-slate-800" />
      <div className="p-4 space-y-2.5">
        <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-full w-1/2" />
        <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded-full w-4/5" />
        <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded-full w-3/5" />
        <div className="h-8 bg-slate-100 dark:bg-slate-800 rounded-lg mt-3" />
      </div>
    </div>
  );
}
