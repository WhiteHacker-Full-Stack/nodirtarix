import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api/v1";

const authStorage = {
  get access() {
    return localStorage.getItem("accessToken");
  },
  get refresh() {
    return localStorage.getItem("refreshToken");
  },
  save({ access, refresh }) {
    if (access) localStorage.setItem("accessToken", access);
    if (refresh) localStorage.setItem("refreshToken", refresh);
  },
  clear() {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
  }
};

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json"
  }
});

apiClient.interceptors.request.use((config) => {
  if (authStorage.access) {
    config.headers.Authorization = `Bearer ${authStorage.access}`;
  }
  return config;
});

let refreshPromise = null;

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status !== 401 || originalRequest?._retry) {
      return Promise.reject(error);
    }

    if (!authStorage.refresh) {
      authStorage.clear();
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    if (!refreshPromise) {
      refreshPromise = axios.post(`${API_BASE_URL}/auth/refresh/`, {
        refresh: authStorage.refresh
      });
    }

    try {
      const { data } = await refreshPromise;
      authStorage.save({ access: data.access });
      originalRequest.headers.Authorization = `Bearer ${data.access}`;
      return apiClient(originalRequest);
    } catch (refreshError) {
      authStorage.clear();
      window.dispatchEvent(new CustomEvent("auth:logout"));
      return Promise.reject(refreshError);
    } finally {
      refreshPromise = null;
    }
  }
);

export const authApi = {
  login: async (payload) => {
    const { data } = await apiClient.post("/auth/login/", payload);
    authStorage.save({ access: data.access, refresh: data.refresh });
    return data;
  },
  profile: async () => {
    const { data } = await apiClient.get("/auth/profile/");
    return data;
  },
  updateProfile: async (payload) => {
    const { data } = await apiClient.patch("/auth/profile/", payload);
    return data;
  },
  changePassword: async (payload) => {
    const { data } = await apiClient.post("/auth/change-password/", payload);
    return data;
  },
  logout: () => authStorage.clear()
};

export const crmApi = {
  getStudents: async (search = "") => (await apiClient.get("/students/", { params: search ? { search } : {} })).data,
  getDashboard: async () => (await apiClient.get("/dashboard/")).data,
  createStudent: async (payload) => (await apiClient.post("/students/", payload)).data,
  updateStudent: async (studentId, payload) => (await apiClient.put(`/students/${studentId}/`, payload)).data,
  deleteStudent: async (studentId) => (await apiClient.delete(`/students/${studentId}/`)).data,
  getGroups: async () => (await apiClient.get("/groups/")).data,
  getGroup: async (groupId) => (await apiClient.get(`/groups/${groupId}/`)).data,
  createGroup: async (payload) => (await apiClient.post("/groups/", payload)).data,
  updateGroup: async (groupId, payload) => (await apiClient.put(`/groups/${groupId}/`, payload)).data,
  deleteGroup: async (groupId) => (await apiClient.delete(`/groups/${groupId}/`)).data,
  getGroupStudents: async (groupId) => (await apiClient.get(`/groups/${groupId}/students/`)).data,
  enrollStudent: async (groupId, student_id) => (await apiClient.post(`/groups/${groupId}/enroll/`, { student_id })).data,
  unenrollStudent: async (groupId, student_id) =>
    (await apiClient.delete(`/groups/${groupId}/unenroll/`, { data: { student_id } })).data,
  getLeads: async (params = {}) => (await apiClient.get("/leads/", { params })).data,
  createLead: async (payload) => (await apiClient.post("/leads/", payload)).data,
  updateLead: async (leadId, payload) => (await apiClient.patch(`/leads/${leadId}/`, payload)).data,
  deleteLead: async (leadId) => (await apiClient.delete(`/leads/${leadId}/`)).data,
  markAttendance: async (payload) => (await apiClient.post("/attendance/mark/", payload)).data,
  markAttendanceBulk: async (payload) => (await apiClient.post("/attendance/mark-bulk/", payload)).data,
  getAttendanceByGroup: async (groupId, date) =>
    (await apiClient.get(`/attendance/by-group/${groupId}/`, { params: { date } })).data,
  getAttendanceJournal: async (groupId, month) =>
    (await apiClient.get(`/attendance/journal/${groupId}/`, { params: { month } })).data,
  exportAttendanceJournalPdf: async (groupId, month) =>
    (
      await apiClient.get(`/attendance/journal/${groupId}/export-pdf/`, {
        params: { month },
        responseType: "blob"
      })
    ).data,
  getFinanceSummary: async (month) =>
    (await apiClient.get("/finance/summary/", { params: month ? { month } : {} })).data,
  getSettings: async () => (await apiClient.get("/settings/")).data,
  updateSettings: async (payload) => (await apiClient.patch("/settings/", payload)).data,
  getLandingContent: async () => (await apiClient.get("/landing-content/")).data,
  updateLandingContent: async (payload) => (await apiClient.patch("/landing-content/", payload)).data,
  uploadLandingAsset: async (file, folder = "assets") => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", folder);
    const { data } = await apiClient.post("/landing-content/upload/", formData, {
      headers: {
        "Content-Type": "multipart/form-data"
      }
    });
    return data;
  }
};

export { authStorage };
