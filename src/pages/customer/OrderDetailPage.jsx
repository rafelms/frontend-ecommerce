import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft, Package, MapPin, CreditCard, Truck,
  Clock, CheckCircle, XCircle, RefreshCw, Loader2, Copy, Check
} from 'lucide-react';
import { ordersApi } from '../../api/endpoints/orders';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { cn } from '../../lib/utils';
import PageLoader from '../../components/shared/PageLoader';

// ─── Status helpers ────────────────────────────────────────────────────────
const statusConfig = {
  PENDING:    { label: 'Pendente',          color: 'bg-amber-100 text-amber-700',   icon: Clock },
  CONFIRMED:  { label: 'Confirmado',        color: 'bg-sky-100 text-sky-700',       icon: CheckCircle },
  PROCESSING: { label: 'Em processamento',  color: 'bg-blue-100 text-blue-700',     icon: RefreshCw },
  SHIPPED:    { label: 'Enviado',           color: 'bg-violet-100 text-violet-700', icon: Truck },
  DELIVERED:  { label: 'Entregue',          color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
  CANCELLED:  { label: 'Cancelado',         color: 'bg-rose-100 text-rose-700',     icon: XCircle },
  REFUNDED:   { label: 'Reembolsado',       color: 'bg-slate-100 text-slate-600 dark:text-slate-400',   icon: RefreshCw },
};

const paymentStatusConfig = {
  AWAITING:  { label: 'Aguardando',  color: 'bg-amber-100 text-amber-700' },
  PENDING:   { label: 'Pendente',    color: 'bg-amber-100 text-amber-700' },
  APPROVED:  { label: 'Aprovado',    color: 'bg-emerald-100 text-emerald-700' },
  REJECTED:  { label: 'Rejeitado',   color: 'bg-rose-100 text-rose-700' },
  CANCELLED: { label: 'Cancelado',   color: 'bg-rose-100 text-rose-700' },
  REFUNDED:  { label: 'Reembolsado', color: 'bg-slate-100 text-slate-600 dark:text-slate-400' },
};

const paymentMethodLabel = {
  PIX: 'PIX',
  BOLETO: 'Boleto Bancário',
  CREDIT_CARD: 'Cartão de Crédito',
};

// ─── CopyButton ─────────────────────────────────────────────────────────────
function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={copy} className="ml-2 text-slate-400 hover:text-slate-600 dark:text-slate-400 transition-colors">
      {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
    </button>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// Main Component
// ══════════════════════════════════════════════════════════════════════════════
export default function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    ordersApi.getById(id)
      .then(res => setOrder(res.data))
      .catch(err => {
        if (err.response?.status === 404) {
          setError('Pedido não encontrado.');
        } else {
          // Fallback mock para desenvolvimento
          setOrder(MOCK_ORDER);
        }
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <PageLoader />;

  if (error) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-slate-500 dark:text-slate-400">{error}</p>
        <Button className="mt-4" variant="outline" onClick={() => navigate('/meus-pedidos')}>
          Voltar para Meus Pedidos
        </Button>
      </div>
    );
  }

  if (!order) return null;

  const orderStatus = statusConfig[order.status] || { label: order.status, color: 'bg-slate-100 text-slate-600 dark:text-slate-400', icon: Package };
  const StatusIcon = orderStatus.icon;
  const payStatus = paymentStatusConfig[order.payment?.status] || { label: order.payment?.status, color: 'bg-slate-100 text-slate-600 dark:text-slate-400' };

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8 space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2">
        <Link
          to="/meus-pedidos"
          className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:text-slate-50 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Meus Pedidos
        </Link>
        <span className="text-slate-300">/</span>
        <span className="text-sm text-slate-900 dark:text-slate-50 font-medium">Pedido #{order.id}</span>
      </div>

      {/* Status principal */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-6 text-slate-50">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-50">Pedido #{order.id}</h1>
            <p className="text-sm text-slate-400 mt-1">
              Realizado em {new Date(order.createdAt).toLocaleDateString('pt-BR', {
                day: '2-digit', month: 'long', year: 'numeric',
              })}
            </p>
          </div>
          <Badge className={cn('text-sm px-3 py-1 border-0 flex items-center gap-1.5', orderStatus.color)}>
            <StatusIcon className="h-4 w-4" />
            {orderStatus.label}
          </Badge>
        </div>

        {/* Tracking */}
        {order.trackingCode && (
          <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-slate-500 dark:text-slate-400" />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Código de Rastreamento</span>
            </div>
            <div className="flex items-center mt-1">
              <span className="font-mono text-sm text-slate-600 dark:text-slate-400">{order.trackingCode}</span>
              <CopyButton text={order.trackingCode} />
            </div>
          </div>
        )}
      </div>

      {/* Itens do pedido */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-6 space-y-4 text-slate-50">
        <h2 className="font-semibold text-slate-900 dark:text-slate-50 flex items-center gap-2">
          <Package className="h-5 w-5 text-slate-400" />
          Itens do Pedido
        </h2>
        <div className="space-y-4 divide-y divide-slate-50">
          {(order.items || []).map((item, idx) => (
            <div key={item.productId || idx} className="flex gap-4 pt-4 first:pt-0">
              {item.productImageUrl && (
                <img
                  src={item.productImageUrl}
                  alt={item.productName}
                  className="h-16 w-16 object-cover rounded-lg border border-slate-100 dark:border-slate-800 flex-shrink-0"
                />
              )}
              {!item.productImageUrl && (
                <div className="h-16 w-16 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                  <Package className="h-6 w-6 text-slate-300" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-slate-900 dark:text-slate-50 truncate">{item.productName}</p>
                <p className="text-xs text-slate-400 mt-0.5">Quantidade: {item.quantity}</p>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  R$ {item.unitPrice?.toFixed(2)} cada
                </p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="font-semibold text-slate-900 dark:text-slate-50">R$ {item.subtotal?.toFixed(2)}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Totais */}
        <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-slate-500 dark:text-slate-400">Subtotal</span>
            <span>R$ {order.subtotal?.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-500 dark:text-slate-400">Frete</span>
            <span>{order.shippingCost === 0 ? 'Grátis' : `R$ ${order.shippingCost?.toFixed(2)}`}</span>
          </div>
          {order.discountAmount > 0 && (
            <div className="flex justify-between text-sm text-emerald-600">
              <span>Desconto</span>
              <span>-R$ {order.discountAmount?.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-slate-900 dark:text-slate-50 pt-2 border-t border-slate-100 dark:border-slate-800">
            <span>Total</span>
            <span className="text-lg">R$ {order.total?.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Pagamento */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-6 space-y-4 text-slate-50">
          <h2 className="font-semibold text-slate-900 dark:text-slate-50 flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-slate-400" />
            Pagamento
          </h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Método</span>
              <span className="font-medium">{paymentMethodLabel[order.payment?.method] || order.payment?.method}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Status</span>
              <Badge className={cn('text-xs border-0', payStatus.color)}>{payStatus.label}</Badge>
            </div>
            {order.payment?.installments > 1 && (
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Parcelas</span>
                <span>{order.payment.installments}x</span>
              </div>
            )}
            {order.payment?.cardLastFour && (
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Cartão</span>
                <span className="font-mono">•••• {order.payment.cardLastFour} ({order.payment.cardBrand})</span>
              </div>
            )}
          </div>

          {/* PIX Key */}
          {order.payment?.pixKey && (
            <div className="mt-2 p-3 bg-emerald-50 rounded-xl border border-emerald-100">
              <p className="text-xs font-semibold text-emerald-700 mb-1">Chave PIX</p>
              <div className="flex items-start gap-1">
                <p className="text-xs font-mono text-emerald-600 break-all flex-1">{order.payment.pixKey}</p>
                <CopyButton text={order.payment.pixKey} />
              </div>
              {order.payment?.expiresAt && (
                <p className="text-xs text-emerald-500 mt-1">
                  Válido até {new Date(order.payment.expiresAt).toLocaleString('pt-BR')}
                </p>
              )}
            </div>
          )}

          {/* Boleto */}
          {order.payment?.boletoUrl && (
            <div className="mt-2 p-3 bg-sky-50 rounded-xl border border-sky-100">
              <p className="text-xs font-semibold text-sky-700 mb-2">Boleto Bancário</p>
              {order.payment.boletoBarcode && (
                <div className="flex items-center gap-1 mb-2">
                  <p className="text-xs font-mono text-sky-600 break-all flex-1">{order.payment.boletoBarcode}</p>
                  <CopyButton text={order.payment.boletoBarcode} />
                </div>
              )}
              <a
                href={order.payment.boletoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-sky-600 hover:underline"
              >
                Abrir boleto →
              </a>
            </div>
          )}
        </div>

        {/* Endereço de entrega */}
        {order.shippingAddress && (
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-6 space-y-3 text-slate-50">
            <h2 className="font-semibold text-slate-900 dark:text-slate-50 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-slate-400" />
              Endereço de Entrega
            </h2>
            <div className="text-sm space-y-1">
              <p className="font-medium text-slate-900 dark:text-slate-50">{order.shippingAddress.label}</p>
              <p className="text-slate-600 dark:text-slate-400">
                {order.shippingAddress.street}, {order.shippingAddress.number}
                {order.shippingAddress.complement ? `, ${order.shippingAddress.complement}` : ''}
              </p>
              <p className="text-slate-500 dark:text-slate-400">{order.shippingAddress.neighborhood}</p>
              <p className="text-slate-500 dark:text-slate-400">
                {order.shippingAddress.city}, {order.shippingAddress.state}
              </p>
              <p className="text-slate-400">CEP: {order.shippingAddress.zipCode}</p>
            </div>
          </div>
        )}
      </div>

      {/* Ações */}
      <div className="flex gap-3">
        <Button variant="outline" onClick={() => navigate('/meus-pedidos')}>
          <ArrowLeft className="h-4 w-4 mr-1" />
          Voltar
        </Button>
        <Button className="bg-slate-900 hover:bg-slate-800 text-slate-50" onClick={() => navigate('/produtos')}>
          Continuar comprando
        </Button>
      </div>
    </div>
  );
}

// ─── Mock data ─────────────────────────────────────────────────────────────
const MOCK_ORDER = {
  id: 42,
  status: 'PENDING',
  subtotal: 499.80,
  shippingCost: 35.00,
  discountAmount: 49.98,
  total: 484.82,
  trackingCode: null,
  createdAt: '2025-01-01T14:00:00',
  items: [
    { productId: 1, productName: 'Tênis Runner Pro', productImageUrl: null, unitPrice: 249.90, quantity: 2, subtotal: 499.80 },
  ],
  payment: {
    method: 'PIX',
    status: 'AWAITING',
    amount: 484.82,
    pixKey: '00020126580014br.gov.bcb.pix0136550e1234-5678-abcd-efgh',
    boletoUrl: null,
    boletoBarcode: null,
    cardLastFour: null,
    cardBrand: null,
    installments: 1,
    expiresAt: '2025-01-01T14:30:00',
    paidAt: null,
  },
  shippingAddress: {
    id: 1,
    label: 'Casa',
    zipCode: '77000000',
    street: 'Rua Exemplo',
    number: '100',
    complement: null,
    neighborhood: 'Centro',
    city: 'Palmas',
    state: 'TO',
    isDefault: true,
  },
};