// API 配置
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

// API 响应接口
export interface ApiResponse<T = unknown> {
  data?: T;
  error?: string;
  message?: string;
  statusCode: number;
  response?: unknown;
}

// API 错误类
export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public response?: unknown
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// 请求配置接口
interface RequestConfig extends Omit<RequestInit, "body"> {
  params?: Record<string, string | number>;
  body?: unknown;
}

// 构建 URL 查询参数
function buildSearchParams(params: Record<string, string | number>): string {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    searchParams.set(key, String(value));
  });
  return searchParams.toString();
}

// API 客户端类
class ApiClient {
  private baseUrl: string;
  private defaultHeaders: Record<string, string>;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
    this.defaultHeaders = {
      "Content-Type": "application/json",
    };
  }

  // 获取存储的 Token
  private getToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("auth_token");
  }

  // 设置请求头
  private getHeaders(includeAuth = false): Record<string, string> {
    const headers = { ...this.defaultHeaders };
    if (includeAuth) {
      const token = this.getToken();
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }
    }
    return headers;
  }

  // 通用请求方法
  private async request<T>(
    endpoint: string,
    config: RequestConfig & { includeAuth?: boolean } = {}
  ): Promise<ApiResponse<T>> {
    const {
      params,
      body,
      includeAuth = false,
      headers: customHeaders,
      ...restConfig
    } = config;

    // 构建 URL
    let url = `${this.baseUrl}${endpoint}`;
    if (params) {
      const queryString = buildSearchParams(params);
      url = queryString ? `${url}?${queryString}` : url;
    }

    // 配置请求
    const requestInit: RequestInit = {
      ...restConfig,
      headers: {
        ...this.getHeaders(includeAuth),
        ...customHeaders,
      },
    };

    // 添加请求体
    if (body) {
      requestInit.body = JSON.stringify(body);
    }

    try {
      const response = await fetch(url, requestInit);
      const contentType = response.headers.get("content-type");
      const isJson = contentType?.includes("application/json");

      let data: unknown;
      if (isJson) {
        data = await response.json();
      } else {
        data = await response.text();
      }

      if (!response.ok) {
        throw new ApiError(
          response.status,
          (data as { message?: string })?.message || "请求失败",
          data
        );
      }

      return {
        data: data as T,
        statusCode: response.status,
      };
    } catch (error) {
      if (error instanceof ApiError) {
        return {
          error: error.message,
          statusCode: error.statusCode,
          response: error.response,
        };
      }
      return {
        error: error instanceof Error ? error.message : "未知错误",
        statusCode: 0,
      };
    }
  }

  // GET 请求
  async get<T>(
    endpoint: string,
    config: Omit<RequestConfig, "body"> & { includeAuth?: boolean } = {}
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...config, method: "GET" });
  }

  // POST 请求
  async post<T>(
    endpoint: string,
    body?: unknown,
    config: { includeAuth?: boolean } = {}
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...config, method: "POST", body });
  }

  // PUT 请求
  async put<T>(
    endpoint: string,
    body?: unknown,
    config: { includeAuth?: boolean } = {}
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...config, method: "PUT", body });
  }

  // DELETE 请求
  async delete<T>(
    endpoint: string,
    config: Omit<RequestConfig, "body"> & { includeAuth?: boolean } = {}
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...config, method: "DELETE" });
  }

  // PATCH 请求
  async patch<T>(
    endpoint: string,
    body?: unknown,
    config: { includeAuth?: boolean } = {}
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...config, method: "PATCH", body });
  }

  // 保存 Token
  setToken(token: string): void {
    if (typeof window === "undefined") return;
    localStorage.setItem("auth_token", token);
  }

  // 清除 Token
  clearToken(): void {
    if (typeof window === "undefined") return;
    localStorage.removeItem("auth_token");
  }

  // 获取当前 Token
  getCurrentToken(): string | null {
    return this.getToken();
  }
}

// 创建并导出 API 客户端实例
export const apiClient = new ApiClient();

// 导出类型
export type { RequestConfig };
