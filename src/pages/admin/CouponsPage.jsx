import { useEffect, useState } from 'react';
import { Plus, Search, ToggleLeft, ToggleRight, Pencil, Loader2 } from 'lucide-react';
import { adminCouponsApi } from '../../api/endpoints/admin/coupons';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/dialog';
import PageLoader from '../../components/shared/PageLoader';
import Pagination from '../../components/shared/Pagination';
import useDebounce from '../../hooks/useDebounce';

const EMPTY_FORM = { code: '', type: 'PERCENTAGE', value: '', minOrderAmount: '', maxUses: '', maxUsesPerUser: '1', isActive: true, validFrom: '', validUntil: '' };

export default function CouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const debouncedSearch = useDebounce(search, 400);

  const fetchCoupons = () => {
    setLoading(true);
    const params = { search: debouncedSearch, page, size: 20 };
    if (activeFilter !== '') params.active = activeFilter === 'true';
    adminCouponsApi.getAll(params)
      .then(res => { setCoupons(res.data.content || []); setTotalPages(res.data.totalPages || 0); })
      .catch(() => { setCoupons(MOCK_COUPONS); setTotalPages(1); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCoupons(); }, [debouncedSearch, activeFilter, page]);

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setError(''); setDialogOpen(true); };
  const openEdit = (c) => {
    setEditing(c);
    setError('');
    setForm({ code: c.code, type: c.type, value: c.value?.toString(), minOrderAmount: c.minOrderAmount?.toString() || '', maxUses: c.maxUses?.toString() || '', maxUsesPerUser: c.maxUsesPerUser?.toString() || '1', isActive: c.isActive, validFrom: c.validFrom?.slice(0, 16) || '', validUntil: c.validUntil?.slice(0, 16) || '' });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    const payload = { ...form, value: Number(form.value), minOrderAmount: form.minOrderAmount ? Number(form.minOrderAmount) : null, maxUses: form.maxUses ? Number(form.maxUses) : null, maxUsesPerUser: Number(form.maxUsesPerUser), validFrom: form.validFrom || null, validUntil: form.validUntil || null };
    try {
      if (editing) await adminCouponsApi.update(editing.id, payload);
      else await adminCouponsApi.create(payload);
      setDialogOpen(false);
      fetchCoupons();
    } catch (err) { setError(err.response?.data?.message || 'Erro ao salvar cupom. Verifique os dados.'); } finally { setSaving(false); }
  };

  const handleToggle = async (id) => {
    await adminCouponsApi.toggle(id).catch(() => {});
    fetchCoupons();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">Cupons</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Gerencie os cupons de desconto</p>
        </div>
        <Button className="bg-slate-900 hover:bg-slate-800 text-slate-50" onClick={openCreate}><Plus className="mr-2 h-4 w-4" /> Novo Cupom</Button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 overflow-hidden text-slate-50">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input placeholder="Buscar por código..." className="pl-10" value={search} onChange={e => { setSearch(e.target.value); setPage(0); }} />
          </div>
          <select className="border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 text-slate-50" value={activeFilter} onChange={e => { setActiveFilter(e.target.value); setPage(0); }}>
            <option value="">Todos</option><option value="true">Ativos</option><option value="false">Inativos</option>
          </select>
        </div>

        {loading ? <PageLoader /> : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Código</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Valor</TableHead>
                <TableHead>Usos / Limite</TableHead>
                <TableHead>Validade</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {coupons.map(c => (
                <TableRow key={c.id}>
                  <TableCell className="font-mono font-bold text-slate-900 dark:text-slate-50">{c.code}</TableCell>
                  <TableCell className="text-xs text-slate-500 dark:text-slate-400">{c.type}</TableCell>
                  <TableCell className="font-semibold text-slate-900 dark:text-slate-50">{c.type === 'PERCENTAGE' ? `${c.value}%` : c.type === 'FREE_SHIPPING' ? 'Frete Grátis' : `R$ ${c.value?.toFixed(2)}`}</TableCell>
                  <TableCell className="text-sm text-slate-600 dark:text-slate-400">{c.usesCount ?? 0} / {c.maxUses ?? '∞'}</TableCell>
                  <TableCell className="text-xs text-slate-500 dark:text-slate-400">{c.validUntil ? new Date(c.validUntil).toLocaleDateString('pt-BR') : 'Sem data'}</TableCell>
                  <TableCell>
                    <Badge className={c.isActive ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100' : 'bg-slate-100 text-slate-600 dark:text-slate-400'}>
                      {c.isActive ? 'Ativo' : 'Inativo'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button size="sm" variant="ghost" onClick={() => openEdit(c)}><Pencil className="h-4 w-4" /></Button>
                      <Button size="sm" variant="ghost" onClick={() => handleToggle(c.id)} className={c.isActive ? 'text-rose-400' : 'text-emerald-600'}>
                        {c.isActive ? <ToggleRight className="h-4 w-4" /> : <ToggleLeft className="h-4 w-4" />}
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{editing ? 'Editar Cupom' : 'Novo Cupom'}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Código *</label>
                <Input placeholder="PROMO10" className="uppercase" value={form.code} onChange={e => setForm(p => ({ ...p, code: e.target.value.toUpperCase() }))} />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Tipo *</label>
                <select className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm" value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>
                  <option value="PERCENTAGE">Percentual</option>
                  <option value="FIXED_AMOUNT">Valor Fixo</option>
                  <option value="FREE_SHIPPING">Frete Grátis</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Valor *</label>
                <Input type="number" step="0.01" placeholder="0" value={form.value} onChange={e => setForm(p => ({ ...p, value: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Pedido Mínimo (R$)</label>
                <Input type="number" step="0.01" placeholder="0.00" value={form.minOrderAmount} onChange={e => setForm(p => ({ ...p, minOrderAmount: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Limite de Usos</label>
                <Input type="number" placeholder="Ilimitado" value={form.maxUses} onChange={e => setForm(p => ({ ...p, maxUses: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Usos por Usuário</label>
                <Input type="number" placeholder="1" value={form.maxUsesPerUser} onChange={e => setForm(p => ({ ...p, maxUsesPerUser: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Válido a partir de</label>
                <Input type="datetime-local" value={form.validFrom} onChange={e => setForm(p => ({ ...p, validFrom: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Válido até</label>
                <Input type="datetime-local" value={form.validUntil} onChange={e => setForm(p => ({ ...p, validUntil: e.target.value }))} />
              </div>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="h-4 w-4 rounded border-slate-300" checked={form.isActive} onChange={e => setForm(p => ({ ...p, isActive: e.target.checked }))} />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Cupom ativo</span>
            </label>
            {error && <p className="text-sm text-rose-500 font-medium">{error}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button>
            <Button className="bg-slate-900 hover:bg-slate-800 text-slate-50" onClick={handleSave} disabled={!form.code || !form.value || saving}>
              {saving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Salvando...</> : 'Salvar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

const MOCK_COUPONS = [
  { id: 1, code: 'PROMO10', type: 'PERCENTAGE', value: 10, minOrderAmount: 100, maxUses: 500, usesCount: 42, maxUsesPerUser: 1, isActive: true, validFrom: '2025-01-01T00:00:00', validUntil: '2025-12-31T23:59:59' },
];