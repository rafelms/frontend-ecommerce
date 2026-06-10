import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  User, MapPin, Package, CreditCard, Plus, Pencil, Trash2,
  Loader2, Check, Star, Eye, EyeOff, ChevronRight
} from 'lucide-react';
import { userApi } from '../../api/endpoints/user';
import { ordersApi } from '../../api/endpoints/orders';
import useAuth from '../../hooks/useAuth';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import { Badge } from '../../components/ui/badge';
import { cn } from '../../lib/utils';
import PageLoader from '../../components/shared/PageLoader';
import EmptyState from '../../components/shared/EmptyState';

// ─── Schemas ───────────────────────────────────────────────────────────────
const profileSchema = z.object({
  name: z.string().min(2, 'Nome deve ter ao menos 2 caracteres'),
  phone: z.string().min(10, 'Telefone inválido').max(15),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Senha atual é obrigatória'),
  newPassword: z.string().min(8, 'Nova senha deve ter ao menos 8 caracteres'),
  confirmPassword: z.string(),
}).refine((d) => d.newPassword === d.confirmPassword, {
  message: 'As senhas não coincidem',
  path: ['confirmPassword'],
});

const addressSchema = z.object({
  label: z.string().min(1, 'Identificação obrigatória'),
  zipCode: z.string().length(8, 'CEP deve ter 8 dígitos'),
  street: z.string().min(2, 'Rua obrigatória'),
  number: z.string().min(1, 'Número obrigatório'),
  complement: z.string().optional(),
  neighborhood: z.string().min(2, 'Bairro obrigatório'),
  city: z.string().min(2, 'Cidade obrigatória'),
  state: z.string().length(2, 'UF deve ter 2 letras'),
  isDefault: z.boolean().default(false),
});

// ─── Status helpers ────────────────────────────────────────────────────────
const statusColors = {
  PENDING: 'bg-amber-100 text-amber-700',
  CONFIRMED: 'bg-sky-100 text-sky-700',
  PROCESSING: 'bg-blue-100 text-blue-700',
  SHIPPED: 'bg-violet-100 text-violet-700',
  DELIVERED: 'bg-emerald-100 text-emerald-700',
  CANCELLED: 'bg-rose-100 text-rose-700',
  REFUNDED: 'bg-slate-100 text-slate-600 dark:text-slate-400',
};
const statusLabels = {
  PENDING: 'Pendente', CONFIRMED: 'Confirmado', PROCESSING: 'Em processamento',
  SHIPPED: 'Enviado', DELIVERED: 'Entregue', CANCELLED: 'Cancelado', REFUNDED: 'Reembolsado',
};

// ─── TABS ──────────────────────────────────────────────────────────────────
const TABS = [
  { id: 'perfil', label: 'Perfil', icon: User },
  { id: 'enderecos', label: 'Endereços', icon: MapPin },
  { id: 'pedidos', label: 'Pedidos', icon: Package },
  { id: 'cartoes', label: 'Cartões', icon: CreditCard },
];

