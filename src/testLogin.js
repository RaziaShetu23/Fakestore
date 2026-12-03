
import { loginUser } from "./services/authApi";

const testLogin = async () => {
  try {
    const data = await loginUser({
      username: "mor_2314",
      password: "83r5^_",
    });

    console.log("Login Successful!");
    console.log("Token:", data.token);

  } catch (error) {
    console.log("Login Failed:", error.response?.data || error.message);
  }
};

testLogin();
