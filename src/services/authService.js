import api from "../api/axios";

export const register = (data) => {
  return api.post("/users/register", data);
};

export const login = (data) => {
  return api.post("/auth/login", data);
};

export const getCurrentUser = (token) => {
  return api.get("/users/current", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};
