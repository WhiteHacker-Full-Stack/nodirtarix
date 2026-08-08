import { createBrowserRouter, Navigate } from "react-router-dom";

import { AppLayout } from "../layouts/AppLayout";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { AttendancePage } from "../pages/AttendancePage";
import { DashboardPage } from "../pages/DashboardPage";
import { FinancePage } from "../pages/FinancePage";
import { GroupAttendancePage } from "../pages/GroupAttendancePage";
import { GroupDetailPage } from "../pages/GroupDetailPage";
import { GroupJournalPage } from "../pages/GroupJournalPage";
import { GroupsPage } from "../pages/GroupsPage";
import { LeadsPage } from "../pages/LeadsPage";
import { LoginPage } from "../pages/LoginPage";
import { SettingsPage } from "../pages/SettingsPage";
import { StudentsPage } from "../pages/StudentsPage";
import { NotFoundPage } from "../pages/NotFoundPage";

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <LoginPage />
  },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: "dashboard", element: <DashboardPage /> },
      { path: "students", element: <StudentsPage /> },
      { path: "groups", element: <GroupsPage /> },
      { path: "attendance", element: <AttendancePage /> },
      { path: "finance", element: <FinancePage /> },
      { path: "groups/:groupId", element: <GroupDetailPage /> },
      { path: "groups/:groupId/attendance", element: <GroupAttendancePage /> },
      { path: "groups/:groupId/journal", element: <GroupJournalPage /> },
      { path: "leads", element: <LeadsPage /> },
      { path: "settings", element: <SettingsPage /> }
    ]
  },
  {
    path: "*",
    element: <NotFoundPage />
  }
]);
