import { create } from 'zustand';
import api from '../api/axios';

const calculateTotals = (items) => {
  const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = items.reduce((acc, item) => acc + (item.subtotal || (item.unitPrice * item.quantity)), 0);
  return { itemCount, subtotal };
};

const useCart = create((set, get) => ({
  items: [],
  itemCount: 0,
  subtotal: 0,
  loading: false,

  fetchCart: async () => {
    set({ loading: true });
    try {
      // O interceptor já injeta o JWT se existir
      const { data } = await api.get('/api/cart');
      const { itemCount, subtotal } = calculateTotals(data);
      set({ items: data, itemCount, subtotal, loading: false });
    } catch (error) {
      console.error('Erro ao buscar carrinho', error);
      set({ loading: false });
    }
  },

  addItem: async (productId, quantity = 1) => {
    set({ loading: true });
    try {
      // Ao adicionar, se a API retornar o item atualizado, devemos mesclar na lista ou buscar o carrinho novamente.
      // Assumindo que a API retorna o CartItemResponse adicionado/atualizado.
      // O mais simples e seguro é disparar um fetchCart() em seguida para garantir sincronia
      await api.post('/api/cart/items', { productId, quantity });
      await get().fetchCart();
    } catch (error) {
      console.error('Erro ao adicionar item ao carrinho', error);
      set({ loading: false });
    }
  },

  removeItem: async (productId) => {
    set({ loading: true });
    try {
      await api.delete(`/api/cart/items/${productId}`);
      await get().fetchCart();
    } catch (error) {
      console.error('Erro ao remover item do carrinho', error);
      set({ loading: false });
    }
  },

  clearCart: () => {
    // Isso pode ser útil ao fazer logout ou após finalizar pedido
    set({ items: [], itemCount: 0, subtotal: 0, loading: false });
  }
}));

export default useCart;
