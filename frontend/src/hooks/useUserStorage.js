import { useCallback, useState } from 'react';

function readStorage(storageKey, fallback) {
  if (!storageKey) return fallback;
  try {
    const raw = window.localStorage.getItem(storageKey);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeStorage(storageKey, value) {
  if (!storageKey) return;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode failures.
  }
}

export function useUserStorage(userId, key, initialValue) {
  const storageKey = userId ? `foodrescue:${userId}:${key}` : null;
  const [entry, setEntry] = useState(() => ({
    key: storageKey,
    value: readStorage(storageKey, initialValue),
  }));

  // Derive immediately from storage when the active user changes to avoid stale cross-user data.
  const value =
    entry.key === storageKey ? entry.value : readStorage(storageKey, initialValue);

  const setValue = useCallback(
    (updater) => {
      if (!storageKey) return;
      setEntry((prev) => {
        const base =
          prev.key === storageKey ? prev.value : readStorage(storageKey, initialValue);
        const next = typeof updater === 'function' ? updater(base) : updater;
        writeStorage(storageKey, next);
        return { key: storageKey, value: next };
      });
    },
    [storageKey, initialValue],
  );

  const removeValue = useCallback(() => {
    if (!storageKey) return;
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // Ignore storage failures.
    }
    setEntry({ key: storageKey, value: initialValue });
  }, [storageKey, initialValue]);

  return [value, setValue, removeValue];
}
