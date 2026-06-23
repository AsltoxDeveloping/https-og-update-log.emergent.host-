import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const api = axios.create({ baseURL: API });

// Attach token if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("psxog_admin_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const login = async (username, password) => {
  const { data } = await api.post("/admin/login", { username, password });
  localStorage.setItem("psxog_admin_token", data.token);
  return data;
};

export const logout = () => {
  localStorage.removeItem("psxog_admin_token");
};

export const isLoggedIn = () => !!localStorage.getItem("psxog_admin_token");

export const verifyToken = async () => {
  try {
    const { data } = await api.get("/admin/verify");
    return data.valid;
  } catch {
    return false;
  }
};

export const listBlogs = async () => (await api.get("/blogs")).data;
export const getBlog = async (slug) => (await api.get(`/blogs/${slug}`)).data;
export const createBlog = async (payload) => (await api.post("/blogs", payload)).data;
export const updateBlog = async (id, payload) => (await api.put(`/blogs/${id}`, payload)).data;
export const deleteBlog = async (id) => (await api.delete(`/blogs/${id}`)).data;
export const previewImport = async (url) => (await api.post("/admin/preview-import", { url })).data;
export const importBlog = async (url) => (await api.post("/admin/import", { url })).data;

export const uploadImage = async (file) => {
  const form = new FormData();
  form.append("file", file);
  const { data } = await api.post("/admin/upload-image", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  // Return absolute URL
  return `${process.env.REACT_APP_BACKEND_URL}${data.url}`;
};
