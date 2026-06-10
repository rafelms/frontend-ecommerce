import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '../../lib/utils';

export default function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i);
  
  // Máximo de 5 páginas visíveis ao redor da atual
  const getVisiblePages = () => {
    if (totalPages <= 5) return pages;
    const start = Math.max(0, page - 2);
    const end = Math.min(totalPages, start + 5);
    return pages.slice(start, end);
  };

  return (
    <div className="flex items-center justify-center gap-2 mt-8">
      <Button 
        variant="outline" 
        size="icon" 
        onClick={() => onPageChange(page - 1)} 
        disabled={page === 0}
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>

      {getVisiblePages().map((p) => (
        <Button
          key={p}
          variant={p === page ? 'default' : 'outline'}
          size="icon"
          onClick={() => onPageChange(p)}
          className={cn(p === page && 'bg-slate-900 hover:bg-slate-800')}
        >
          {p + 1}
        </Button>
      ))}

      <Button 
        variant="outline" 
        size="icon" 
        onClick={() => onPageChange(page + 1)} 
        disabled={page >= totalPages - 1}
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}
