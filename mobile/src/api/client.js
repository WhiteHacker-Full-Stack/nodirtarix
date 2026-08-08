import axios from "axios";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || "http://localhost:8000/api/v1";

let accessToken = null;
let refreshToken = null;
let onTokensUpdated = async () => undefined;
let onSessionExpired = async () => undefined;
let refreshPromise = null;

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export function configureAuthHandlers(handlers = {}) {
  onTokensUpdated = handlers.onTokensUpdated || onTokensUpdated;
  onSessionExpired = handlers.onSessionExpired || onSessionExpired;
}

export function setAuthTokens(tokens) {
  accessToken = tokens?.access || null;
  refreshToken = tokens?.refresh || null;
}

export function clearAuthTokens() {
  accessToken = null;
  refreshToken = null;
}

export function getAuthTokens() {
  return {
    access: accessToken,
    refresh: refreshToken,
  };
}

apiClient.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status !== 401 || originalRequest?._retry || !refreshToken) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    if (!refreshPromise) {
      refreshPromise = axios.post(`${API_BASE_URL}/auth/refresh/`, {
        refresh: refreshToken,
      });
    }

    try {
      const { data } = await refreshPromise;
      accessToken = data.access;
      await onTokensUpdated({
        access: data.access,
        refresh: refreshToken,
      });
      originalRequest.headers.Authorization = `Bearer ${data.access}`;
      return apiClient(originalRequest);
    } catch (refreshError) {
      clearAuthTokens();
      await onSessionExpired();
      return Promise.reject(refreshError);
    } finally {
      refreshPromise = null;
    }
  }
);

export const authApi = {
  login: async (payload) => {
    const { data } = await apiClient.post("/auth/login/", payload);
    setAuthTokens({
      access: data.access,
      refresh: data.refresh,
    });
    return data;
  },
  refresh: async (refresh) => {
    const { data } = await axios.post(`${API_BASE_URL}/auth/refresh/`, { refresh });
    return data;
  },
  profile: async () => (await apiClient.get("/auth/profile/")).data,
  updateProfile: async (payload) => (await apiClient.patch("/auth/profile/", payload)).data,
  changePassword: async (payload) => (await apiClient.post("/auth/change-password/", payload)).data,
};

export const dashboardApi = {
  getDashboard: async () => (await apiClient.get("/dashboard/")).data,
};

export const groupsApi = {
  getGroups: async () => (await apiClient.get("/groups/")).data,
  getGroup: async (groupId) => (await apiClient.get(`/groups/${groupId}/`)).data,
  getGroupStudents: async (groupId) => (await apiClient.get(`/groups/${groupId}/students/`)).data,
  enrollStudent: async (groupId, studentId) =>
    (await apiClient.post(`/groups/${groupId}/enroll/`, { student_id: studentId })).data,
  unenrollStudent: async (groupId, studentId) =>
    (await apiClient.delete(`/groups/${groupId}/unenroll/`, { data: { student_id: studentId } })).data,
  getStudents: async (search = "") =>
    (await apiClient.get("/students/", { params: search ? { search } : {} })).data,
};

export const attendanceApi = {
  getByGroup: async (groupId, date) =>
    (await apiClient.get(`/attendance/by-group/${groupId}/`, { params: { date } })).data,
  markSingle: async (payload) => (await apiClient.post("/attendance/mark/", payload)).data,
  markBulk: async (payload) => (await apiClient.post("/attendance/mark-bulk/", payload)).data,
};

export const financeApi = {
  getSummary: async (month) =>
    (await apiClient.get("/finance/summary/", { params: month ? { month } : {} })).data,
};

export const leadsApi = {
  getLeads: async (params = {}) => (await apiClient.get("/leads/", { params })).data,
  updateLead: async (leadId, payload) => (await apiClient.patch(`/leads/${leadId}/`, payload)).data,
};
