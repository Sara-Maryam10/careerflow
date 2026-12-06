import api from "./api";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  userId: string;
  name: string;
  email: string;
}

export async function login(data: LoginRequest) {
  const response = await api.post<LoginResponse>(
    "/auth/login",
    data
  );

  localStorage.setItem(
    "careerflow_token",
    response.data.accessToken
  );

  localStorage.setItem(
    "careerflow_user",
    JSON.stringify({
      id: response.data.userId,
      name: response.data.name,
      email: response.data.email,
    })
  );

  return response.data;
}

export const register = async (data: {
  name: string;
  email: string;
  password: string;
}) => {
  const response = await api.post("/auth/register", data);
  return response.data;
};

export function logout() {
  localStorage.removeItem("careerflow_token");
  localStorage.removeItem("careerflow_user");
}