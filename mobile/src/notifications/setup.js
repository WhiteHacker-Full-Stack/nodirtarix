import * as Notifications from "expo-notifications";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowAlert: true,
  }),
});

export async function initializeNotifications() {
  const permissions = await Notifications.getPermissionsAsync();
  if (permissions.status === "granted") {
    return permissions;
  }

  return Notifications.requestPermissionsAsync();
}
