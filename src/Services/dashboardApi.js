
import api from "../api.js";

// ======================================
// GET ALL USERS
// ======================================

export const getAllUsers = async () => {
  const response = await api.get("/users");
  return response.data;
};

// ======================================
// GET ALL CARTS
// ======================================

export const getAllCarts = async () => {
  const response = await api.get("/carts");
  return response.data;
};

// ======================================
// UPDATE USER
// ======================================

export const updateUser = async (id, userData) => {
  const response = await api.put(`/users/${id}`, userData);
  return response.data;
};

// ======================================
// DELETE USER
// ======================================

export const deleteUser = async (id) => {
  const response = await api.delete(`/users/${id}`);
  return response.data;
};
