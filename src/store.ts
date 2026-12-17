import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { Dispatch, SetStateAction } from 'react';

export type Line = { id: string; size: number; color: string; qty: number };
export type Order = { code: string; lines: Line[]; subtotal: number; discount: number; shipping: number; total: number; coupon: string; method: string; address: string; date: string };
type CommerceState = {
  bag: Line[];
  wish: string[];
  coupon: string;
  order: Order | null;
  setBag: Dispatch<SetStateAction<Line[]>>;
  setWish: Dispatch<SetStateAction<string[]>>;
  setCoupon: (coupon: string) => void;
  setOrder: (order: Order | null) => void;
};

export const useCommerce = create<CommerceState>()(persist((set) => ({
  bag: [], wish: [], coupon: '', order: null,
  setBag: (value) => set((state) => ({ bag: typeof value === 'function' ? value(state.bag) : value })),
  setWish: (value) => set((state) => ({ wish: typeof value === 'function' ? value(state.wish) : value })),
  setCoupon: (coupon) => set({ coupon }),
  setOrder: (order) => set({ order }),
}), {
  name: 'forme-commerce-v1',
  storage: createJSONStorage(() => localStorage),
  partialize: (state) => ({ bag: state.bag, wish: state.wish, coupon: state.coupon, order: state.order }) as CommerceState,
  merge: (persisted, current) => {
    const saved = persisted as Partial<CommerceState> | undefined;
    const normalizeId = (id: string) => {
      const legacy = /^frm-(\d+)$/.exec(id);
      return legacy ? `frm-${legacy[1].padStart(2, "0")}` : id;
    };
    const bag = Array.isArray(saved?.bag) ? saved.bag.filter((item) =>
      item && typeof item.id === 'string' && Number.isInteger(item.size) &&
      typeof item.color === 'string' && Number.isInteger(item.qty) && item.qty > 0,
    ).map((item) => ({ ...item, id: normalizeId(item.id) })) : [];
    const wish = Array.isArray(saved?.wish) ? saved.wish.filter((id) => typeof id === 'string').map(normalizeId) : [];
    return {
      ...current,
      bag,
      wish,
      coupon: typeof saved?.coupon === 'string' ? saved.coupon : '',
      order: saved?.order && typeof saved.order.code === 'string' && Array.isArray(saved.order.lines)
        ? { ...saved.order, lines: saved.order.lines.map((line) => ({ ...line, id: normalizeId(line.id) })) } : null,
    };
  },
}));
