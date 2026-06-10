import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Lock, Mail, Loader2, AlertCircle } from 'lucide-react';

import api from '../../api/axios';
import useAuth from '../../hooks/useAuth';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';

const loginSchema = z.object({
  email: z.string().email('Insira um e-mail válido.'),
  password: z.string().min(1, 'A senha é obrigatória.'),
});

export default function LoginPage() {
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const { register, handleSubmit, formState: { errors }, setValue } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data) => {
    setIsLoading(true);
    setError('');
    try {
      // Chamada real para o backend
      const response = await api.post('/api/auth/login', data);
      login(response.data);
      
      // Se veio de uma rota protegida, volta para ela, senão vai para Home
      const from = location.state?.from?.pathname || '/';
      navigate(from, { replace: true });
    } catch (err) {
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError('Falha ao conectar com o servidor. Verifique suas credenciais e tente novamente.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50/50">
      <div className="w-full max-w-md space-y-8 bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm text-slate-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Acesse sua conta
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Ainda não tem conta?{' '}
            <Link to="/cadastro" className="font-medium text-slate-900 dark:text-slate-50 hover:underline">
              Cadastre-se gratuitamente
            </Link>
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 flex items-start gap-3 text-rose-600 text-sm">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1" htmlFor="email">
                E-mail
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-slate-400" />
                </div>
                <Input
                  id="email"
                  type="email"
                  placeholder="voce@exemplo.com"
                  className={`pl-10 ${errors.email ? 'border-rose-300 focus-visible:ring-rose-300' : ''}`}
                  {...register('email')}
                />
              </div>
              {errors.email && <p className="mt-1 text-xs text-rose-500">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1" htmlFor="password">
                Senha
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-slate-400" />
                </div>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  className={`pl-10 ${errors.password ? 'border-rose-300 focus-visible:ring-rose-300' : ''}`}
                  {...register('password')}
                />
              </div>
              {errors.password && <p className="mt-1 text-xs text-rose-500">{errors.password.message}</p>}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                className="h-4 w-4 rounded border-slate-300 text-slate-900 dark:text-slate-50 focus:ring-slate-900"
              />
              <label htmlFor="remember-me" className="ml-2 block text-sm text-slate-600 dark:text-slate-400">
                Lembrar de mim
              </label>
            </div>

            <div className="text-sm">
              <a href="#" className="font-medium text-slate-900 dark:text-slate-50 hover:underline">
                Esqueceu a senha?
              </a>
            </div>
          </div>

          <Button type="submit" className="w-full bg-slate-900 hover:bg-slate-800 text-slate-50" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Entrando...
              </>
            ) : (
              'Entrar na conta'
            )}
          </Button>

          {/* Mocks de Login (Desenvolvimento) */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2">
            <p className="text-xs text-center text-slate-500 dark:text-slate-400 mb-1">Acesso rápido (Desenvolvimento)</p>
            <div className="grid grid-cols-2 gap-2">
              <Button 
                type="button" 
                variant="outline" 
                className="text-xs h-9 bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-700"
                onClick={() => {
                  setValue('email', 'teste@gmail.com');
                  setValue('password', '12345678');
                  handleSubmit(onSubmit)();
                }}
              >
                Logar Cliente
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                className="text-xs h-9 bg-indigo-50 hover:bg-indigo-100 border-indigo-200 text-indigo-700"
                onClick={() => {
                  setValue('email', 'admin@ecommerce.com');
                  setValue('password', 'admin123');
                  handleSubmit(onSubmit)();
                }}
              >
                Logar Admin
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}