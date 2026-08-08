import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api/v1";

const landingClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json"
  }
});

export const landingApi = {
  getContent: async () => (await landingClient.get("/public/landing-content/")).data,
  submitLead: async (payload) => (await landingClient.post("/public/leads/", payload)).data
};
