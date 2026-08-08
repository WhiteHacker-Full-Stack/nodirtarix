import { useEffect, useState } from "react";

import { readCache, writeCache } from "../storage/cache";

export function useCachedResource({ cacheKey, loader, enabled = true, initialData = null }) {
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(enabled);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [fromCache, setFromCache] = useState(false);

  const load = async ({ silent = false } = {}) => {
    if (!enabled) {
      return;
    }

    if (silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    const cached = await readCache(cacheKey);
    if (cached?.data && data === null) {
      setData(cached.data);
      setFromCache(true);
    }

    try {
      const response = await loader();
      setData(response);
      setFromCache(false);
      setError(null);
      await writeCache(cacheKey, response);
    } catch (requestError) {
      if (cached?.data) {
        setData(cached.data);
        setFromCache(true);
      } else {
        setError(requestError);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, [cacheKey, enabled]);

  return {
    data,
    setData,
    loading,
    refreshing,
    error,
    fromCache,
    refresh: () => load({ silent: true }),
  };
}
