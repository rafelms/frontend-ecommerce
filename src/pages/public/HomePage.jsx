import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Zap, ShieldCheck, Truck } from 'lucide-react';
import api from '../../api/axios';
import ProductCard from '../../components/product/ProductCard';
import ProductCarousel from '../../components/product/ProductCarousel';
import { Button } from '../../components/ui/button';

export default function HomePage() {
  const [newestProducts, setNewestProducts] = useState([]);
  const [onSaleProducts, setOnSaleProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        setLoading(true);
        // Tentar buscar da API real
        const [newestRes, saleRes] = await Promise.all([
          api.get('/api/products?sortBy=newest&size=8').catch(() => ({ data: { content: mockProducts } })),
          api.get('/api/products/on-sale?size=4').catch(() => ({ data: { content: mockSaleProducts } }))
        ]);
        
        setNewestProducts(newestRes.data.content || []);
        setOnSaleProducts(saleRes.data.content || []);
      } catch (error) {
        console.error("Erro ao carregar dados da home", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  return (
    <div className="flex flex-col gap-16 pb-16">
      {/* Hero Section */}
      <section className="bg-slate-50 dark:bg-slate-950 pt-16 pb-20 px-4">
        <div className="container mx-auto max-w-6xl grid md:grid-cols-2 gap-8 items-center">
          <div className="space-y-6">
            <span className="inline-block py-1 px-3 rounded-full bg-slate-200/50 text-slate-600 dark:text-slate-400 text-sm font-medium">
              Nova Coleção 2026
            </span>
            <h1 className="text-4xl md:text-6xl font-bold text-slate-900 dark:text-slate-50 leading-tight tracking-tight">
              Design minimalista,<br />
              <span className="text-slate-500 dark:text-slate-400">conforto máximo.</span>
            </h1>
            <p className="text-lg text-slate-600 dark:text-slate-400 max-w-md leading-relaxed">
              Descubra nossa nova linha de produtos desenhada para o seu dia a dia. Elegância sem esforço.
            </p>
            <div className="flex gap-4 pt-4">
              <Button size="lg" className="bg-slate-900 hover:bg-slate-800 text-slate-50 rounded-full px-8" asChild>
                <Link to="/produtos">Comprar Agora</Link>
              </Button>
              <Button size="lg" variant="outline" className="rounded-full px-8" asChild>
                <Link to="/produtos?onSale=true">Ver Ofertas</Link>
              </Button>
            </div>
          </div>
          <div className="relative aspect-square md:aspect-[4/3] rounded-3xl overflow-hidden bg-slate-200">
            <img 
              src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&q=80&w=1200" 
              alt="Nova Coleção" 
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto max-w-6xl px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-8 border-y border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 dark:text-slate-300">
              <Truck className="h-6 w-6" />
            </div>
            <div>
              <h4 className="font-semibold text-slate-900 dark:text-slate-50">Frete Grátis</h4>
              <p className="text-sm text-slate-500 dark:text-slate-400">Nas compras acima de R$ 200</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 dark:text-slate-300">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h4 className="font-semibold text-slate-900 dark:text-slate-50">Compra Segura</h4>
              <p className="text-sm text-slate-500 dark:text-slate-400">Pagamento 100% protegido</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 dark:text-slate-300">
              <Zap className="h-6 w-6" />
            </div>
            <div>
              <h4 className="font-semibold text-slate-900 dark:text-slate-50">Entrega Expressa</h4>
              <p className="text-sm text-slate-500 dark:text-slate-400">Receba em até 2 dias úteis</p>
            </div>
          </div>
        </div>
      </section>

      {/* Ofertas */}
      <section className="container mx-auto max-w-6xl px-4">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight mb-2">Ofertas Imperdíveis</h2>
            <p className="text-slate-500 dark:text-slate-400">Produtos selecionados com descontos especiais</p>
          </div>
          <Link to="/produtos?onSale=true" className="hidden md:flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:text-slate-50 transition-colors">
            Ver todas <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(n => (
              <div key={n} className="h-80 bg-slate-100 animate-pulse rounded-xl" />
            ))}
          </div>
        ) : (
          <ProductCarousel products={onSaleProducts} />
        )}
      </section>

      {/* Categorias */}
      <section className="bg-slate-50 dark:bg-slate-950 py-16">
        <div className="container mx-auto max-w-6xl px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight mb-8 text-center">Navegue por Categoria</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {['Calçados', 'Vestuário', 'Acessórios', 'Eletrônicos'].map((cat, i) => (
              <Link key={cat} to={`/produtos?category=${cat.toLowerCase()}`} className="group relative h-40 rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center justify-center p-6 hover:shadow-md transition-all text-slate-50">
                <span className="relative z-10 text-lg font-medium text-slate-800 dark:text-slate-200 group-hover:scale-105 transition-transform">{cat}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Destaques (Newest) */}
      <section className="container mx-auto max-w-6xl px-4">
        <div className="mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight mb-2">Novidades</h2>
          <p className="text-slate-500 dark:text-slate-400">Os últimos lançamentos da nossa loja</p>
        </div>
        
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
             {[1, 2, 3, 4, 5, 6, 7, 8].map(n => (
              <div key={n} className="h-80 bg-slate-100 animate-pulse rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {newestProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
        
        <div className="mt-10 flex justify-center">
          <Button size="lg" variant="outline" className="rounded-full px-8" asChild>
            <Link to="/produtos">Carregar mais produtos</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}

// Mocks simples para garantir que a interface renderize mesmo sem o backend ativo 100%
const mockSaleProducts = [
  { id: 1, name: "Tênis Runner Pro", slug: "tenis-runner-pro", price: 299.90, promotionalPrice: 249.90, categoryName: "Calçados" },
  { id: 2, name: "Jaqueta Corta Vento", slug: "jaqueta-corta-vento", price: 199.90, promotionalPrice: 159.90, categoryName: "Vestuário" },
  { id: 3, name: "Mochila Executiva", slug: "mochila-executiva", price: 349.90, promotionalPrice: 289.90, categoryName: "Acessórios" },
  { id: 4, name: "Smartwatch Elite", slug: "smartwatch-elite", price: 899.90, promotionalPrice: 749.90, categoryName: "Eletrônicos" },
];

const mockProducts = [
  ...mockSaleProducts,
  { id: 5, name: "Camiseta Básica Algodão", slug: "camiseta-basica", price: 89.90, promotionalPrice: null, categoryName: "Vestuário" },
  { id: 6, name: "Calça Moletom Comfort", slug: "calca-moletom", price: 149.90, promotionalPrice: null, categoryName: "Vestuário" },
  { id: 7, name: "Tênis Casual Canvas", slug: "tenis-casual", price: 229.90, promotionalPrice: null, categoryName: "Calçados" },
  { id: 8, name: "Fone Bluetooth Fit", slug: "fone-fit", price: 199.90, promotionalPrice: null, categoryName: "Eletrônicos" },
];