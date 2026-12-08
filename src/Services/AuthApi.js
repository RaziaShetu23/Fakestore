
import axios from "axios";

export const loginUser = async (username, password) => {
  const response = await axios.post(
    "https://dummyjson.com/auth/login",
    {
      username: username.trim(),
      password: password,
      expiresInMins: 60,
    },
    {
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    }
  );

  // DummyJSON returns accessToken instead of token
  const accessToken = response.data?.accessToken;

  if (!accessToken) {
    throw new Error("Authentication token not received.");
  }

  // Convert accessToken to token for existing Login.jsx
  return {
    ...response.data,
    token: accessToken,
  };
};
