import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { adminOrdersApi } from '../../api/endpoints/admin/orders';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import PageLoader from '../../components/shared/PageLoader';

const ORDER_STATUSES = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED'];
const PAYMENT_STATUSES = ['AWAITING', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED', 'REFUNDED'];

const statusColors = {
  PENDING: 'bg-amber-100 text-amber-700', CONFIRMED: 'bg-sky-100 text-sky-700',
  PROCESSING: 'bg-blue-100 text-blue-700', SHIPPED: 'bg-violet-100 text-violet-700',
  DELIVERED: 'bg-emerald-100 text-emerald-700', CANCELLED: 'bg-rose-100 text-rose-700',
  REFUNDED: 'bg-slate-100 text-slate-600 dark:text-slate-400',
};

export default function AdminOrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [orderStatus, setOrderStatus] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('');
  const [trackingCode, setTrackingCode] = useState('');

  useEffect(() => {
    adminOrdersApi.getById(id)
      .then(res => {
        setOrder(res.data);
        setOrderStatus(res.data.status);
        setPaymentStatus(res.data.paymentStatus);
        setTrackingCode(res.data.trackingCode || '');
      })
      .catch(() => {
        const mock = MOCK_ORDER;
        setOrder(mock); setOrderStatus(mock.status); setPaymentStatus(mock.paymentStatus);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleUpdateStatus = async () => {
    setSaving(true);
    try {
      await adminOrdersApi.updateStatus(id, { orderStatus, paymentStatus, trackingCode: trackingCode || null });
      setOrder(prev => ({ ...prev, status: orderStatus, paymentStatus, trackingCode }));
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader />;
  if (!order) return <div className="text-slate-500 dark:text-slate-400">Pedido não encontrado.</div>;

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} aria-label="Voltar"><ArrowLeft className="h-5 w-5" /></Button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">Pedido #{order.id}</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{new Date(order.createdAt).toLocaleString('pt-BR')}</p>
        </div>
        <Badge className={`ml-auto ${statusColors[order.status] || ''}`}>{order.status}</Badge>
      </div>

      {/* Cliente */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-6 space-y-2 text-slate-50">
        <h2 className="font-semibold text-slate-900 dark:text-slate-50 mb-4">Cliente</h2>
        <p className="text-sm text-slate-700 dark:text-slate-300"><span className="font-medium">Nome:</span> {order.customerName}</p>
        <p className="text-sm text-slate-700 dark:text-slate-300"><span className="font-medium">E-mail:</span> {order.customerEmail}</p>
      </div>

      {/* Itens */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-6 text-slate-50">
        <h2 className="font-semibold text-slate-900 dark:text-slate-50 mb-4">Itens do Pedido</h2>
        <div className="space-y-3">
          {order.items?.map((item, i) => (
            <div key={i} className="flex justify-between items-center text-sm py-2 border-b border-slate-50 last:border-0">
              <span className="text-slate-700 dark:text-slate-300">{item.productName || item.name} <span className="text-slate-400">×{item.quantity}</span></span>
              <span className="font-semibold text-slate-900 dark:text-slate-50">R$ {(item.subtotal || item.unitPrice * item.quantity)?.toFixed(2)}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-1 text-sm">
          <div className="flex justify-between text-slate-600 dark:text-slate-400"><span>Subtotal</span><span>R$ {order.subtotal?.toFixed(2)}</span></div>
          <div className="flex justify-between text-slate-600 dark:text-slate-400"><span>Frete</span><span>R$ {order.shippingCost?.toFixed(2)}</span></div>
          {order.discountAmount > 0 && <div className="flex justify-between text-emerald-600"><span>Desconto</span><span>-R$ {order.discountAmount?.toFixed(2)}</span></div>}
          <div className="flex justify-between text-slate-900 dark:text-slate-50 font-bold text-base pt-2 border-t border-slate-100 dark:border-slate-800"><span>Total</span><span>R$ {order.total?.toFixed(2)}</span></div>
        </div>
      </div>

      {/* Atualizar Status */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-6 space-y-4 text-slate-50">
        <h2 className="font-semibold text-slate-900 dark:text-slate-50">Atualizar Status</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Status do Pedido</label>
            <select className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm" value={orderStatus} onChange={e => setOrderStatus(e.target.value)}>
              {ORDER_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Status do Pagamento</label>
            <select className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm" value={paymentStatus} onChange={e => setPaymentStatus(e.target.value)}>
              {PAYMENT_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Código de Rastreamento</label>
          <input className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm font-mono" placeholder="ex: BR123456789" value={trackingCode} onChange={e => setTrackingCode(e.target.value)} />
        </div>
        <div className="flex justify-end">
          <Button className="bg-slate-900 hover:bg-slate-800 text-slate-50" onClick={handleUpdateStatus} disabled={saving}>
            {saving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Salvando...</> : 'Atualizar Pedido'}
          </Button>
        </div>
      </div>
    </div>
  );
}

const MOCK_ORDER = {
  id: 42, customerName: 'Rafael Silva', customerEmail: 'rafael@email.com',
  status: 'PENDING', paymentStatus: 'AWAITING', subtotal: 499.80, shippingCost: 35.00, discountAmount: 49.98,
  total: 484.82, trackingCode: null, createdAt: '2025-01-01T14:00:00',
  items: [{ productName: 'Tênis Runner Pro', quantity: 2, unitPrice: 249.90, subtotal: 499.80 }],
};