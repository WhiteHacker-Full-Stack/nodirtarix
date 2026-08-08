import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";

const SESSION_KEY = "@crm_mobile_session";
const REFRESH_TOKEN_KEY = "crm_mobile_refresh_token";

export async function saveSession(session) {
  await AsyncStorage.setItem(
    SESSION_KEY,
    JSON.stringify({
      ...session,
      tokens: {
        access: session?.tokens?.access || null,
      },
    })
  );

  if (session?.tokens?.refresh) {
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, session.tokens.refresh);
  }
}

export async function loadSession() {
  const [rawSession, refreshToken] = await Promise.all([
    AsyncStorage.getItem(SESSION_KEY),
    SecureStore.getItemAsync(REFRESH_TOKEN_KEY),
  ]);

  if (!rawSession) {
    return null;
  }

  const session = JSON.parse(rawSession);
  return {
    ...session,
    tokens: {
      access: session?.tokens?.access || null,
      refresh: refreshToken,
    },
  };
}

export async function clearSession() {
  await Promise.all([
    AsyncStorage.removeItem(SESSION_KEY),
    SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
  ]);
}
