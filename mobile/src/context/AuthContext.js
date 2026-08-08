import * as LocalAuthentication from "expo-local-authentication";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

import { authApi, clearAuthTokens, configureAuthHandlers, setAuthTokens } from "../api/client";
import { bootstrapLanguage, setAppLanguage } from "../i18n";
import { clearSession, loadSession, saveSession } from "../storage/secure";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [bootstrapping, setBootstrapping] = useState(true);
  const [biometricAvailable, setBiometricAvailable] = useState(false);

  useEffect(() => {
    configureAuthHandlers({
      onTokensUpdated: async (tokens) => {
        setSession((current) => {
          if (!current) {
            return current;
          }

          const nextSession = {
            ...current,
            tokens: {
              ...current.tokens,
              ...tokens,
            },
          };

          saveSession(nextSession);
          return nextSession;
        });
      },
      onSessionExpired: async () => {
        clearAuthTokens();
        setSession(null);
        await clearSession();
      },
    });
  }, []);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        await bootstrapLanguage();
        const [storedSession, hardwareAvailable, enrolled] = await Promise.all([
          loadSession(),
          LocalAuthentication.hasHardwareAsync(),
          LocalAuthentication.isEnrolledAsync(),
        ]);

        setBiometricAvailable(Boolean(hardwareAvailable && enrolled && storedSession?.tokens?.refresh));

        if (storedSession?.tokens?.access && storedSession?.tokens?.refresh) {
          setAuthTokens(storedSession.tokens);
          setSession(storedSession);
          if (storedSession.user?.preferred_language) {
            await setAppLanguage(storedSession.user.preferred_language);
          }
        }
      } finally {
        setBootstrapping(false);
      }
    };

    bootstrap();
  }, []);

  const value = useMemo(
    () => ({
      session,
      user: session?.user || null,
      isAuthenticated: Boolean(session?.tokens?.access),
      bootstrapping,
      biometricAvailable,
      async signIn(email, password) {
        const loginResponse = await authApi.login({ email, password });
        const nextSession = {
          tokens: {
            access: loginResponse.access,
            refresh: loginResponse.refresh,
          },
          user: loginResponse.user,
        };

        setSession(nextSession);
        await saveSession(nextSession);
        if (loginResponse.user?.preferred_language) {
          await setAppLanguage(loginResponse.user.preferred_language);
        }
        const [hardwareAvailable, enrolled] = await Promise.all([
          LocalAuthentication.hasHardwareAsync(),
          LocalAuthentication.isEnrolledAsync(),
        ]);
        setBiometricAvailable(Boolean(hardwareAvailable && enrolled));
        return loginResponse.user;
      },
      async signInWithBiometrics() {
        const storedSession = await loadSession();
        if (!storedSession?.tokens?.refresh) {
          throw new Error("No saved biometric session.");
        }

        const authResult = await LocalAuthentication.authenticateAsync({
          promptMessage: "Mobil CRM ga kirish",
          cancelLabel: "Bekor qilish",
          disableDeviceFallback: false,
        });

        if (!authResult.success) {
          throw new Error("Biometric auth cancelled.");
        }

        const refreshResponse = await authApi.refresh(storedSession.tokens.refresh);
        setAuthTokens({
          access: refreshResponse.access,
          refresh: storedSession.tokens.refresh,
        });
        const user = await authApi.profile();
        const nextSession = {
          tokens: {
            access: refreshResponse.access,
            refresh: storedSession.tokens.refresh,
          },
          user,
        };
        setSession(nextSession);
        await saveSession(nextSession);
        if (user?.preferred_language) {
          await setAppLanguage(user.preferred_language);
        }
      },
      async updateUser(userPatch) {
        setSession((current) => {
          if (!current) {
            return current;
          }

          const nextSession = {
            ...current,
            user: {
              ...current.user,
              ...userPatch,
            },
          };
          saveSession(nextSession);
          return nextSession;
        });
      },
      async signOut() {
        clearAuthTokens();
        setSession(null);
        await clearSession();
      },
    }),
    [session, bootstrapping, biometricAvailable]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