// ══════════════════════════════════════════════════════════════════════════════
// Main Component
// ══════════════════════════════════════════════════════════════════════════════
export default function ProfilePage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('perfil');

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">Minha Conta</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Olá, <span className="font-medium text-slate-700 dark:text-slate-300">{user?.name}</span>. Gerencie seus dados e pedidos.
        </p>
      </div>

      {/* Tab Nav */}
      <div className="flex gap-1 border-b border-slate-100 dark:border-slate-800 overflow-x-auto">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={cn(
              'flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors',
              activeTab === id
                ? 'border-slate-900 text-slate-900 dark:text-slate-50'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:text-slate-300 hover:border-slate-300'
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'perfil' && <PerfilTab />}
      {activeTab === 'enderecos' && <EnderecosTab />}
      {activeTab === 'pedidos' && <PedidosTab />}
      {activeTab === 'cartoes' && <CartoesTab />}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// Aba: Perfil
// ══════════════════════════════════════════════════════════════════════════════
function PerfilTab() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [pwdSuccess, setPwdSuccess] = useState(false);
  const [pwdError, setPwdError] = useState('');

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(profileSchema),
  });

  const { register: regPwd, handleSubmit: handlePwd, reset: resetPwd, formState: { errors: errPwd } } = useForm({
    resolver: zodResolver(passwordSchema),
  });

  useEffect(() => {
    userApi.getProfile()
      .then(res => {
        setProfile(res.data);
        reset({ name: res.data.name, phone: res.data.phone || '' });
      })
      .catch(() => {
        const mock = { name: 'Rafael Silva', email: 'rafael@email.com', phone: '63999999999', role: 'CUSTOMER' };
        setProfile(mock);
        reset({ name: mock.name, phone: mock.phone });
      })
      .finally(() => setLoading(false));
  }, [reset]);

  const onSubmitProfile = async (data) => {
    setSaving(true);
    setSuccess(false);
    setProfileError('');
    try {
      const res = await userApi.updateProfile(data);
      setProfile(res.data);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setProfileError(err.response?.data?.message || 'Erro ao salvar. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  const onSubmitPassword = async (data) => {
    setPwdError('');
    setPwdSuccess(false);
    setSaving(true);
    try {
      await userApi.changePassword({ currentPassword: data.currentPassword, newPassword: data.newPassword });
      setPwdSuccess(true);
      resetPwd();
      setTimeout(() => setPwdSuccess(false), 3000);
    } catch (err) {
      setPwdError(err.response?.data?.message || 'Erro ao alterar a senha.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      {/* Info da conta */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-6 space-y-5 text-slate-50">
        <h2 className="font-semibold text-slate-900 dark:text-slate-50 text-base">Informações pessoais</h2>
        {profile?.email && (
          <div className="px-4 py-3 bg-slate-50 dark:bg-slate-950 rounded-lg">
            <p className="text-xs text-slate-400 mb-0.5">E-mail (não editável)</p>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{profile.email}</p>
          </div>
        )}
        <form onSubmit={handleSubmit(onSubmitProfile)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Nome completo</label>
              <Input {...register('name')} placeholder="Seu nome" />
              {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Telefone</label>
              <Input {...register('phone')} placeholder="63999999999" />
              {errors.phone && <p className="text-xs text-rose-500 mt-1">{errors.phone.message}</p>}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button type="submit" className="bg-slate-900 hover:bg-slate-800 text-slate-50" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Salvar alterações
            </Button>
            {success && (
              <span className="flex items-center gap-1 text-sm text-emerald-600">
                <Check className="h-4 w-4" /> Salvo com sucesso
              </span>
            )}
            {profileError && (
              <span className="text-sm text-rose-500">{profileError}</span>
            )}
          </div>
        </form>
      </div>

      {/* Trocar senha */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-6 space-y-4 text-slate-50">
        <h2 className="font-semibold text-slate-900 dark:text-slate-50 text-base">Alterar senha</h2>
        <form onSubmit={handlePwd(onSubmitPassword)} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Senha atual</label>
            <div className="relative">
              <Input
                {...regPwd('currentPassword')}
                type={showCurrentPwd ? 'text' : 'password'}
                placeholder="Senha atual"
                className="pr-10"
              />
              <button type="button" onClick={() => setShowCurrentPwd(v => !v)} className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 dark:text-slate-400">
                {showCurrentPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errPwd.currentPassword && <p className="text-xs text-rose-500 mt-1">{errPwd.currentPassword.message}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Nova senha</label>
              <div className="relative">
                <Input
                  {...regPwd('newPassword')}
                  type={showNewPwd ? 'text' : 'password'}
                  placeholder="Mínimo 8 caracteres"
                  className="pr-10"
                />
                <button type="button" onClick={() => setShowNewPwd(v => !v)} className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 dark:text-slate-400">
                  {showNewPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errPwd.newPassword && <p className="text-xs text-rose-500 mt-1">{errPwd.newPassword.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Confirmar nova senha</label>
              <Input {...regPwd('confirmPassword')} type="password" placeholder="Repita a nova senha" />
              {errPwd.confirmPassword && <p className="text-xs text-rose-500 mt-1">{errPwd.confirmPassword.message}</p>}
            </div>
          </div>

          {pwdError && <p className="text-sm text-rose-500">{pwdError}</p>}
          <div className="flex items-center gap-3">
            <Button type="submit" variant="outline" disabled={saving}>Alterar senha</Button>
            {pwdSuccess && (
              <span className="flex items-center gap-1 text-sm text-emerald-600">
                <Check className="h-4 w-4" /> Senha alterada com sucesso
              </span>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// Aba: Endereços
// ══════════════════════════════════════════════════════════════════════════════
function EnderecosTab() {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null); // address object or null
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [saveError, setSaveError] = useState('');
  const [deleteError, setDeleteError] = useState('');

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(addressSchema),
  });

  const fetchAddresses = () => {
    setLoading(true);
    userApi.getAddresses()
      .then(res => setAddresses(res.data))
      .catch(() => setAddresses(MOCK_ADDRESSES))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchAddresses(); }, []);

  const openNew = () => {
    setEditing(null);
    reset({ label: '', zipCode: '', street: '', number: '', complement: '', neighborhood: '', city: '', state: '', isDefault: false });
    setModalOpen(true);
  };

  const openEdit = (addr) => {
    setEditing(addr);
    reset({ ...addr, zipCode: addr.zipCode.replace(/\D/g, '') });
    setModalOpen(true);
  };

  const onSave = async (data) => {
    setSaving(true);
    setSaveError('');
    try {
      const payload = { ...data, zipCode: data.zipCode.replace(/\D/g, '') };
      if (editing) {
        await userApi.updateAddress(editing.id, payload);
      } else {
        await userApi.addAddress(payload);
      }
      setModalOpen(false);
      fetchAddresses();
    } catch (err) {
      setSaveError(err.response?.data?.message || 'Erro ao salvar endereço. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Deseja remover este endereço?')) return;
    setDeletingId(id);
    setDeleteError('');
    try {
      await userApi.deleteAddress(id);
      setAddresses(prev => prev.filter(a => a.id !== id));
    } catch (err) {
      setDeleteError(err.response?.data?.message || 'Não foi possível remover. Tente novamente.');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-slate-900 dark:text-slate-50">Meus Endereços</h2>
        <Button onClick={openNew} size="sm" className="bg-slate-900 hover:bg-slate-800 text-slate-50">
          <Plus className="h-4 w-4 mr-1" /> Novo endereço
        </Button>
      </div>

      {addresses.length === 0 ? (
        <EmptyState title="Nenhum endereço salvo" description="Adicione um endereço para agilizar seu checkout." actionLabel="Adicionar endereço" onAction={openNew} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {addresses.map(addr => (
            <div key={addr.id} className={cn('bg-white dark:bg-slate-900 rounded-xl border p-5 relative', addr.isDefault ? 'border-slate-900' : 'border-slate-100 dark:border-slate-800')}>
              {addr.isDefault && (
                <span className="absolute top-3 right-3 text-xs bg-slate-900 text-white px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Star className="h-3 w-3" /> Padrão
                </span>
              )}
              <p className="font-semibold text-slate-900 dark:text-slate-50 mb-1">{addr.label}</p>
              <p className="text-sm text-slate-600 dark:text-slate-400">{addr.street}, {addr.number}{addr.complement ? `, ${addr.complement}` : ''}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">{addr.neighborhood} — {addr.city}, {addr.state}</p>
              <p className="text-sm text-slate-400 mt-0.5">CEP: {addr.zipCode}</p>
              <div className="flex gap-2 mt-4">
                <Button size="sm" variant="outline" onClick={() => openEdit(addr)} className="h-8 text-xs">
                  <Pencil className="h-3 w-3 mr-1" /> Editar
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleDelete(addr.id)} disabled={deletingId === addr.id} className="h-8 text-xs text-rose-500 hover:text-rose-600 hover:border-rose-200">
                  {deletingId === addr.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3 mr-1" />}
                  Remover
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {deleteError && (
        <p className="text-sm text-rose-500">{deleteError}</p>
      )}

      {/* Modal de Endereço (Dialog com Focus Trap nativo) */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Editar endereço' : 'Novo endereço'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSave)} className="space-y-4 pt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Identificação</label>
                <Input {...register('label')} placeholder="Ex: Casa, Trabalho" />
                {errors.label && <p className="text-xs text-rose-500 mt-1">{errors.label.message}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">CEP</label>
                <Input {...register('zipCode')} placeholder="77000000" maxLength={8} />
                {errors.zipCode && <p className="text-xs text-rose-500 mt-1">{errors.zipCode.message}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Estado (UF)</label>
                <Input {...register('state')} placeholder="TO" maxLength={2} className="uppercase" />
                {errors.state && <p className="text-xs text-rose-500 mt-1">{errors.state.message}</p>}
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Rua / Logradouro</label>
                <Input {...register('street')} placeholder="Rua Exemplo" />
                {errors.street && <p className="text-xs text-rose-500 mt-1">{errors.street.message}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Número</label>
                <Input {...register('number')} placeholder="100" />
                {errors.number && <p className="text-xs text-rose-500 mt-1">{errors.number.message}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Complemento</label>
                <Input {...register('complement')} placeholder="Apto 202 (opcional)" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Bairro</label>
                <Input {...register('neighborhood')} placeholder="Centro" />
                {errors.neighborhood && <p className="text-xs text-rose-500 mt-1">{errors.neighborhood.message}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Cidade</label>
                <Input {...register('city')} placeholder="Palmas" />
                {errors.city && <p className="text-xs text-rose-500 mt-1">{errors.city.message}</p>}
              </div>
              <div className="col-span-2 flex items-center gap-2">
                <input type="checkbox" id="isDefault" {...register('isDefault')} className="rounded" />
                <label htmlFor="isDefault" className="text-sm text-slate-600 dark:text-slate-400">Definir como endereço padrão</label>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <Button type="submit" className="flex-1 bg-slate-900 hover:bg-slate-800 text-slate-50" disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                {editing ? 'Salvar alterações' : 'Adicionar endereço'}
              </Button>
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)} disabled={saving}>Cancelar</Button>
            </div>
            {saveError && <p className="text-sm text-rose-500 pt-1">{saveError}</p>}
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// Aba: Pedidos
// ══════════════════════════════════════════════════════════════════════════════
function PedidosTab() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ordersApi.getAll({ page: 0, size: 10 })
      .then(res => setOrders(res.data.content || []))
      .catch(() => setOrders(MOCK_ORDERS))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-4">
      <h2 className="font-semibold text-slate-900 dark:text-slate-50">Histórico de Pedidos</h2>
      {orders.length === 0 ? (
        <EmptyState title="Nenhum pedido ainda" description="Você ainda não realizou nenhum pedido." actionLabel="Explorar produtos" actionHref="/produtos" />
      ) : (
        <div className="space-y-3">
          {orders.map(order => (
            <a key={order.id} href={`/meus-pedidos/${order.id}`} className="flex items-center justify-between bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-5 hover:shadow-sm transition-shadow group text-slate-50">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center">
                  <Package className="h-5 w-5 text-slate-500 dark:text-slate-400" />
                </div>
                <div>
                  <p className="font-medium text-slate-900 dark:text-slate-50">Pedido #{order.id}</p>
                  <p className="text-xs text-slate-400">{new Date(order.createdAt).toLocaleDateString('pt-BR')}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge className={`${statusColors[order.status]} text-xs border-0`}>
                  {statusLabels[order.status] || order.status}
                </Badge>
                <span className="font-bold text-slate-900 dark:text-slate-50 text-sm">R$ {order.total?.toFixed(2)}</span>
                <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-slate-500 dark:text-slate-400 transition-colors" />
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// Aba: Cartões
// ══════════════════════════════════════════════════════════════════════════════
function CartoesTab() {
  const [methods, setMethods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [settingDefaultId, setSettingDefaultId] = useState(null);

  const fetchMethods = () => {
    setLoading(true);
    userApi.getPaymentMethods()
      .then(res => setMethods(res.data))
      .catch(() => setMethods(MOCK_CARDS))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchMethods(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Remover este cartão?')) return;
    setDeletingId(id);
    try {
      await userApi.deletePaymentMethod(id);
      setMethods(prev => prev.filter(m => m.id !== id));
    } finally {
      setDeletingId(null);
    }
  };

  const handleSetDefault = async (id) => {
    setSettingDefaultId(id);
    try {
      await userApi.setDefaultPaymentMethod(id);
      fetchMethods();
    } finally {
      setSettingDefaultId(null);
    }
  };

  if (loading) return <PageLoader />;

  const brandIcons = { VISA: '💳', MASTERCARD: '💳', ELO: '💳', AMEX: '💳' };

  return (
    <div className="space-y-4">
      <h2 className="font-semibold text-slate-900 dark:text-slate-50">Cartões salvos</h2>
      {methods.length === 0 ? (
        <EmptyState
          title="Nenhum cartão salvo"
          description="Seus cartões serão salvos automaticamente ao finalizar uma compra com cartão de crédito."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {methods.map(card => (
            <div key={card.id} className={cn('bg-white dark:bg-slate-900 rounded-xl border p-5', card.isDefault ? 'border-slate-900' : 'border-slate-100 dark:border-slate-800')}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-2xl">{brandIcons[card.cardBrand?.toUpperCase()] || '💳'}</span>
                {card.isDefault && (
                  <span className="text-xs bg-slate-900 text-white px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Star className="h-3 w-3" /> Padrão
                  </span>
                )}
              </div>
              <p className="font-mono text-slate-700 dark:text-slate-300 text-sm">•••• •••• •••• {card.cardLastFour}</p>
              <p className="text-xs text-slate-400 mt-1">{card.cardBrand} — {card.holderName}</p>
              <div className="flex gap-2 mt-4">
                {!card.isDefault && (
                  <Button size="sm" variant="outline" onClick={() => handleSetDefault(card.id)} disabled={settingDefaultId === card.id} className="h-8 text-xs">
                    {settingDefaultId === card.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Star className="h-3 w-3 mr-1" />}
                    Definir padrão
                  </Button>
                )}
                <Button size="sm" variant="outline" onClick={() => handleDelete(card.id)} disabled={deletingId === card.id} className="h-8 text-xs text-rose-500 hover:text-rose-600 hover:border-rose-200">
                  {deletingId === card.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3 mr-1" />}
                  Remover
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Mock data ─────────────────────────────────────────────────────────────
const MOCK_ADDRESSES = [
  { id: 1, label: 'Casa', zipCode: '77000000', street: 'Rua Exemplo', number: '100', complement: null, neighborhood: 'Centro', city: 'Palmas', state: 'TO', isDefault: true },
  { id: 2, label: 'Trabalho', zipCode: '77001000', street: 'Av. Central', number: '500', complement: 'Sala 10', neighborhood: 'Centro', city: 'Palmas', state: 'TO', isDefault: false },
];

const MOCK_ORDERS = [
  { id: 42, status: 'PENDING', total: 484.82, createdAt: '2025-01-01T14:00:00' },
  { id: 38, status: 'DELIVERED', total: 199.90, createdAt: '2024-12-15T10:00:00' },
];

const MOCK_CARDS = [
  { id: 1, cardBrand: 'VISA', cardLastFour: '4321', holderName: 'RAFAEL SILVA', isDefault: true },
];