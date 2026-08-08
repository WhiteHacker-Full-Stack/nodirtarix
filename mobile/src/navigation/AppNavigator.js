import { MaterialCommunityIcons } from "@expo/vector-icons";
import { NavigationContainer, useNavigation } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";

import { leadsApi } from "../api/client";
import { ProfileHeaderButton } from "../components/ProfileHeaderButton";
import { colors } from "../constants/theme";
import { useAuth } from "../context/AuthContext";
import { useCachedResource } from "../hooks/useCachedResource";
import { AttendanceScreen } from "../screens/attendance/AttendanceScreen";
import { LoginScreen } from "../screens/auth/LoginScreen";
import { DashboardScreen } from "../screens/dashboard/DashboardScreen";
import { FinanceScreen } from "../screens/finance/FinanceScreen";
import { GroupDetailScreen } from "../screens/groups/GroupDetailScreen";
import { GroupsScreen } from "../screens/groups/GroupsScreen";
import { LeadDetailScreen } from "../screens/leads/LeadDetailScreen";
import { LeadsScreen } from "../screens/leads/LeadsScreen";
import { SettingsScreen } from "../screens/settings/SettingsScreen";

const RootStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const DashboardStack = createNativeStackNavigator();
const GroupsStack = createNativeStackNavigator();
const AttendanceStack = createNativeStackNavigator();
const FinanceStack = createNativeStackNavigator();
const LeadsStack = createNativeStackNavigator();

function HeaderSettingsButton() {
  const navigation = useNavigation();
  return <ProfileHeaderButton onPress={() => navigation.navigate("Settings")} />;
}

function stackScreenOptions(title) {
  return {
    title,
    headerShadowVisible: false,
    headerStyle: {
      backgroundColor: colors.background,
    },
    headerTintColor: colors.primary,
    headerRight: () => <HeaderSettingsButton />,
  };
}

function DashboardStackScreen() {
  const { t } = useTranslation();

  return (
    <DashboardStack.Navigator>
      <DashboardStack.Screen
        name="DashboardHome"
        component={DashboardScreen}
        options={stackScreenOptions(t("dashboard"))}
      />
    </DashboardStack.Navigator>
  );
}

function GroupsStackScreen() {
  const { t } = useTranslation();

  return (
    <GroupsStack.Navigator>
      <GroupsStack.Screen
        name="GroupsHome"
        component={GroupsScreen}
        options={stackScreenOptions(t("groups"))}
      />
      <GroupsStack.Screen
        name="GroupDetail"
        component={GroupDetailScreen}
        options={({ route }) => stackScreenOptions(route.params?.groupName || t("groupDetail"))}
      />
    </GroupsStack.Navigator>
  );
}

function AttendanceStackScreen() {
  const { t } = useTranslation();

  return (
    <AttendanceStack.Navigator>
      <AttendanceStack.Screen
        name="AttendanceHome"
        component={AttendanceScreen}
        options={stackScreenOptions(t("attendance"))}
      />
    </AttendanceStack.Navigator>
  );
}

function FinanceStackScreen() {
  const { t } = useTranslation();

  return (
    <FinanceStack.Navigator>
      <FinanceStack.Screen
        name="FinanceHome"
        component={FinanceScreen}
        options={stackScreenOptions(t("finance"))}
      />
    </FinanceStack.Navigator>
  );
}

function LeadsStackScreen() {
  const { t } = useTranslation();

  return (
    <LeadsStack.Navigator>
      <LeadsStack.Screen
        name="LeadsHome"
        component={LeadsScreen}
        options={stackScreenOptions(t("leads"))}
      />
      <LeadsStack.Screen
        name="LeadDetail"
        component={LeadDetailScreen}
        options={stackScreenOptions(t("leadDetail"))}
      />
    </LeadsStack.Navigator>
  );
}

function MainTabs() {
  const { t } = useTranslation();
  const leadsBadgeResource = useCachedResource({
    cacheKey: "new-leads-badge",
    loader: () => leadsApi.getLeads({ status: "new" }),
    initialData: [],
  });

  useEffect(() => {
    const intervalId = setInterval(() => {
      leadsBadgeResource.refresh();
    }, 60000);

    return () => clearInterval(intervalId);
  }, []);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          height: 76,
          paddingBottom: 10,
          paddingTop: 10,
        },
        tabBarIcon: ({ color, size }) => {
          const iconMap = {
            DashboardTab: "home-variant-outline",
            GroupsTab: "account-group-outline",
            AttendanceTab: "calendar-check-outline",
            FinanceTab: "chart-box-outline",
            LeadsTab: "message-processing-outline",
          };

          return <MaterialCommunityIcons name={iconMap[route.name]} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="DashboardTab" component={DashboardStackScreen} options={{ title: t("dashboard") }} />
      <Tab.Screen name="GroupsTab" component={GroupsStackScreen} options={{ title: t("groups") }} />
      <Tab.Screen name="AttendanceTab" component={AttendanceStackScreen} options={{ title: t("attendance") }} />
      <Tab.Screen name="FinanceTab" component={FinanceStackScreen} options={{ title: t("finance") }} />
      <Tab.Screen
        name="LeadsTab"
        component={LeadsStackScreen}
        options={{
          title: t("leads"),
          tabBarBadge: leadsBadgeResource.data.length ? leadsBadgeResource.data.length : undefined,
        }}
      />
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  const { isAuthenticated, bootstrapping } = useAuth();
  const { t } = useTranslation();

  if (bootstrapping) {
    return null;
  }

  return (
    <NavigationContainer>
      <RootStack.Navigator>
        {isAuthenticated ? (
          <>
            <RootStack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
            <RootStack.Screen
              name="Settings"
              component={SettingsScreen}
              options={{
                ...stackScreenOptions(t("settings")),
                headerRight: undefined,
              }}
            />
          </>
        ) : (
          <RootStack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
