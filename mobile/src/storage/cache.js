import AsyncStorage from "@react-native-async-storage/async-storage";

const CACHE_PREFIX = "@crm_mobile_cache:";

export async function writeCache(key, data) {
  await AsyncStorage.setItem(
    `${CACHE_PREFIX}${key}`,
    JSON.stringify({
      savedAt: new Date().toISOString(),
      data,
    })
  );
}

export async function readCache(key) {
  const rawValue = await AsyncStorage.getItem(`${CACHE_PREFIX}${key}`);
  return rawValue ? JSON.parse(rawValue) : null;
}
