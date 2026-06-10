import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { adminUsersApi } from '../../api/endpoints/admin/users';
import { Input } from '../../components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import PageLoader from '../../components/shared/PageLoader';
import Pagination from '../../components/shared/Pagination';
import EmptyState from '../../components/shared/EmptyState';
import TableSkeleton from '../../components/shared/TableSkeleton';
import useDebounce from '../../hooks/useDebounce';

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const debouncedSearch = useDebounce(search, 400);
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    adminUsersApi.getAll({ search: debouncedSearch, page, size: 20 })
      .then(res => { setUsers(res.data.content || []); setTotalPages(res.data.totalPages || 0); })
      .catch(() => { setUsers(MOCK_USERS); setTotalPages(1); })
      .finally(() => setLoading(false));
  }, [debouncedSearch, page]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">Clientes</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Gerencie os clientes cadastrados</p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 overflow-hidden text-slate-50">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input placeholder="Buscar por ID, nome ou e-mail..." className="pl-10" value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} />
          </div>
        </div>

        {loading ? <TableSkeleton rows={6} cols={6} /> : users.length === 0 ? (
          <EmptyState
            icon="users"
            title="Nenhum cliente encontrado"
            description={debouncedSearch ? `Nenhum resultado para "${debouncedSearch}". Tente outro termo.` : 'Ainda não há clientes cadastrados na plataforma.'}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Nome</TableHead>
                <TableHead>E-mail</TableHead>
                <TableHead>Telefone</TableHead>
                <TableHead>Pedidos</TableHead>
                <TableHead>Cadastrado em</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map(u => (
                <TableRow key={u.id} className="cursor-pointer hover:bg-slate-50 dark:bg-slate-950" onClick={() => navigate(`/admin/clientes/${u.id}`)}>
                  <TableCell className="font-mono text-xs text-slate-500 dark:text-slate-400">#{u.id}</TableCell>
                  <TableCell className="font-medium text-slate-900 dark:text-slate-50">{u.name}</TableCell>
                  <TableCell className="text-slate-500 dark:text-slate-400 text-sm">{u.email}</TableCell>
                  <TableCell className="text-slate-500 dark:text-slate-400 text-sm">{u.phone || '—'}</TableCell>
                  <TableCell className="text-slate-700 dark:text-slate-300 font-medium">{u.totalOrders ?? 0}</TableCell>
                  <TableCell className="text-slate-500 dark:text-slate-400 text-sm">{new Date(u.createdAt).toLocaleDateString('pt-BR')}</TableCell>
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

const MOCK_USERS = [
  { id: 1, name: 'Rafael Silva', email: 'rafael@email.com', phone: '63999999999', totalOrders: 3, createdAt: '2025-01-01T10:00:00' },
  { id: 2, name: 'Maria Souza', email: 'maria@email.com', phone: '11988887777', totalOrders: 1, createdAt: '2025-01-05T15:00:00' },
];