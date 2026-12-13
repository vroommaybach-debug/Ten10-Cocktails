import {create} from 'zustand';
import {persist, createJSONStorage} from 'zustand/middleware';

export interface CartItem {
  id: string;
  name: string;
  category: string;
  unitLabel: string;
  priceNgn: number;
  quantity: number;
  image?: string;
}

export interface CartTotals {
  count: number;
  subtotalNgn: number;
}

export function computeCartTotals(items: CartItem[]): CartTotals {
  return items.reduce<CartTotals>(
    (acc, item) => {
      const safeQty = Math.max(0, Math.floor(item.quantity));
      const safePrice = Math.max(0, item.priceNgn);
      return {
        count: acc.count + safeQty,
        subtotalNgn: acc.subtotalNgn + safeQty * safePrice,
      };
    },
    {count: 0, subtotalNgn: 0}
  );
}

interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void;
  removeItem: (id: string) => void;
  setQuantity: (id: string, quantity: number) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item, quantity = 1) =>
        set((state) => {
          const qtyToAdd = Math.max(1, Math.floor(quantity));
          const existing = state.items.find((entry) => entry.id === item.id);
          if (existing) {
            return {
              items: state.items.map((entry) =>
                entry.id === item.id
                  ? {...entry, quantity: entry.quantity + qtyToAdd}
                  : entry
              ),
            };
          }
          return {
            items: [...state.items, {...item, quantity: qtyToAdd}],
          };
        }),
      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((entry) => entry.id !== id),
        })),
      setQuantity: (id, quantity) =>
        set((state) => {
          const nextQty = Math.floor(quantity);
          if (nextQty <= 0) {
            return {
              items: state.items.filter((entry) => entry.id !== id),
            };
          }
          return {
            items: state.items.map((entry) =>
              entry.id === id ? {...entry, quantity: nextQty} : entry
            ),
          };
        }),
      clear: () => set({items: []}),
    }),
    {
      name: 'ten-ten-cocktails-cart',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({items: state.items}),
    }
  )
);
