import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, CreditCard, FileText, Check, Plus, Loader2 } from 'lucide-react';
import { userApi } from '../../api/endpoints/user';
import { couponsApi } from '../../api/endpoints/coupons';
import { shippingApi } from '../../api/endpoints/shipping';
import { ordersApi } from '../../api/endpoints/orders';
import useCart from '../../hooks/useCart';
import useAuth from '../../hooks/useAuth';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { cn } from '../../lib/utils';

const STEPS = ['Endereço', 'Pagamento', 'Revisão'];
const PAYMENT_METHODS = ['PIX', 'BOLETO', 'CREDIT_CARD'];

export default function CheckoutPage() {
  const { user } = useAuth();
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [frete, setFrete] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('PIX');
  const [couponCode, setCouponCode] = useState('');
  const [coupon, setCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    userApi.getAddresses()
      .then(res => {
        setAddresses(res.data);
        const def = res.data.find(a => a.isDefault) || res.data[0];
        if (def) { setSelectedAddress(def); calcFrete(def.zipCode); }
      })
      .catch(() => {
        const mock = [{ id: 1, label: 'Casa', zipCode: '77000000', street: 'Rua Exemplo', number: '100', neighborhood: 'Centro', city: 'Palmas', state: 'TO', isDefault: true }];
        setAddresses(mock);
        setSelectedAddress(mock[0]);
      });
  }, []);

  const calcFrete = async (cep) => {
    try {
      const res = await shippingApi.quote(cep.replace(/\D/g, ''), subtotal);
      setFrete(res.data);
    } catch {
      setFrete({ cost: 35.00, estimatedDays: 10, freeShipping: false });
    }
  };

  const applyCoupon = async () => {
    setCouponError('');
    try {
      const res = await couponsApi.validate(couponCode, user?.userId, subtotal);
      setCoupon(res.data);
    } catch (err) {
      setCouponError(err.response?.data?.message || 'Cupom inválido ou expirado.');
      setCoupon(null);
    }
  };

  const handleConfirm = async () => {
    setLoading(true);
    try {
      const payload = {
        shippingAddressId: selectedAddress.id,
        paymentMethod,
        couponCode: coupon?.code || null,
        installments: null,
        cardToken: null,
      };
      const res = await ordersApi.checkout(payload);
      setOrder(res.data);
      clearCart();
      setStep(3); // Confirmação
    } catch (err) {
      alert(err.response?.data?.message || 'Erro ao finalizar o pedido.');
    } finally {
      setLoading(false);
    }
  };

  const discount = coupon?.discountAmount || 0;
  const freteVal = frete?.freeShipping ? 0 : (frete?.cost || 0);
  const total = subtotal + freteVal - discount;

  // Tela de confirmação do pedido
  if (step === 3 && order) {
    return (
      <div className="container mx-auto max-w-lg px-4 py-16 text-center">
        <div className="h-20 w-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-6">
          <Check className="h-10 w-10 text-emerald-600" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50 mb-3">Pedido Confirmado!</h1>
        <p className="text-slate-500 dark:text-slate-400 mb-2">Pedido <strong>#{order.id}</strong> realizado com sucesso.</p>
        {order.payment?.pixKey && (
          <div className="mt-6 p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-800 text-left">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Chave PIX para pagamento:</p>
            <p className="text-xs font-mono text-slate-600 dark:text-slate-400 break-all">{order.payment.pixKey}</p>
          </div>
        )}
        <div className="flex gap-4 justify-center mt-8">
          <Button variant="outline" onClick={() => navigate('/meus-pedidos')}>Meus Pedidos</Button>
          <Button className="bg-slate-900 text-slate-50" onClick={() => navigate('/')}>Continuar Comprando</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-5xl px-4 py-8">
      {/* Steps */}
      <div className="flex items-center justify-center mb-10 gap-0">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center">
            <button
              onClick={() => i < step && setStep(i)}
              className={cn("flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors",
                i === step ? 'bg-slate-900 text-white' :
                i < step ? 'bg-slate-100 text-slate-700 dark:text-slate-300 hover:bg-slate-200 cursor-pointer' : 'bg-slate-50 dark:bg-slate-950 text-slate-400 cursor-default'
              )}
            >
              <span className={cn("h-5 w-5 rounded-full flex items-center justify-center text-xs font-bold", i < step ? 'bg-emerald-500 text-white' : i === step ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50' : 'bg-slate-300 text-slate-500 dark:text-slate-400')}>
                {i < step ? <Check className="h-3 w-3" /> : i + 1}
              </span>
              {s}
            </button>
            {i < STEPS.length - 1 && <div className={cn("h-0.5 w-8 mx-1", i < step ? 'bg-slate-300' : 'bg-slate-100')} />}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Step 1 — Endereço */}
          {step === 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-6 space-y-4 text-slate-50">
              <h2 className="font-semibold text-slate-900 dark:text-slate-50 flex items-center gap-2"><MapPin className="h-5 w-5" /> Selecione o Endereço</h2>
              {addresses.length === 0 ? (
                <div className="text-center py-8 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-800">
                  <p className="text-slate-500 dark:text-slate-400 mb-4">Você ainda não tem um endereço cadastrado.</p>
                  <Button variant="outline" onClick={() => navigate('/minha-conta')}>
                    <Plus className="mr-2 h-4 w-4" /> Cadastrar Endereço
                  </Button>
                </div>
              ) : (
                addresses.map(addr => (
                  <label key={addr.id} className={cn("flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-colors", selectedAddress?.id === addr.id ? 'border-slate-900 bg-slate-50 dark:bg-slate-950' : 'border-slate-100 dark:border-slate-800 hover:border-slate-300')}>
                    <input type="radio" name="address" checked={selectedAddress?.id === addr.id} onChange={() => { setSelectedAddress(addr); calcFrete(addr.zipCode); }} className="mt-1" />
                    <div>
                      <p className="font-medium text-slate-900 dark:text-slate-50">{addr.label}</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{addr.street}, {addr.number} — {addr.neighborhood}</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{addr.city}, {addr.state} — {addr.zipCode}</p>
                    </div>
                  </label>
                ))
              )}
              {frete && (
                <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-lg text-sm flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Frete estimado ({frete.estimatedDays} dias úteis)</span>
                  <span className="font-semibold">{frete.freeShipping ? 'Grátis' : `R$ ${frete.cost.toFixed(2)}`}</span>
                </div>
              )}
              <Button className="w-full bg-slate-900 hover:bg-slate-800 text-slate-50" disabled={!selectedAddress} onClick={() => setStep(1)}>Continuar</Button>
            </div>
          )}

          {/* Step 2 — Pagamento */}
          {step === 1 && (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-6 space-y-4 text-slate-50">
              <h2 className="font-semibold text-slate-900 dark:text-slate-50 flex items-center gap-2"><CreditCard className="h-5 w-5" /> Método de Pagamento</h2>
              <div className="flex gap-3 flex-wrap">
                {PAYMENT_METHODS.map(m => (
                  <button key={m} onClick={() => setPaymentMethod(m)} className={cn("px-4 py-2 rounded-xl border text-sm font-medium transition-colors", paymentMethod === m ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 dark:border-slate-700 hover:border-slate-400 text-slate-700 dark:text-slate-300')}>
                    {m === 'CREDIT_CARD' ? 'Cartão de Crédito' : m}
                  </button>
                ))}
              </div>

              {paymentMethod === 'PIX' && (
                <div className="p-4 bg-emerald-50 rounded-xl text-sm text-emerald-700 border border-emerald-100">
                  Um QR Code PIX será gerado após a confirmação do pedido.
                </div>
              )}

              {paymentMethod === 'BOLETO' && (
                <div className="p-4 bg-sky-50 rounded-xl text-sm text-sky-700 border border-sky-100">
                  O boleto bancário será disponibilizado após a confirmação. Prazo: 3 dias úteis.
                </div>
              )}

              {paymentMethod === 'CREDIT_CARD' && (
                <div className="space-y-3">
                  <Input placeholder="Número do cartão" maxLength={19} />
                  <Input placeholder="Nome no cartão" />
                  <div className="grid grid-cols-2 gap-3">
                    <Input placeholder="MM/AA" />
                    <Input placeholder="CVV" maxLength={4} />
                  </div>
                  <p className="text-xs text-slate-400">Apenas os últimos 4 dígitos serão armazenados.</p>
                </div>
              )}

              <Button className="w-full bg-slate-900 hover:bg-slate-800 text-slate-50" onClick={() => setStep(2)}>Continuar</Button>
            </div>
          )}

          {/* Step 3 — Revisão */}
          {step === 2 && (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-6 space-y-4 text-slate-50">
              <h2 className="font-semibold text-slate-900 dark:text-slate-50 flex items-center gap-2"><FileText className="h-5 w-5" /> Revisão do Pedido</h2>
              <div className="space-y-3">
                {items.map(item => (
                  <div key={item.productId} className="flex justify-between items-center text-sm gap-4">
                    <span className="text-slate-700 dark:text-slate-300 truncate flex-1">{item.productName} <span className="text-slate-400 whitespace-nowrap">×{item.quantity}</span></span>
                    <span className="font-medium whitespace-nowrap">R$ {item.subtotal?.toFixed(2)}</span>
                  </div>
                ))}
              </div>

              {/* Cupom */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Cupom de Desconto</p>
                <div className="flex gap-2">
                  <Input placeholder="Código do cupom" value={couponCode} onChange={e => setCouponCode(e.target.value.toUpperCase())} />
                  <Button variant="outline" onClick={applyCoupon} disabled={!couponCode}>Aplicar</Button>
                </div>
                {couponError && <p className="text-xs text-rose-500 mt-1">{couponError}</p>}
                {coupon && <p className="text-xs text-emerald-600 mt-1">✓ Desconto de R$ {coupon.discountAmount.toFixed(2)} aplicado!</p>}
              </div>

              <Button className="w-full bg-slate-900 hover:bg-slate-800 text-slate-50" onClick={handleConfirm} disabled={loading}>
                {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Processando...</> : 'Confirmar Pedido'}
              </Button>
            </div>
          )}
        </div>

        {/* Resumo lateral */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-6 space-y-4 sticky top-24 text-slate-50">
            <h3 className="font-semibold text-slate-900 dark:text-slate-50">Resumo</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between gap-4"><span className="text-slate-500 dark:text-slate-400">Subtotal</span><span className="whitespace-nowrap">R$ {subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between gap-4"><span className="text-slate-500 dark:text-slate-400">Frete</span><span className="whitespace-nowrap">{freteVal === 0 ? 'Grátis' : `R$ ${freteVal.toFixed(2)}`}</span></div>
              {discount > 0 && <div className="flex justify-between gap-4 text-emerald-600"><span>Desconto</span><span className="whitespace-nowrap">-R$ {discount.toFixed(2)}</span></div>}
            </div>
            <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex justify-between gap-4 font-bold text-slate-900 dark:text-slate-50 items-end">
              <span>Total</span><span className="text-lg whitespace-nowrap">R$ {total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}