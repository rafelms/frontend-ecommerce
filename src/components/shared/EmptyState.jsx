import { ShoppingBag, Inbox, Users, PackageSearch, FileSearch, Tag } from 'lucide-react';
import { Button } from '../ui/button';
import { Link } from 'react-router-dom';

const ICONS = {
  products: ShoppingBag,
  orders: PackageSearch,
  users: Users,
  search: FileSearch,
  coupons: Tag,
  default: Inbox,
};

export default function EmptyState({ 
  icon = 'default',
  title = 'Nada por aqui',
  description = 'Nenhum item encontrado.',
  actionLabel,
  actionHref,
  onAction,
}) {
  const Icon = ICONS[icon] || ICONS.default;

  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="h-20 w-20 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-6">
        <Icon className="h-10 w-10 text-slate-300 dark:text-slate-600" />
      </div>
      <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-2">{title}</h3>
      <p className="text-sm text-slate-400 max-w-xs mb-6">{description}</p>
      {actionLabel && actionHref && (
        <Button asChild variant="outline">
          <Link to={actionHref}>{actionLabel}</Link>
        </Button>
      )}
      {actionLabel && onAction && !actionHref && (
        <Button variant="outline" onClick={onAction}>{actionLabel}</Button>
      )}
    </div>
  );
}
