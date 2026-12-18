import { useEffect, useState } from 'react';

export default function useAsync(asyncFn) {
  const [result, setResult] = useState(null);
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await asyncFn();
        if (active) setResult({ fn: asyncFn, data, error: null });
      } catch (error) {
        if (active) setResult({ fn: asyncFn, data: null, error });
      }
    }
    load();
    return () => { active = false; };
  }, [asyncFn]);
  // A new function means a new request, so its loading state is derived immediately.
  return result?.fn === asyncFn
    ? { data: result.data, loading: false, error: result.error }
    : { data: null, loading: true, error: null };
}
