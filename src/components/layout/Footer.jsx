import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-700 mt-auto">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">SoftBuy</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Sua loja de produtos com design refinado, limpo e direto ao ponto. 
              Qualidade e conforto para você.
            </p>
          </div>
          
          <div>
            <h4 className="font-medium text-slate-800 dark:text-slate-200 mb-4">Departamentos</h4>
            <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
              <li><Link to="/produtos" className="hover:text-slate-800 dark:text-slate-200 transition-colors">Novidades</Link></li>
              <li><Link to="/produtos" className="hover:text-slate-800 dark:text-slate-200 transition-colors">Eletrônicos</Link></li>
              <li><Link to="/produtos" className="hover:text-slate-800 dark:text-slate-200 transition-colors">Casa e Decoração</Link></li>
              <li><Link to="/produtos" className="hover:text-slate-800 dark:text-slate-200 transition-colors">Promoções</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-medium text-slate-800 dark:text-slate-200 mb-4">Minha Conta</h4>
            <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
              <li><Link to="/minha-conta" className="hover:text-slate-800 dark:text-slate-200 transition-colors">Perfil</Link></li>
              <li><Link to="/meus-pedidos" className="hover:text-slate-800 dark:text-slate-200 transition-colors">Meus Pedidos</Link></li>
              <li><Link to="/minha-conta" className="hover:text-slate-800 dark:text-slate-200 transition-colors">Endereços</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-medium text-slate-800 dark:text-slate-200 mb-4">Atendimento</h4>
            <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
              <li>Central de Ajuda</li>
              <li>Políticas de Privacidade</li>
              <li>Termos de Uso</li>
              <li>contato@softbuy.com</li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-slate-200 dark:border-slate-700 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between text-sm text-slate-400">
          <p>© {new Date().getFullYear()} SoftBuy. Todos os direitos reservados.</p>
          <div className="flex gap-4 mt-4 md:mt-0">
            <span>Pagamento Seguro</span>
            <span>Entrega Expressa</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
