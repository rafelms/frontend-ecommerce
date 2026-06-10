import { Loader2 } from 'lucide-react';

export default function PageLoader() {
  return (
    <div className="flex-1 flex items-center justify-center min-h-[400px]">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
        <p className="text-sm text-slate-400">Carregando...</p>
      </div>
    </div>
  );
}
