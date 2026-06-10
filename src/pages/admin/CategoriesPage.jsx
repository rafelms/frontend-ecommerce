import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Loader2, ChevronRight } from 'lucide-react';
import { adminCategoriesApi } from '../../api/endpoints/admin/categories';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/dialog';

const CategoryTree = ({ categories, onEdit, onDelete, level = 0 }) => (
  <div className={level > 0 ? 'ml-6 border-l border-slate-100 dark:border-slate-800 pl-4' : ''}>
    {categories.map(cat => (
      <div key={cat.id}>
        <div className="flex items-center justify-between py-3 hover:bg-slate-50 dark:bg-slate-950 px-3 rounded-lg group">
          <div className="flex items-center gap-2 text-sm">
            {level > 0 && <ChevronRight className="h-3 w-3 text-slate-300" />}
            <span className={`font-medium ${level === 0 ? 'text-slate-900 dark:text-slate-50' : 'text-slate-700 dark:text-slate-300'}`}>{cat.name}</span>
          </div>
          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button size="sm" variant="ghost" className="h-7 px-2" onClick={() => onEdit(cat)}>
              <Pencil className="h-3.5 w-3.5" />
            </Button>
            <Button size="sm" variant="ghost" className="h-7 px-2 text-rose-400 hover:text-rose-600" onClick={() => onDelete(cat.id)}>
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
        {cat.children?.length > 0 && (
          <CategoryTree categories={cat.children} onEdit={onEdit} onDelete={onDelete} level={level + 1} />
        )}
      </div>
    ))}
  </div>
);

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formName, setFormName] = useState('');
  const [formParentId, setFormParentId] = useState('');
  const [saving, setSaving] = useState(false);

  const flatCategories = [];
  const flatten = (cats, depth = 0) => cats.forEach(c => { flatCategories.push({ ...c, depth }); if (c.children) flatten(c.children, depth + 1); });

  const fetchCategories = () => {
    adminCategoriesApi.getAll()
      .then(res => setCategories(res.data))
      .catch(() => setCategories(MOCK_CATEGORIES))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCategories(); }, []);

  flatten(categories);

  const openCreate = () => { setEditing(null); setFormName(''); setFormParentId(''); setDialogOpen(true); };
  const openEdit = (cat) => { setEditing(cat); setFormName(cat.name); setFormParentId(''); setDialogOpen(true); };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = { name: formName, parentId: formParentId ? Number(formParentId) : null };
      if (editing) {
        await adminCategoriesApi.update(editing.id, payload);
      } else {
        await adminCategoriesApi.create(payload);
      }
      setDialogOpen(false);
      fetchCategories();
    } catch { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Tem certeza que deseja remover esta categoria?')) return;
    await adminCategoriesApi.delete(id).catch(() => {});
    fetchCategories();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">Categorias</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Gerencie a árvore de categorias</p>
        </div>
        <Button className="bg-slate-900 hover:bg-slate-800 text-slate-50" onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" /> Nova Categoria
        </Button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-6 text-slate-50">
        {loading ? (
          <div className="flex items-center justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-slate-400" /></div>
        ) : categories.length === 0 ? (
          <p className="text-slate-500 dark:text-slate-400 text-sm text-center py-10">Nenhuma categoria cadastrada.</p>
        ) : (
          <CategoryTree categories={categories} onEdit={openEdit} onDelete={handleDelete} />
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Editar Categoria' : 'Nova Categoria'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Nome *</label>
              <Input placeholder="Nome da categoria" value={formName} onChange={e => setFormName(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Categoria Pai (opcional)</label>
              <select className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm" value={formParentId} onChange={e => setFormParentId(e.target.value)}>
                <option value="">Nenhuma (raiz)</option>
                {flatCategories.map(c => (
                  <option key={c.id} value={c.id}>{'—'.repeat(c.depth)} {c.name}</option>
                ))}
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button>
            <Button className="bg-slate-900 hover:bg-slate-800 text-slate-50" onClick={handleSave} disabled={!formName || saving}>
              {saving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Salvando...</> : 'Salvar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

const MOCK_CATEGORIES = [
  { id: 1, name: 'Eletrônicos', slug: 'eletronicos', children: [{ id: 3, name: 'Smartphones', slug: 'smartphones', children: [] }] },
  { id: 2, name: 'Calçados', slug: 'calcados', children: [] },
];