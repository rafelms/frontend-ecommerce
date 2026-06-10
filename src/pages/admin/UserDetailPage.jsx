import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { adminUsersApi } from '../../api/endpoints/admin/users';
import { Button } from '../../components/ui/button';
import PageLoader from '../../components/shared/PageLoader';

export default function UserDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminUsersApi.getById(id)
      .then(res => setUser(res.data))
      .catch(() => setUser(MOCK_USER))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <PageLoader />;
  if (!user) return <div className="text-slate-500 dark:text-slate-400">Usuário não encontrado.</div>;

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} aria-label="Voltar"><ArrowLeft className="h-5 w-5" /></Button>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">Cliente #{user.id}</h1>
      </div>
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-6 space-y-4 text-slate-50">
        <h2 className="font-semibold text-slate-900 dark:text-slate-50">Informações do Cliente</h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><p className="text-slate-400 mb-1">Nome</p><p className="font-medium text-slate-900 dark:text-slate-50">{user.name}</p></div>
          <div><p className="text-slate-400 mb-1">E-mail</p><p className="font-medium text-slate-900 dark:text-slate-50">{user.email}</p></div>
          <div><p className="text-slate-400 mb-1">Telefone</p><p className="font-medium text-slate-900 dark:text-slate-50">{user.phone || '—'}</p></div>
          <div><p className="text-slate-400 mb-1">Role</p><p className="font-medium text-slate-900 dark:text-slate-50">{user.role}</p></div>
          <div><p className="text-slate-400 mb-1">Total de Pedidos</p><p className="font-medium text-slate-900 dark:text-slate-50">{user.totalOrders ?? 0}</p></div>
          <div><p className="text-slate-400 mb-1">Cadastrado em</p><p className="font-medium text-slate-900 dark:text-slate-50">{new Date(user.createdAt).toLocaleDateString('pt-BR')}</p></div>
        </div>
      </div>
    </div>
  );
}

const MOCK_USER = { id: 1, name: 'Rafael Silva', email: 'rafael@email.com', phone: '63999999999', role: 'CUSTOMER', totalOrders: 3, createdAt: '2025-01-01T10:00:00' };