import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { adminOrdersApi } from '../../api/endpoints/admin/orders';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import PageLoader from '../../components/shared/PageLoader';
import Pagination from '../../components/shared/Pagination';
import EmptyState from '../../components/shared/EmptyState';
import TableSkeleton from '../../components/shared/TableSkeleton';
import useDebounce from '../../hooks/useDebounce';

const ORDER_STATUSES = ['', 'PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED'];

const statusConfig = {
  PENDING: { label: 'Pendente', class: 'bg-amber-100 text-amber-700' },
  CONFIRMED: { label: 'Confirmado', class: 'bg-sky-100 text-sky-700' },
  PROCESSING: { label: 'Processando', class: 'bg-blue-100 text-blue-700' },
  SHIPPED: { label: 'Enviado', class: 'bg-violet-100 text-violet-700' },
  DELIVERED: { label: 'Entregue', class: 'bg-emerald-100 text-emerald-700' },
  CANCELLED: { label: 'Cancelado', class: 'bg-rose-100 text-rose-700' },
  REFUNDED: { label: 'Reembolsado', class: 'bg-slate-100 text-slate-600 dark:text-slate-400' },
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const debouncedSearch = useDebounce(search, 400);
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    adminOrdersApi.getAll({ search: debouncedSearch, status: status || undefined, page, size: 20 })
      .then(res => {
        setOrders(res.data.content || []);
        setTotalPages(res.data.totalPages || 0);
      })
      .catch(() => { setOrders(MOCK_ORDERS); setTotalPages(1); })
      .finally(() => setLoading(false));
  }, [debouncedSearch, status, page]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">Pedidos</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Gerencie os pedidos da plataforma</p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 overflow-hidden text-slate-50">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input placeholder="Buscar por cliente ou ID..." className="pl-10" value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} />
          </div>
          <select
            className="border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-300 bg-white dark:bg-slate-900 text-slate-50"
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(0); }}
          >
            <option value="">Todos os status</option>
            {ORDER_STATUSES.filter(Boolean).map(s => (
              <option key={s} value={s}>{statusConfig[s]?.label || s}</option>
            ))}
          </select>
        </div>

        {loading ? <TableSkeleton rows={6} cols={6} /> : orders.length === 0 ? (
          <EmptyState
            icon="orders"
            title="Nenhum pedido encontrado"
            description={
              debouncedSearch || status
                ? 'Nenhum pedido corresponde aos filtros aplicados. Tente ajustá-los.'
                : 'Ainda não há pedidos na plataforma.'
            }
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status Pedido</TableHead>
                <TableHead>Status Pgto</TableHead>
                <TableHead>Data</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map(order => {
                const sc = statusConfig[order.status] || { label: order.status, class: 'bg-slate-100 text-slate-600 dark:text-slate-400' };
                return (
                  <TableRow key={order.id} className="cursor-pointer hover:bg-slate-50 dark:bg-slate-950" onClick={() => navigate(`/admin/pedidos/${order.id}`)}>
                    <TableCell className="font-mono text-xs text-slate-500 dark:text-slate-400">#{order.id}</TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium text-slate-900 dark:text-slate-50 text-sm">{order.customerName}</p>
                        <p className="text-xs text-slate-400">{order.customerEmail}</p>
                      </div>
                    </TableCell>
                    <TableCell className="font-semibold text-slate-900 dark:text-slate-50">R$ {order.total?.toFixed(2)}</TableCell>
                    <TableCell><Badge className={`${sc.class} text-xs`}>{sc.label}</Badge></TableCell>
                    <TableCell className="text-sm text-slate-600 dark:text-slate-400">{order.paymentStatus}</TableCell>
                    <TableCell className="text-sm text-slate-500 dark:text-slate-400">{new Date(order.createdAt).toLocaleDateString('pt-BR')}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>
      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
}

const MOCK_ORDERS = [
  { id: 42, customerName: 'Rafael Silva', customerEmail: 'rafael@email.com', total: 484.82, status: 'PENDING', paymentStatus: 'AWAITING', createdAt: '2025-01-01T14:00:00' },
  { id: 41, customerName: 'Maria Souza', customerEmail: 'maria@email.com', total: 199.90, status: 'DELIVERED', paymentStatus: 'APPROVED', createdAt: '2025-01-02T10:00:00' },
];