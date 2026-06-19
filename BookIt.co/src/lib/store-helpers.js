import { useCallback, useEffect, useState } from 'react';
import { readLocal, writeLocal } from '../utils/storage';

export function useStoreKey(key, fallback) {
  const [val, setVal] = useState(() => readLocal(key, fallback));

  useEffect(() => {
    const onChange = () => setVal(readLocal(key, fallback));
    const onStorage = (e) => {
      if (e.key === key) setVal(readLocal(key, fallback));
    };
    window.addEventListener(`store:${key}`, onChange);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(`store:${key}`, onChange);
      window.removeEventListener('storage', onStorage);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const set = useCallback(
    (v) => {
      const next = typeof v === 'function' ? v(readLocal(key, fallback)) : v;
      writeLocal(key, next);
      setVal(next);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );

  return [val, set];
}
