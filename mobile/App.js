import "react-native-gesture-handler";

import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { I18nextProvider } from "react-i18next";

import i18n from "./src/i18n";
import { AuthProvider } from "./src/context/AuthContext";
import { NetworkProvider } from "./src/context/NetworkContext";
import { AppNavigator } from "./src/navigation/AppNavigator";
import { initializeNotifications } from "./src/notifications/setup";

function MobileApp() {
  useEffect(() => {
    initializeNotifications().catch(() => undefined);
  }, []);

  return (
    <I18nextProvider i18n={i18n}>
      <NetworkProvider>
        <AuthProvider>
          <AppNavigator />
          <StatusBar style="dark" />
        </AuthProvider>
      </NetworkProvider>
    </I18nextProvider>
  );
}

export default MobileApp;
