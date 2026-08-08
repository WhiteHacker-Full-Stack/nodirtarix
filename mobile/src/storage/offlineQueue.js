import AsyncStorage from "@react-native-async-storage/async-storage";

const OFFLINE_QUEUE_KEY = "@crm_mobile_offline_queue";

export async function getOfflineQueue() {
  const rawValue = await AsyncStorage.getItem(OFFLINE_QUEUE_KEY);
  return rawValue ? JSON.parse(rawValue) : [];
}

export async function enqueueOfflineRequest(request) {
  const queue = await getOfflineQueue();
  const nextItem = {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    createdAt: new Date().toISOString(),
    ...request,
  };

  await AsyncStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify([...queue, nextItem]));
  return nextItem;
}

export async function flushOfflineQueue(executor) {
  const queue = await getOfflineQueue();
  const remainingQueue = [];

  // Birinchi muvaffaqiyatsiz network urinishdan keyin qolganlarini saqlab qolamiz.
  for (const item of queue) {
    try {
      await executor(item);
    } catch (error) {
      remainingQueue.push(item, ...queue.slice(queue.indexOf(item) + 1));
      break;
    }
  }

  await AsyncStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(remainingQueue));
  return remainingQueue;
}
