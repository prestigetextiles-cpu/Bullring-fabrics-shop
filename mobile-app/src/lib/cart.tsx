import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { cartCreate, cartGet, cartLinesAdd, cartLinesRemove, cartLinesUpdate, type Cart } from './shopify';

const KEY = 'brf.cartId';

type CartCtx = {
  cart: Cart | null;
  loading: boolean;
  busy: boolean;
  count: number;
  add: (merchandiseId: string, quantity: number) => Promise<void>;
  update: (lineId: string, quantity: number) => Promise<void>;
  remove: (lineId: string) => Promise<void>;
  refresh: () => Promise<void>;
};

const Ctx = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const cartRef = useRef<Cart | null>(null);

  const save = useCallback(async (c: Cart | null) => {
    cartRef.current = c;
    setCart(c);
    try {
      if (c) await AsyncStorage.setItem(KEY, c.id);
      else await AsyncStorage.removeItem(KEY);
    } catch {}
  }, []);

  const refresh = useCallback(async () => {
    let id: string | null = cartRef.current?.id ?? null;
    if (!id) {
      try {
        id = await AsyncStorage.getItem(KEY);
      } catch {}
    }
    if (!id) return;
    try {
      // A cart that has been checked out comes back null — start fresh next time.
      await save(await cartGet(id));
    } catch {
      // Network error: keep whatever we had.
    }
  }, [save]);

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  const run = useCallback(async (fn: () => Promise<Cart>) => {
    setBusy(true);
    try {
      await save(await fn());
    } finally {
      setBusy(false);
    }
  }, [save]);

  const add = useCallback(
    (merchandiseId: string, quantity: number) =>
      run(async () => {
        const current = cartRef.current;
        if (current) {
          try {
            return await cartLinesAdd(current.id, [{ merchandiseId, quantity }]);
          } catch {
            // Cart expired or was completed: fall through to a new one.
          }
        }
        return cartCreate([{ merchandiseId, quantity }]);
      }),
    [run],
  );

  const update = useCallback(
    (lineId: string, quantity: number) =>
      run(() => (quantity <= 0 ? cartLinesRemove(cartRef.current!.id, [lineId]) : cartLinesUpdate(cartRef.current!.id, [{ id: lineId, quantity }]))),
    [run],
  );

  const remove = useCallback((lineId: string) => run(() => cartLinesRemove(cartRef.current!.id, [lineId])), [run]);

  const value = useMemo(
    () => ({ cart, loading, busy, count: cart?.totalQuantity ?? 0, add, update, remove, refresh }),
    [cart, loading, busy, add, update, remove, refresh],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useCart must be used inside CartProvider');
  return c;
}
