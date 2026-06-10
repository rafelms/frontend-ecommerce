import { useEffect, useState } from 'react';
import { ShoppingCart, DollarSign, Users, ShoppingBag, TrendingUp, Clock, AlertCircle, WifiOff, RefreshCw } from 'lucide-react';
import { adminDashboardApi } from '../../api/endpoints/admin/dashboard';
import PageLoader from '../../components/shared/PageLoader';
import { Button } from '../../components/ui/button';

const MetricCard = ({ title, value, sub, icon: Icon, color = 'slate' }) => {
  const colors = {
    slate: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400',
    emerald: 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400',
    amber: 'bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400',
    rose: 'bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400',
    sky: 'bg-sky-50 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400',
  };
  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-6 flex items-start justify-between gap-4 text-slate-50">
      <div>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-2">{title}</p>
        <p className="text-2xl font-bold text-slate-900 dark:text-slate-50 leading-none">
          {value ?? <span className="text-slate-300 dark:text-slate-700">—</span>}
        </p>
        {sub && <p className="text-xs text-slate-400 mt-2">{sub}</p>}
      </div>
      <div className={`h-12 w-12 rounded-xl flex items-center justify-center flex-shrink-0 ${colors[color]}`}>
        <Icon className="h-6 w-6" />
      </div>
    </div>
  );
};

export default function DashboardPage() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(false);

  const fetchMetrics = () => {
    setLoading(true);
    setApiError(false);
    adminDashboardApi.get()
      .then(res => setMetrics(res.data))
      .catch(() => {
        setApiError(true);
        setMetrics(null);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchMetrics(); }, []);

  if (loading) return <PageLoader />;

  const m = metrics;

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">Dashboard</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Visão geral da operação em tempo real</p>
        </div>
        {apiError && (
          <Button
            variant="outline"
            size="sm"
            onClick={fetchMetrics}
            className="flex items-center gap-2 text-slate-600 dark:text-slate-400 shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Tentar novamente
          </Button>
        )}
      </div>

      {/* Banner de erro de API */}
      {apiError && (
        <div className="flex items-start gap-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4">
          <WifiOff className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">Não foi possível carregar os dados</p>
            <p className="text-xs text-amber-600 dark:text-amber-400 mt-0.5">
              Verifique se o backend está disponível em <span className="font-mono">localhost:8080</span>. Os valores abaixo não estão disponíveis.
            </p>
          </div>
        </div>
      )}

      {/* Pedidos */}
      <div>
        <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Pedidos</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          <MetricCard title="Total de Pedidos" value={m?.totalOrders} icon={ShoppingBag} color="slate" />
          <MetricCard title="Pedidos Hoje" value={m?.ordersToday} icon={TrendingUp} color="emerald" sub="Nas últimas 24h" />
          <MetricCard title="Pendentes" value={m?.pendingOrders} icon={Clock} color="amber" sub="Aguardando processamento" />
        </div>
      </div>

      {/* Receita */}
      <div>
        <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Receita</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <MetricCard
            title="Receita Total"
            value={m ? `R$ ${m.totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : undefined}
            icon={DollarSign}
            color="emerald"
          />
          <MetricCard
            title="Receita Hoje"
            value={m ? `R$ ${m.revenueToday.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : undefined}
            icon={DollarSign}
            color="sky"
            sub="Nas últimas 24h"
          />
        </div>
      </div>

      {/* Carrinhos */}
      <div>
        <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Carrinhos</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <MetricCard title="Carrinhos Ativos" value={m?.activeCartsCount} icon={ShoppingCart} color="sky" />
          <MetricCard title="Itens em Carrinhos" value={m?.itemsInCarts} icon={ShoppingBag} color="slate" />
          <MetricCard title="Carrinhos Abandonados" value={m?.abandonedCartsCount} icon={AlertCircle} color="rose" />
        </div>
      </div>

      {/* Clientes */}
      <div>
        <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Clientes</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <MetricCard title="Total de Clientes" value={m?.totalCustomers} icon={Users} color="slate" />
          <MetricCard title="Novos Hoje" value={m?.newCustomersToday} icon={Users} color="emerald" sub="Nas últimas 24h" />
        </div>
      </div>
    </div>
  );
}