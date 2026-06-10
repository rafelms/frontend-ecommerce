import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronRight } from 'lucide-react';
import { ordersApi } from '../../api/endpoints/orders';
import { Badge } from '../../components/ui/badge';
import PageLoader from '../../components/shared/PageLoader';
import EmptyState from '../../components/shared/EmptyState';
import Pagination from '../../components/shared/Pagination';

const statusColors = {
  PENDING: 'bg-amber-100 text-amber-700', CONFIRMED: 'bg-sky-100 text-sky-700',
  PROCESSING: 'bg-blue-100 text-blue-700', SHIPPED: 'bg-violet-100 text-violet-700',
  DELIVERED: 'bg-emerald-100 text-emerald-700', CANCELLED: 'bg-rose-100 text-rose-700',
  REFUNDED: 'bg-slate-100 text-slate-600 dark:text-slate-400',
};
const statusLabels = { PENDING: 'Pendente', CONFIRMED: 'Confirmado', PROCESSING: 'Em processamento', SHIPPED: 'Enviado', DELIVERED: 'Entregue', CANCELLED: 'Cancelado', REFUNDED: 'Reembolsado' };

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    ordersApi.getAll({ page, size: 10 })
      .then(res => { setOrders(res.data.content || []); setTotalPages(res.data.totalPages || 0); })
      .catch(() => { setOrders(MOCK_ORDERS); setTotalPages(1); })
      .finally(() => setLoading(false));
  }, [page]);

  if (loading) return <PageLoader />;

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">Meus Pedidos</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Acompanhe todos os seus pedidos</p>
      </div>

      {orders.length === 0 ? (
        <EmptyState title="Nenhum pedido ainda" description="Você ainda não realizou nenhum pedido." actionLabel="Explorar produtos" actionHref="/produtos" />
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <Link key={order.id} to={`/meus-pedidos/${order.id}`} className="block bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-5 hover:shadow-sm transition-shadow text-slate-50">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center">
                    <Package className="h-5 w-5 text-slate-500 dark:text-slate-400" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-900 dark:text-slate-50">Pedido #{order.id}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{new Date(order.createdAt).toLocaleDateString('pt-BR')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge className={`${statusColors[order.status]} text-xs`}>{statusLabels[order.status] || order.status}</Badge>
                  <span className="font-bold text-slate-900 dark:text-slate-50">R$ {order.total?.toFixed(2)}</span>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
}

const MOCK_ORDERS = [
  { id: 42, status: 'PENDING', total: 484.82, createdAt: '2025-01-01T14:00:00' },
  { id: 38, status: 'DELIVERED', total: 199.90, createdAt: '2024-12-15T10:00:00' },
];