import { useCallback, useEffect, useRef, useState } from "react";
import { errorMessage } from "../services/api";

// Loads data with `fn`, reloads when `key` changes, and optionally every `intervalMs`.
export function useApi(fn, key, intervalMs = 0) {
  const [state, setState] = useState({ data: null, error: "", loading: true, updatedAt: null, key });
  const fnRef = useRef(fn);
  useEffect(() => {
    fnRef.current = fn;
  });

  const load = useCallback(async () => {
    if (key == null) return;
    try {
      const data = await fnRef.current();
      setState({ data, error: "", loading: false, updatedAt: new Date(), key });
    } catch (err) {
      setState((s) => ({ ...s, error: errorMessage(err), loading: false, key }));
    }
  }, [key]);

  useEffect(() => {
    let timer;
    load();
    if (intervalMs > 0) timer = setInterval(() => document.visibilityState === "visible" && load(), intervalMs);
    return () => clearInterval(timer);
  }, [load, intervalMs]);

  // Do not show data that belongs to a previously selected run.
  const stale = state.key !== key;
  return { ...state, data: stale ? null : state.data, loading: stale || state.loading, reload: load };
}
