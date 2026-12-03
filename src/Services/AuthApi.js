import api from "../api.js";

export const loginUser = async (username, password) => {
  const response = await api.post("/auth/login", {
    username: username,
    password: password,
  });
  return response.data; // এখান থেকে { token: "..." } রিটার্ন করবে
};
