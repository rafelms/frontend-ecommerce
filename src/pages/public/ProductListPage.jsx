import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import { productsApi } from '../../api/endpoints/products';
import { categoriesApi } from '../../api/endpoints/categories';
import ProductGrid from '../../components/product/ProductGrid';
import ProductFilters from '../../components/product/ProductFilters';
import Pagination from '../../components/shared/Pagination';
import EmptyState from '../../components/shared/EmptyState';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import useDebounce from '../../hooks/useDebounce';
import { cn } from '../../lib/utils';

const SORT_OPTIONS = [
  { label: 'Mais recentes', value: 'newest' },
  { label: 'Menor preço', value: 'price_asc' },
  { label: 'Maior preço', value: 'price_desc' },
];

export default function ProductListPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [filterOpen, setFilterOpen] = useState(false);

  // Parâmetros sincronizados com a URL
  const search = searchParams.get('search') || '';
  const categoryId = searchParams.get('categoryId') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const onSale = searchParams.get('onSale') === 'true';
  const sortBy = searchParams.get('sortBy') || 'newest';
  const page = Number(searchParams.get('page') || 0);

  const [searchInput, setSearchInput] = useState(search);
  const debouncedSearch = useDebounce(searchInput, 400);

  // Sincroniza busca debounced na URL
  useEffect(() => {
    const newParams = new URLSearchParams(searchParams);
    if (debouncedSearch) {
      newParams.set('search', debouncedSearch);
    } else {
      newParams.delete('search');
    }
    newParams.set('page', '0');
    setSearchParams(newParams, { replace: true });
  }, [debouncedSearch]);

  useEffect(() => {
    categoriesApi.getAll()
      .then(res => setCategories(res.data))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = { page, size: 12, sortBy };
        if (search) params.search = search;
        if (categoryId) params.categoryId = categoryId;
        if (minPrice) params.minPrice = minPrice;
        if (maxPrice) params.maxPrice = maxPrice;
        if (onSale) params.onSale = true;

        const res = await productsApi.getAll(params);
        setProducts(res.data.content || []);
        setTotalPages(res.data.totalPages || 0);
        setTotalElements(res.data.totalElements || 0);
      } catch {
        // Mock fallback
        setProducts(mockProducts);
        setTotalPages(1);
        setTotalElements(mockProducts.length);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [search, categoryId, minPrice, maxPrice, onSale, sortBy, page]);

  const setParam = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    newParams.set('page', '0');
    setSearchParams(newParams);
  };

  const clearFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const hasFilters = search || categoryId || minPrice || maxPrice || onSale;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50 mb-2">Produtos</h1>
        <p className="text-slate-500 dark:text-slate-400">{totalElements > 0 ? `${totalElements} produtos encontrados` : 'Explore nossa coleção'}</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <span className="absolute left-3 top-2.5 text-slate-400 pointer-events-none">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          </span>
          <Input
            placeholder="Buscar produtos..."
            className="pl-10"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>
        <div className="flex gap-3">
          <select
            className="text-sm border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-300 text-slate-50"
            value={sortBy}
            onChange={(e) => setParam('sortBy', e.target.value)}
          >
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <Button
            variant="outline"
            className="sm:hidden"
            onClick={() => setFilterOpen(!filterOpen)}
          >
            <SlidersHorizontal className="h-4 w-4 mr-2" /> Filtros
          </Button>
        </div>
      </div>

      {/* Chips de filtros ativos */}
      {hasFilters && (
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <span className="text-xs text-slate-400 font-medium mr-1">Filtros ativos:</span>
          {search && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium">
              Busca: &quot;{search}&quot;
              <button onClick={() => { setSearchInput(''); setParam('search', ''); }} aria-label="Remover filtro de busca" className="hover:text-rose-500 transition-colors"><X className="h-3 w-3" /></button>
            </span>
          )}
          {categoryId && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium">
              Categoria
              <button onClick={() => setParam('categoryId', '')} aria-label="Remover filtro de categoria" className="hover:text-rose-500 transition-colors"><X className="h-3 w-3" /></button>
            </span>
          )}
          {minPrice && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium">
              Mín R$ {minPrice}
              <button onClick={() => setParam('minPrice', '')} aria-label="Remover preço mínimo" className="hover:text-rose-500 transition-colors"><X className="h-3 w-3" /></button>
            </span>
          )}
          {maxPrice && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium">
              Máx R$ {maxPrice}
              <button onClick={() => setParam('maxPrice', '')} aria-label="Remover preço máximo" className="hover:text-rose-500 transition-colors"><X className="h-3 w-3" /></button>
            </span>
          )}
          {onSale && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs font-medium">
              Em promoção
              <button onClick={() => setParam('onSale', '')} aria-label="Remover filtro de promoção" className="hover:text-rose-500 transition-colors"><X className="h-3 w-3" /></button>
            </span>
          )}
          <button
            onClick={clearFilters}
            className="text-xs text-slate-400 hover:text-rose-500 underline underline-offset-2 transition-colors ml-1"
          >
            Limpar tudo
          </button>
        </div>
      )}

      <div className="flex gap-8">
        {/* Sidebar de Filtros */}
        <aside className={cn(
          'w-64 flex-shrink-0',
          filterOpen ? 'block' : 'hidden sm:block'
        )}>
          <ProductFilters
            categories={categories}
            categoryId={categoryId}
            minPrice={minPrice}
            maxPrice={maxPrice}
            onSale={onSale}
            hasFilters={!!hasFilters}
            onCategoryChange={(id) => setParam('categoryId', id)}
            onMinPriceChange={(v) => setParam('minPrice', v)}
            onMaxPriceChange={(v) => setParam('maxPrice', v)}
            onSaleChange={(checked) => setParam('onSale', checked ? 'true' : '')}
            onClearFilters={clearFilters}
          />
        </aside>

        {/* Grid de Produtos */}
        <div className="flex-1">
          {products.length === 0 && !loading ? (
            <EmptyState
              icon="products"
              title="Nenhum produto encontrado"
              description="Tente outros termos ou remova os filtros aplicados."
              actionLabel="Limpar filtros"
              onAction={clearFilters}
            />
          ) : (
            <>
              <ProductGrid products={products} loading={loading} skeletonCount={12} />
              <Pagination
                page={page}
                totalPages={totalPages}
                onPageChange={(p) => setParam('page', p.toString())}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const mockProducts = [
  { id: 1, name: "Tênis Runner Pro", slug: "tenis-runner-pro", price: 299.90, promotionalPrice: 249.90, categoryName: "Calçados" },
  { id: 2, name: "Jaqueta Corta Vento", slug: "jaqueta-corta-vento", price: 199.90, promotionalPrice: 159.90, categoryName: "Vestuário" },
  { id: 3, name: "Mochila Executiva", slug: "mochila-executiva", price: 349.90, promotionalPrice: null, categoryName: "Acessórios" },
  { id: 4, name: "Smartwatch Elite", slug: "smartwatch-elite", price: 899.90, promotionalPrice: 749.90, categoryName: "Eletrônicos" },
  { id: 5, name: "Camiseta Básica", slug: "camiseta-basica", price: 89.90, promotionalPrice: null, categoryName: "Vestuário" },
  { id: 6, name: "Calça Moletom", slug: "calca-moletom", price: 149.90, promotionalPrice: null, categoryName: "Vestuário" },
  { id: 7, name: "Tênis Casual", slug: "tenis-casual", price: 229.90, promotionalPrice: null, categoryName: "Calçados" },
  { id: 8, name: "Fone Bluetooth", slug: "fone-bluetooth", price: 199.90, promotionalPrice: null, categoryName: "Eletrônicos" },
];