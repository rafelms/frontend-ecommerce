import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingCart, Truck, Package, ShieldCheck, ChevronRight, Minus, Plus } from 'lucide-react';
import api from '../../api/axios';
import useCart from '../../hooks/useCart';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(null);
  const [cep, setCep] = useState('');
  const [frete, setFrete] = useState(null);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const response = await api.get(`/api/products/${slug}`);
        setProduct(response.data);
        const primary = response.data.images?.find(img => img.isPrimary) || response.data.images?.[0];
        setSelectedImage(primary?.url);
      } catch (error) {
        // Mock fallback em caso de erro na API
        const mockData = {
          id: 1, name: "Tênis Runner Pro", slug: "tenis-runner-pro", description: "O Tênis Runner Pro oferece conforto absoluto para suas corridas diárias com tecnologia de amortecimento responsivo e cabedal respirável.", price: 299.90, promotionalPrice: 249.90, sku: "TEN-001", availableStock: 15, category: { name: "Calçados" },
          images: [{ id: 1, url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=800", isPrimary: true }]
        };
        setProduct(mockData);
        setSelectedImage(mockData.images[0].url);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [slug]);

  const handleAddToCart = () => {
    if (product) addItem(product.id, quantity);
  };

  const calcularFrete = async () => {
    if (cep.length === 8 && product) {
      try {
        const currentPrice = product.promotionalPrice || product.price;
        const res = await api.get(`/api/shipping/quote?cep=${cep}&subtotal=${currentPrice * quantity}`);
        setFrete(res.data);
      } catch {
        // Mock
        setFrete({ cost: 35.00, estimatedDays: 10, freeShipping: false });
      }
    }
  };

  if (loading) return <div className="flex-1 flex items-center justify-center min-h-[500px]">Carregando produto...</div>;
  if (!product) return <div className="flex-1 flex items-center justify-center min-h-[500px]">Produto não encontrado.</div>;

  const hasDiscount = product.promotionalPrice && product.promotionalPrice < product.price;
  const currentPrice = hasDiscount ? product.promotionalPrice : product.price;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center text-sm text-slate-500 dark:text-slate-400 mb-8">
        <Link to="/" className="hover:text-slate-900 dark:text-slate-50">Home</Link>
        <ChevronRight className="h-4 w-4 mx-2" />
        <Link to="/produtos" className="hover:text-slate-900 dark:text-slate-50">Produtos</Link>
        <ChevronRight className="h-4 w-4 mx-2" />
        <span className="text-slate-900 dark:text-slate-50 font-medium">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Galeria */}
        <div className="flex flex-col gap-4">
          <div className="aspect-square bg-slate-50 dark:bg-slate-950 rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-800 flex items-center justify-center p-8">
            {selectedImage ? (
              <img src={selectedImage} alt={product.name} className="w-full h-full object-contain mix-blend-multiply" />
            ) : (
              <span className="text-slate-300">Sem Imagem</span>
            )}
          </div>
          {product.images?.length > 1 && (
            <div className="flex gap-4 overflow-x-auto pb-2">
              {product.images.map(img => (
                <button 
                  key={img.id} 
                  onClick={() => setSelectedImage(img.url)}
                  className={`h-20 w-20 flex-shrink-0 rounded-xl border-2 overflow-hidden bg-slate-50 dark:bg-slate-950 ${selectedImage === img.url ? 'border-slate-800' : 'border-transparent'}`}
                >
                  <img src={img.url} alt="Miniatura" className="w-full h-full object-cover mix-blend-multiply" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Informações */}
        <div className="flex flex-col">
          <span className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-2">{product.category?.name}</span>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50 mb-2">{product.name}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">SKU: {product.sku}</p>

          <div className="mb-8">
            {hasDiscount && (
              <span className="text-lg text-slate-400 line-through block">R$ {product.price.toFixed(2)}</span>
            )}
            <span className="text-4xl font-bold text-slate-900 dark:text-slate-50">R$ {currentPrice.toFixed(2)}</span>
          </div>

          {/* Adicionar ao Carrinho */}
          <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 mb-8 space-y-6">
            <div>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">Quantidade</p>
              <div className="flex items-center">
                <button 
                  className="h-10 w-10 rounded-l-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-center text-slate-600 dark:text-slate-400 hover:bg-slate-100 text-slate-50"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  <Minus className="h-4 w-4" />
                </button>
                <div className="h-10 w-12 border-y border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-center font-medium text-slate-900 dark:text-slate-50">
                  {quantity}
                </div>
                <button 
                  className="h-10 w-10 rounded-r-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-center text-slate-600 dark:text-slate-400 hover:bg-slate-100 text-slate-50"
                  onClick={() => setQuantity(Math.min(product.availableStock, quantity + 1))}
                >
                  <Plus className="h-4 w-4" />
                </button>
                <span className="ml-4 text-sm text-slate-500 dark:text-slate-400">{product.availableStock} disponíveis</span>
              </div>
            </div>

            <Button size="lg" className="w-full bg-slate-900 hover:bg-slate-800 text-base text-slate-50" onClick={handleAddToCart}>
              <ShoppingCart className="mr-2 h-5 w-5" />
              Adicionar ao Carrinho
            </Button>
          </div>

          {/* Frete */}
          <div className="mb-8">
            <h3 className="text-sm font-medium text-slate-900 dark:text-slate-50 mb-3 flex items-center"><Truck className="mr-2 h-4 w-4" /> Calcular Frete e Prazo</h3>
            <div className="flex gap-2">
              <Input 
                placeholder="00000-000" 
                className="max-w-[200px]" 
                value={cep} 
                onChange={(e) => setCep(e.target.value.replace(/\D/g, ''))}
                maxLength={8}
              />
              <Button variant="outline" onClick={calcularFrete}>Calcular</Button>
            </div>
            {frete && (
              <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-950 rounded-lg text-sm flex justify-between items-center border border-slate-100 dark:border-slate-800">
                <div>
                  <p className="font-medium text-slate-900 dark:text-slate-50">Transportadora</p>
                  <p className="text-slate-500 dark:text-slate-400">Receba em até {frete.estimatedDays} dias úteis</p>
                </div>
                <span className="font-bold text-slate-900 dark:text-slate-50">{frete.freeShipping || frete.cost === 0 ? 'Grátis' : `R$ ${frete.cost.toFixed(2)}`}</span>
              </div>
            )}
          </div>

          {/* Descrição */}
          <div className="border-t border-slate-100 dark:border-slate-800 pt-8 mt-auto">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50 mb-4 flex items-center"><Package className="mr-2 h-5 w-5" /> Descrição do Produto</h3>
            <div className="prose prose-slate prose-sm max-w-none text-slate-600 dark:text-slate-400">
              <p>{product.description}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}