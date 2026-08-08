import NetInfo from "@react-native-community/netinfo";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

import { apiClient } from "../api/client";
import { enqueueOfflineRequest, flushOfflineQueue, getOfflineQueue } from "../storage/offlineQueue";

const NetworkContext = createContext(null);

export function NetworkProvider({ children }) {
  const [isOnline, setIsOnline] = useState(true);
  const [queueSize, setQueueSize] = useState(0);

  useEffect(() => {
    getOfflineQueue().then((queue) => setQueueSize(queue.length));

    const unsubscribe = NetInfo.addEventListener((state) => {
      const nextOnlineState = Boolean(state.isConnected && state.isInternetReachable !== false);
      setIsOnline(nextOnlineState);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!isOnline) {
      return;
    }

    flushOfflineQueue((item) =>
      apiClient.request({
        method: item.method,
        url: item.url,
        data: item.data,
        params: item.params,
      })
    ).then((remaining) => setQueueSize(remaining.length));
  }, [isOnline]);

  const value = useMemo(
    () => ({
      isOnline,
      queueSize,
      async queueRequest(request) {
        await enqueueOfflineRequest(request);
        const queue = await getOfflineQueue();
        setQueueSize(queue.length);
      },
      async refreshQueueSize() {
        const queue = await getOfflineQueue();
        setQueueSize(queue.length);
      },
    }),
    [isOnline, queueSize]
  );

  return <NetworkContext.Provider value={value}>{children}</NetworkContext.Provider>;
}

export function useNetwork() {
  const context = useContext(NetworkContext);
  if (!context) {
    throw new Error("useNetwork must be used inside NetworkProvider");
  }
  return context;
}
