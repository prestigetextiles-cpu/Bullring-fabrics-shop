import { useCallback, useEffect, useRef, useState } from 'react';

type Result<T> = { token: string; data?: T; error: string | null };

/**
 * Runs `fn` whenever `key` changes (or `reload` is called) and tracks the result.
 * Previous data stays visible while a refresh is in flight.
 */
export function useAsync<T>(fn: () => Promise<T>, key: string) {
  const fnRef = useRef(fn);
  useEffect(() => {
    fnRef.current = fn;
  });

  const [nonce, setNonce] = useState(0);
  const [result, setResult] = useState<Result<T>>({ token: '', error: null });
  const token = `${key}#${nonce}`;

  useEffect(() => {
    let alive = true;
    fnRef.current().then(
      (data) => alive && setResult({ token, data, error: null }),
      (e) => alive && setResult((r) => ({ token, data: r.data, error: e instanceof Error ? e.message : 'Something went wrong.' })),
    );
    return () => {
      alive = false;
    };
  }, [token]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  const loading = result.token !== token;
  return { data: result.data, error: loading ? null : result.error, loading, reload };
}
