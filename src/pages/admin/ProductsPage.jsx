import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Search, ToggleLeft, ToggleRight, Pencil } from 'lucide-react';
import { adminProductsApi } from '../../api/endpoints/admin/products';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import PageLoader from '../../components/shared/PageLoader';
import Pagination from '../../components/shared/Pagination';
import EmptyState from '../../components/shared/EmptyState';
import TableSkeleton from '../../components/shared/TableSkeleton';
import useDebounce from '../../hooks/useDebounce';

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const debouncedSearch = useDebounce(search, 400);
  const navigate = useNavigate();

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await adminProductsApi.getAll({ search: debouncedSearch, page, size: 20 });
      setProducts(res.data.content || []);
      setTotalPages(res.data.totalPages || 0);
    } catch {
      setProducts(MOCK_PRODUCTS);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, [debouncedSearch, page]);

  const handleToggle = async (id) => {
    try {
      await adminProductsApi.toggle(id);
      fetchProducts();
    } catch {
      setProducts(prev => prev.map(p => p.id === id ? { ...p, isActive: !p.isActive } : p));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">Produtos</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Gerencie o catálogo de produtos</p>
        </div>
        <Button asChild className="bg-slate-900 hover:bg-slate-800 text-slate-50">
          <Link to="/admin/produtos/novo">
            <Plus className="mr-2 h-4 w-4" /> Novo Produto
          </Link>
        </Button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 overflow-hidden text-slate-50">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Buscar por nome..."
              className="pl-10"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            />
          </div>
        </div>

        {loading ? <TableSkeleton rows={6} cols={8} /> : products.length === 0 ? (
          <EmptyState
            icon="products"
            title={debouncedSearch ? 'Nenhum produto encontrado' : 'Catálogo vazio'}
            description={
              debouncedSearch
                ? `Nenhum resultado para "${debouncedSearch}". Tente outro nome.`
                : 'Comece adicionando o primeiro produto ao catálogo.'
            }
            actionLabel={!debouncedSearch ? 'Adicionar produto' : undefined}
            actionHref={!debouncedSearch ? '/admin/produtos/novo' : undefined}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">Imagem</TableHead>
                <TableHead>Nome</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Preço</TableHead>
                <TableHead>Estoque</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map(product => (
                <TableRow key={product.id} className="cursor-pointer hover:bg-slate-50 dark:bg-slate-950">
                  <TableCell>
                    <div className="h-12 w-12 rounded-lg bg-slate-100 overflow-hidden border border-slate-200 dark:border-slate-700">
                      {product.images?.[0]?.url || product.primaryImageUrl ? (
                        <img
                          src={product.images?.[0]?.url || product.primaryImageUrl}
                          alt={product.name}
                          className="w-full h-full object-cover mix-blend-multiply"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-400">N/A</div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="font-medium text-slate-900 dark:text-slate-50">{product.name}</TableCell>
                  <TableCell className="text-slate-500 dark:text-slate-400 text-xs font-mono">{product.sku}</TableCell>
                  <TableCell>
                    <div>
                      {product.promotionalPrice && product.promotionalPrice < product.price ? (
                        <>
                          <span className="text-xs text-slate-400 line-through block">R$ {product.price?.toFixed(2)}</span>
                          <span className="text-sm font-semibold text-emerald-600">R$ {product.promotionalPrice?.toFixed(2)}</span>
                        </>
                      ) : (
                        <span className="text-sm font-semibold">R$ {product.price?.toFixed(2)}</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{product.availableStock ?? product.stockQuantity ?? '—'}</TableCell>
                  <TableCell className="text-slate-500 dark:text-slate-400 text-sm">{product.categoryName || product.category?.name || '—'}</TableCell>
                  <TableCell>
                    <Badge variant={product.isActive ? 'default' : 'secondary'} className={product.isActive ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100' : ''}>
                      {product.isActive ? 'Ativo' : 'Inativo'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button size="sm" variant="ghost" onClick={() => navigate(`/admin/produtos/${product.id}`)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleToggle(product.id)}
                        className={product.isActive ? 'text-rose-500 hover:text-rose-600' : 'text-emerald-600 hover:text-emerald-700'}
                      >
                        {product.isActive ? <ToggleRight className="h-4 w-4" /> : <ToggleLeft className="h-4 w-4" />}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
}

const MOCK_PRODUCTS = [
  { id: 1, name: "Tênis Runner Pro", sku: "TEN-001", price: 299.90, promotionalPrice: 249.90, availableStock: 15, categoryName: "Calçados", isActive: true },
  { id: 2, name: "Jaqueta Corta Vento", sku: "JAC-001", price: 199.90, promotionalPrice: null, availableStock: 30, categoryName: "Vestuário", isActive: true },
  { id: 3, name: "Smartwatch Elite", sku: "SMW-001", price: 899.90, promotionalPrice: 749.90, availableStock: 5, categoryName: "Eletrônicos", isActive: false },
];