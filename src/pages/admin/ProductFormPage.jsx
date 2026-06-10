import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Plus, Trash2, Loader2, ArrowLeft } from 'lucide-react';
import { adminProductsApi } from '../../api/endpoints/admin/products';
import { adminCategoriesApi } from '../../api/endpoints/admin/categories';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';

const schema = z.object({
  name: z.string().min(3, 'Nome deve ter ao menos 3 caracteres.'),
  categoryId: z.string().min(1, 'Selecione uma categoria.'),
  description: z.string().min(10, 'Descrição muito curta.'),
  price: z.string().min(1, 'Preço é obrigatório.'),
  promotionalPrice: z.string().optional(),
  sku: z.string().min(1, 'SKU é obrigatório.'),
  stockQuantity: z.string().min(1, 'Estoque é obrigatório.'),
  isActive: z.boolean(),
});

export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [imageUrls, setImageUrls] = useState(['']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { isActive: true }
  });

  useEffect(() => {
    adminCategoriesApi.getAll()
      .then(res => setCategories(res.data))
      .catch(() => setCategories([]));

    if (isEdit) {
      // Carregar produto existente (via admin endpoint, não por slug)
      // O admin endpoint de GET por ID não está no spec diretamente, usaremos o getAll com filtro por ID ou o endpoint público
      // Para agora, deixamos como stub
    }
  }, [id]);

  const handleAddImageUrl = () => setImageUrls(prev => [...prev, '']);
  const handleRemoveImageUrl = (i) => setImageUrls(prev => prev.filter((_, idx) => idx !== i));
  const handleImageUrlChange = (i, val) => setImageUrls(prev => prev.map((u, idx) => idx === i ? val : u));

  const onSubmit = async (data) => {
    setLoading(true);
    setError('');
    try {
      const payload = {
        name: data.name,
        categoryId: Number(data.categoryId),
        description: data.description,
        price: Number(data.price),
        promotionalPrice: data.promotionalPrice ? Number(data.promotionalPrice) : null,
        sku: data.sku,
        stockQuantity: Number(data.stockQuantity),
        isActive: data.isActive,
        imageUrls: imageUrls.filter(u => u.trim() !== ''),
      };

      if (isEdit) {
        await adminProductsApi.update(id, payload);
      } else {
        await adminProductsApi.create(payload);
      }
      navigate('/admin/produtos');
    } catch (err) {
      setError(err.response?.data?.message || 'Erro ao salvar produto. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const fieldClass = (err) => `border ${err ? 'border-rose-300 focus-visible:ring-rose-300' : 'border-slate-200 dark:border-slate-700'}`;

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} aria-label="Voltar">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">{isEdit ? 'Editar Produto' : 'Novo Produto'}</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{isEdit ? 'Atualize os dados do produto' : 'Preencha os dados do novo produto'}</p>
        </div>
      </div>

      {error && <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 text-sm">{error}</div>}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Dados Básicos */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-6 space-y-5 text-slate-50">
          <h2 className="font-semibold text-slate-900 dark:text-slate-50">Dados do Produto</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Nome *</label>
              <Input placeholder="Nome do produto" className={fieldClass(errors.name)} {...register('name')} />
              {errors.name && <p className="mt-1 text-xs text-rose-500">{errors.name.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Categoria *</label>
              <select
                className={`w-full h-10 rounded-lg px-3 text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-300 ${fieldClass(errors.categoryId)}`}
                {...register('categoryId')}
              >
                <option value="">Selecione...</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              {errors.categoryId && <p className="mt-1 text-xs text-rose-500">{errors.categoryId.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">SKU *</label>
            <Input placeholder="ex: TEN-001" className={fieldClass(errors.sku)} {...register('sku')} />
            {errors.sku && <p className="mt-1 text-xs text-rose-500">{errors.sku.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Descrição *</label>
            <textarea
              rows={4}
              placeholder="Descrição detalhada do produto..."
              className={`w-full rounded-lg px-3 py-2 text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-300 resize-none ${fieldClass(errors.description)}`}
              {...register('description')}
            />
            {errors.description && <p className="mt-1 text-xs text-rose-500">{errors.description.message}</p>}
          </div>
        </div>

        {/* Preços e Estoque */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-6 space-y-5 text-slate-50">
          <h2 className="font-semibold text-slate-900 dark:text-slate-50">Preço e Estoque</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Preço (R$) *</label>
              <Input type="number" step="0.01" placeholder="0.00" className={fieldClass(errors.price)} {...register('price')} />
              {errors.price && <p className="mt-1 text-xs text-rose-500">{errors.price.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Preço Promocional (R$)</label>
              <Input type="number" step="0.01" placeholder="0.00" {...register('promotionalPrice')} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Estoque *</label>
              <Input type="number" placeholder="0" className={fieldClass(errors.stockQuantity)} {...register('stockQuantity')} />
              {errors.stockQuantity && <p className="mt-1 text-xs text-rose-500">{errors.stockQuantity.message}</p>}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <input id="isActive" type="checkbox" className="h-4 w-4 rounded border-slate-300" {...register('isActive')} />
            <label htmlFor="isActive" className="text-sm font-medium text-slate-700 dark:text-slate-300">Produto ativo (visível na loja)</label>
          </div>
        </div>

        {/* URLs das Imagens */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-6 space-y-4 text-slate-50">
          <h2 className="font-semibold text-slate-900 dark:text-slate-50">Imagens</h2>
          <p className="text-xs text-slate-400">A primeira URL será a imagem principal do produto.</p>

          <div className="space-y-3">
            {imageUrls.map((url, i) => (
              <div key={i} className="flex gap-2">
                <Input
                  placeholder={`URL da imagem ${i + 1}`}
                  value={url}
                  onChange={(e) => handleImageUrlChange(i, e.target.value)}
                />
                {url && (
                  <div className="h-10 w-10 border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden flex-shrink-0">
                    <img src={url} alt="Preview" className="w-full h-full object-cover" onError={(e) => e.target.style.display = 'none'} />
                  </div>
                )}
                {imageUrls.length > 1 && (
                  <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveImageUrl(i)} className="text-rose-400 hover:text-rose-600" aria-label="Remover imagem">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
          </div>
          <Button type="button" variant="outline" size="sm" onClick={handleAddImageUrl}>
            <Plus className="mr-2 h-4 w-4" /> Adicionar imagem
          </Button>
        </div>

        {/* Ações */}
        <div className="flex gap-4 justify-end">
          <Button type="button" variant="outline" onClick={() => navigate('/admin/produtos')}>Cancelar</Button>
          <Button type="submit" className="bg-slate-900 hover:bg-slate-800 min-w-[140px] text-slate-50" disabled={loading}>
            {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Salvando...</> : (isEdit ? 'Salvar Alterações' : 'Criar Produto')}
          </Button>
        </div>
      </form>
    </div>
  );
}