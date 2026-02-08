// API 类型定义

// ========== 健康检查 ==========
export interface HealthCheckResponse {
  status: string;
  timestamp: string;
  uptime: number;
  environment?: string;
  version?: string;
}

// ========== 认证相关 ==========
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name?: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  expires_in?: number;
  user?: User;
}

export interface User {
  id: string | number;
  email: string;
  name?: string;
  createdAt?: string;
  updatedAt?: string;
}

// ========== API 端点配置 ==========
export const API_ENDPOINTS = {
  // 健康检查
  HEALTH: "/health",
  HEALTH_DB: "/health/db",

  // 认证
  AUTH_LOGIN: "/auth/login",
  AUTH_REGISTER: "/auth/register",
  AUTH_REFRESH: "/auth/refresh",
  AUTH_LOGOUT: "/auth/logout",
  AUTH_PROFILE: "/auth/profile",

  // 用户
  USERS: "/users",
  USER_BY_ID: (id: string | number) => `/users/${id}`,
} as const;

// ========== API 响应包装类型 ==========
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ========== 通用错误响应 ==========
export interface ErrorResponse {
  statusCode: number;
  message: string;
  error: string;
  path?: string;
  timestamp: string;
}
