import { X } from 'lucide-react';
import { Input } from '../ui/input';
import { cn } from '../../lib/utils';

/**
 * ProductFilters — sidebar de filtros reutilizável.
 * Recebe os valores atuais e callbacks para alterá-los.
 * 
 * @param {Array}    categories   — CategoryResponse[]
 * @param {string}   categoryId   — categoria selecionada (id como string)
 * @param {string}   minPrice     — preço mínimo
 * @param {string}   maxPrice     — preço máximo
 * @param {boolean}  onSale       — somente promoções
 * @param {boolean}  hasFilters   — se algum filtro está ativo (para mostrar "Limpar")
 * @param {function} onCategoryChange (id: string) => void
 * @param {function} onMinPriceChange (value: string) => void
 * @param {function} onMaxPriceChange (value: string) => void
 * @param {function} onSaleChange     (checked: boolean) => void
 * @param {function} onClearFilters   () => void
 */
export default function ProductFilters({
  categories = [],
  categoryId = '',
  minPrice = '',
  maxPrice = '',
  onSale = false,
  hasFilters = false,
  onCategoryChange,
  onMinPriceChange,
  onMaxPriceChange,
  onSaleChange,
  onClearFilters,
}) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-6 space-y-6 sticky top-24 text-slate-50">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h3 className="font-semibold text-slate-900 dark:text-slate-50">Filtros</h3>
        {hasFilters && (
          <button
            onClick={onClearFilters}
            className="text-xs text-rose-500 hover:text-rose-600 flex items-center gap-1 transition-colors"
          >
            <X className="h-3 w-3" /> Limpar
          </button>
        )}
      </div>

      {/* Categorias */}
      <div>
        <h4 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">Categoria</h4>
        <div className="space-y-1">
          <CategoryButton
            label="Todas as categorias"
            active={!categoryId}
            onClick={() => onCategoryChange('')}
          />
          {categories.map(cat => (
            <div key={cat.id}>
              <CategoryButton
                label={cat.name}
                active={categoryId === cat.id.toString()}
                onClick={() => onCategoryChange(cat.id.toString())}
              />
              {/* Subcategorias */}
              {cat.children?.length > 0 && (
                <div className="ml-3 mt-1 space-y-1">
                  {cat.children.map(sub => (
                    <CategoryButton
                      key={sub.id}
                      label={sub.name}
                      active={categoryId === sub.id.toString()}
                      onClick={() => onCategoryChange(sub.id.toString())}
                      indent
                    />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Faixa de Preço */}
      <div>
        <h4 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">Faixa de Preço</h4>
        <div className="flex gap-2 items-center">
          <Input
            type="number"
            placeholder="Mín"
            className="text-sm"
            value={minPrice}
            min={0}
            onChange={(e) => onMinPriceChange(e.target.value)}
          />
          <span className="text-slate-300 text-sm flex-shrink-0">—</span>
          <Input
            type="number"
            placeholder="Máx"
            className="text-sm"
            value={maxPrice}
            min={0}
            onChange={(e) => onMaxPriceChange(e.target.value)}
          />
        </div>
        {minPrice && maxPrice && Number(minPrice) > Number(maxPrice) && (
          <p className="text-xs text-rose-500 mt-1">Valor mínimo maior que máximo</p>
        )}
      </div>

      {/* Apenas Promoções */}
      <div>
        <label className="flex items-center gap-3 cursor-pointer group">
          <div className={cn(
            'h-4 w-4 rounded border-2 flex items-center justify-center transition-colors flex-shrink-0',
            onSale ? 'bg-slate-900 border-slate-900' : 'border-slate-300 group-hover:border-slate-500'
          )}>
            {onSale && (
              <svg className="h-2.5 w-2.5 text-white" fill="none" viewBox="0 0 12 12" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M2 6l3 3 5-5" />
              </svg>
            )}
          </div>
          <input
            type="checkbox"
            className="sr-only"
            checked={onSale}
            onChange={(e) => onSaleChange(e.target.checked)}
          />
          <span className="text-sm text-slate-700 dark:text-slate-300 font-medium">Somente promoções</span>
        </label>
      </div>
    </div>
  );
}

function CategoryButton({ label, active, onClick, indent = false }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full text-left text-sm px-3 py-2 rounded-lg transition-colors',
        indent ? 'text-xs' : '',
        active
          ? 'bg-slate-100 text-slate-900 dark:text-slate-50 font-medium'
          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:bg-slate-950 hover:text-slate-900 dark:text-slate-50'
      )}
    >
      {indent && <span className="text-slate-300 mr-1">└</span>}
      {label}
    </button>
  );
}
