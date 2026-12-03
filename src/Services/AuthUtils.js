import { jwtDecode } from "jwt-decode";

// টোকেন এবং ডিকোডেড ইউজার ডাটা localStorage-এ সেভ করার ফাংশন
export const saveAuthData = (token) => {
  localStorage.setItem("token", token);
  try {
    const decoded = jwtDecode(token);
    localStorage.setItem("decodedUser", JSON.stringify(decoded));
  } catch (error) {
    console.error("Invalid token:", error);
  }
};

// টোকেন চেক করার ফাংশন
export const getToken = () => {
  return localStorage.getItem("token");
};

// ডিকোডেড ডাটা পাওয়ার ফাংশন
export const getDecodedUser = () => {
  const user = localStorage.getItem("decodedUser");
  return user ? JSON.parse(user) : null;
};

// লগআউট করলে সব ডাটা মুছে ফেলার ফাংশন
export const clearAuthData = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("decodedUser");
};
