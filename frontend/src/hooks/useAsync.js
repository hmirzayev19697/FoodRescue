import { useCallback, useEffect, useState } from 'react';

export function useAsync(asyncFn, { enabled = true, initialData = null } = {}) {
  const [state, setState] = useState({
    data: initialData,
    error: null,
    loading: enabled,
  });
  const [reloadCount, setReloadCount] = useState(0);

  const refetch = useCallback(() => {
    setReloadCount((count) => count + 1);
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;

    const controller = new AbortController();
    let active = true;

    Promise.resolve()
      .then(() => {
        if (!active || controller.signal.aborted) return null;
        setState((prev) => ({ ...prev, loading: true, error: null }));
        return asyncFn(controller.signal);
      })
      .then((result) => {
        if (!active || controller.signal.aborted) return;
        setState({ data: result, error: null, loading: false });
      })
      .catch((err) => {
        if (!active || controller.signal.aborted || err?.name === 'AbortError') return;
        setState((prev) => ({ ...prev, error: err, loading: false }));
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [asyncFn, enabled, reloadCount]);

  return {
    data: enabled ? state.data : initialData,
    error: enabled ? state.error : null,
    loading: enabled ? state.loading : false,
    refetch,
  };
}
