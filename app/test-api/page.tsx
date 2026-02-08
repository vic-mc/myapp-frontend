"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Activity,
  CheckCircle2,
  XCircle,
  Loader2,
  RefreshCw,
  Copy,
  Trash2,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Send,
} from "lucide-react";
import { apiClient, type HealthCheckResponse, type AuthResponse, type User as UserType } from "@/lib/api";
import { formatJson, formatTimestamp } from "@/lib/utils";

// 请求日志接口
interface RequestLog {
  id: string;
  timestamp: Date;
  method: string;
  url: string;
  status: number;
  success: boolean;
  duration: number;
  request?: unknown;
  response?: unknown;
  error?: string;
}

export default function TestApiPage() {
  const [isHealthy, setIsHealthy] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [healthData, setHealthData] = useState<HealthCheckResponse | null>(null);
  const [logs, setLogs] = useState<RequestLog[]>([]);

  // 认证相关状态
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [showTokenInfo, setShowTokenInfo] = useState(false);

  // 业务 API 测试相关状态
  const [apiMethod, setApiMethod] = useState<"" | "GET" | "POST" | "PUT" | "DELETE" | "PATCH">("GET");
  const [apiEndpoint, setApiEndpoint] = useState("");
  const [apiBody, setApiBody] = useState("{}");
  const [apiIncludeAuth, setApiIncludeAuth] = useState(false);
  const [apiResponse, setApiResponse] = useState<{ status: number; data: unknown; error?: string } | null>(null);
  const [isApiLoading, setIsApiLoading] = useState(false);

  // 添加日志的辅助函数
  const addLog = (log: RequestLog) => {
    setLogs((prev) => [log, ...prev]);
  };

  // 测试健康检查
  const testHealthCheck = async () => {
    setIsLoading(true);
    const startTime = Date.now();

    try {
      const response = await apiClient.get<HealthCheckResponse>("/health");
      const duration = Date.now() - startTime;

      const log: RequestLog = {
        id: Date.now().toString(),
        timestamp: new Date(),
        method: "GET",
        url: "/health",
        status: response.statusCode,
        success: !response.error,
        duration,
        response: response.data,
        error: response.error,
      };

      addLog(log);

      if (response.data) {
        setHealthData(response.data);
        setIsHealthy(response.statusCode === 200);
      } else {
        setIsHealthy(false);
      }
    } catch (error) {
      const duration = Date.now() - startTime;
      setIsHealthy(false);

      const log: RequestLog = {
        id: Date.now().toString(),
        timestamp: new Date(),
        method: "GET",
        url: "/health",
        status: 0,
        success: false,
        duration,
        error: error instanceof Error ? error.message : "未知错误",
      };

      addLog(log);
    } finally {
      setIsLoading(false);
    }
  };

  // 测试登录
  const testLogin = async () => {
    setIsAuthLoading(true);
    setAuthError(null);
    const startTime = Date.now();

    try {
      const response = await apiClient.post<AuthResponse>(
        "/auth/login",
        { email: authEmail, password: authPassword }
      );
      const duration = Date.now() - startTime;

      const log: RequestLog = {
        id: Date.now().toString(),
        timestamp: new Date(),
        method: "POST",
        url: "/auth/login",
        status: response.statusCode,
        success: !response.error && !!response.data,
        duration,
        request: { email: authEmail, password: "***" },
        response: response.data,
        error: response.error,
      };

      addLog(log);

      if (response.data && response.data.access_token) {
        apiClient.setToken(response.data.access_token);
        if (response.data.user) {
          setCurrentUser(response.data.user);
        }
        setShowTokenInfo(true);
      } else {
        setAuthError(response.error || "登录失败");
      }
    } catch (error) {
      const duration = Date.now() - startTime;
      const errorMsg = error instanceof Error ? error.message : "未知错误";

      const log: RequestLog = {
        id: Date.now().toString(),
        timestamp: new Date(),
        method: "POST",
        url: "/auth/login",
        status: 0,
        success: false,
        duration,
        request: { email: authEmail, password: "***" },
        error: errorMsg,
      };

      addLog(log);
      setAuthError(errorMsg);
    } finally {
      setIsAuthLoading(false);
    }
  };

  // 测试注册
  const testRegister = async () => {
    setIsAuthLoading(true);
    setAuthError(null);
    const startTime = Date.now();

    try {
      const response = await apiClient.post<AuthResponse>(
        "/auth/register",
        { email: authEmail, password: authPassword, name: authName }
      );
      const duration = Date.now() - startTime;

      const log: RequestLog = {
        id: Date.now().toString(),
        timestamp: new Date(),
        method: "POST",
        url: "/auth/register",
        status: response.statusCode,
        success: !response.error && !!response.data,
        duration,
        request: { email: authEmail, password: "***", name: authName },
        response: response.data,
        error: response.error,
      };

      addLog(log);

      if (response.data && response.data.access_token) {
        apiClient.setToken(response.data.access_token);
        if (response.data.user) {
          setCurrentUser(response.data.user);
        }
        setShowTokenInfo(true);
        setAuthError(null);
      } else {
        setAuthError(response.error || "注册失败");
      }
    } catch (error) {
      const duration = Date.now() - startTime;
      const errorMsg = error instanceof Error ? error.message : "未知错误";

      const log: RequestLog = {
        id: Date.now().toString(),
        timestamp: new Date(),
        method: "POST",
        url: "/auth/register",
        status: 0,
        success: false,
        duration,
        request: { email: authEmail, password: "***", name: authName },
        error: errorMsg,
      };

      addLog(log);
      setAuthError(errorMsg);
    } finally {
      setIsAuthLoading(false);
    }
  };

  // 测试获取当前用户信息
  const testGetProfile = async () => {
    setIsAuthLoading(true);
    const startTime = Date.now();

    try {
      const response = await apiClient.get<UserType>("/auth/profile", { includeAuth: true });
      const duration = Date.now() - startTime;

      const log: RequestLog = {
        id: Date.now().toString(),
        timestamp: new Date(),
        method: "GET",
        url: "/auth/profile",
        status: response.statusCode,
        success: !response.error && !!response.data,
        duration,
        response: response.data,
        error: response.error,
      };

      addLog(log);

      if (response.data) {
        setCurrentUser(response.data);
      } else {
        setAuthError(response.error || "获取用户信息失败");
      }
    } catch (error) {
      const duration = Date.now() - startTime;
      const errorMsg = error instanceof Error ? error.message : "未知错误";

      const log: RequestLog = {
        id: Date.now().toString(),
        timestamp: new Date(),
        method: "GET",
        url: "/auth/profile",
        status: 0,
        success: false,
        duration,
        error: errorMsg,
      };

      addLog(log);
      setAuthError(errorMsg);
    } finally {
      setIsAuthLoading(false);
    }
  };

  // 登出
  const handleLogout = () => {
    apiClient.clearToken();
    setCurrentUser(null);
    setShowTokenInfo(false);
    setAuthEmail("");
    setAuthPassword("");
    setAuthName("");
    setAuthError(null);
  };

  // 测试业务 API
  const testBusinessApi = async () => {
    if (!apiEndpoint || !apiMethod) return;

    setIsApiLoading(true);
    setApiResponse(null);
    const startTime = Date.now();

    try {
      let response;
      const body = apiBody ? JSON.parse(apiBody) : undefined;

      switch (apiMethod) {
        case "GET":
          response = await apiClient.get(apiEndpoint, { includeAuth: apiIncludeAuth });
          break;
        case "POST":
          response = await apiClient.post(apiEndpoint, body, { includeAuth: apiIncludeAuth });
          break;
        case "PUT":
          response = await apiClient.put(apiEndpoint, body, { includeAuth: apiIncludeAuth });
          break;
        case "DELETE":
          response = await apiClient.delete(apiEndpoint, { includeAuth: apiIncludeAuth });
          break;
        case "PATCH":
          response = await apiClient.patch(apiEndpoint, body, { includeAuth: apiIncludeAuth });
          break;
        default:
          response = { statusCode: 0, error: "不支持的 HTTP 方法" };
      }

      const duration = Date.now() - startTime;

      const log: RequestLog = {
        id: Date.now().toString(),
        timestamp: new Date(),
        method: apiMethod,
        url: apiEndpoint,
        status: response.statusCode,
        success: !response.error,
        duration,
        request: ["POST", "PUT", "PATCH"].includes(apiMethod) ? body : undefined,
        response: response.data,
        error: response.error,
      };

      addLog(log);
      setApiResponse({
        status: response.statusCode,
        data: response.data,
        error: response.error,
      });
    } catch (error) {
      const duration = Date.now() - startTime;
      const errorMsg = error instanceof Error ? error.message : "未知错误";

      const log: RequestLog = {
        id: Date.now().toString(),
        timestamp: new Date(),
        method: apiMethod,
        url: apiEndpoint,
        status: 0,
        success: false,
        duration,
        error: errorMsg,
      };

      addLog(log);
      setApiResponse({
        status: 0,
        data: null,
        error: errorMsg,
      });
    } finally {
      setIsApiLoading(false);
    }
  };

  // 页面加载时自动测试
  useEffect(() => {
    testHealthCheck();
    // 检查是否已有 token
    const existingToken = apiClient.getCurrentToken();
    if (existingToken) {
      setShowTokenInfo(true);
      testGetProfile();
    }
  }, []);

  // 清空日志
  const clearLogs = () => {
    setLogs([]);
  };

  // 复制到剪贴板
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  // 获取状态颜色
  const getStatusColor = (status: number) => {
    if (status >= 200 && status < 300) return "text-green-500";
    if (status >= 300 && status < 400) return "text-yellow-500";
    if (status >= 400 && status < 500) return "text-orange-500";
    return "text-red-500";
  };

  // 当前 token
  const currentToken = apiClient.getCurrentToken();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 p-8">
      <div className="container mx-auto max-w-7xl">
        {/* 页面标题 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mb-2">
            API 测试页面
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            测试 myapp-banked 后端 API 功能
          </p>
        </div>

        {/* 状态卡片 */}
        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">后端状态</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                {isHealthy === null ? (
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                ) : isHealthy ? (
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-500" />
                )}
                <span className="text-2xl font-bold">
                  {isHealthy === null
                    ? "检测中"
                    : isHealthy
                    ? "在线"
                    : "离线"}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                API 地址: http://localhost:3001
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">请求次数</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{logs.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                成功: {logs.filter((l) => l.success).length} | 失败:{" "}
                {logs.filter((l) => !l.success).length}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">认证状态</CardTitle>
              <User className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {currentUser ? (
                  <span className="text-green-500">已登录</span>
                ) : (
                  <span className="text-slate-400">未登录</span>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-1 truncate">
                {currentUser?.email || "-"}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* 主要内容区域 */}
        <Tabs defaultValue="health" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="health">健康检查</TabsTrigger>
            <TabsTrigger value="auth">用户认证</TabsTrigger>
            <TabsTrigger value="api">业务 API</TabsTrigger>
            <TabsTrigger value="logs">请求日志</TabsTrigger>
          </TabsList>

          {/* 健康检查标签页 */}
          <TabsContent value="health">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>健康检查</CardTitle>
                    <CardDescription>
                      测试后端服务的健康状态
                    </CardDescription>
                  </div>
                  <Button
                    onClick={testHealthCheck}
                    disabled={isLoading}
                    size="sm"
                  >
                    {isLoading ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <RefreshCw className="h-4 w-4 mr-2" />
                    )}
                    刷新
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {healthData ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-muted-foreground">
                          状态
                        </Label>
                        <div className="font-mono text-sm mt-1">
                          {healthData.status || "OK"}
                        </div>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">
                          时间戳
                        </Label>
                        <div className="font-mono text-sm mt-1">
                          {healthData.timestamp}
                        </div>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">
                          运行时间
                        </Label>
                        <div className="font-mono text-sm mt-1">
                          {healthData.uptime
                            ? `${Math.round(healthData.uptime)}s`
                            : "-"}
                        </div>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">
                          环境
                        </Label>
                        <div className="font-mono text-sm mt-1">
                          {healthData.environment || "-"}
                        </div>
                      </div>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">
                        完整响应
                      </Label>
                      <pre className="mt-2 p-4 bg-slate-100 dark:bg-slate-800 rounded-md overflow-x-auto text-xs">
                        {formatJson(healthData)}
                      </pre>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-32 text-muted-foreground">
                    等待响应...
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* 用户认证标签页 */}
          <TabsContent value="auth">
            <div className="space-y-4">
              {/* Token 信息卡片 */}
              {currentToken && (
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>JWT Token</CardTitle>
                        <CardDescription>
                          当前认证令牌信息
                        </CardDescription>
                      </div>
                      <Button
                        onClick={handleLogout}
                        size="sm"
                        variant="outline"
                      >
                        登出
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div>
                        <Label className="text-xs">Token</Label>
                        <div className="mt-1 flex gap-2">
                          <pre className="flex-1 text-xs bg-slate-100 dark:bg-slate-800 p-3 rounded overflow-x-auto">
                            {currentToken.slice(0, 50)}...
                          </pre>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => copyToClipboard(currentToken)}
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <Button
                          onClick={() => setShowTokenInfo(!showTokenInfo)}
                          variant="outline"
                          size="sm"
                        >
                          {showTokenInfo ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
                          {showTokenInfo ? "隐藏" : "显示"}完整 Token
                        </Button>
                        <Button
                          onClick={testGetProfile}
                          disabled={isAuthLoading}
                          size="sm"
                        >
                          {isAuthLoading ? (
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          ) : null}
                          获取用户信息
                        </Button>
                      </div>
                      {showTokenInfo && (
                        <div>
                          <Label className="text-xs">完整 Token</Label>
                          <pre className="mt-1 text-xs bg-slate-100 dark:bg-slate-800 p-3 rounded overflow-x-auto break-all">
                            {currentToken}
                          </pre>
                        </div>
                      )}
                      {currentUser && (
                        <div>
                          <Label className="text-xs">当前用户</Label>
                          <pre className="mt-1 text-xs bg-green-50 dark:bg-green-900/20 p-3 rounded">
                            {formatJson(currentUser)}
                          </pre>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* 登录/注册表单 */}
              {!currentToken && (
                <Card>
                  <CardHeader>
                    <CardTitle>用户认证</CardTitle>
                    <CardDescription>
                      测试登录和注册功能
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="email">邮箱</Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="email"
                            type="email"
                            placeholder="user@example.com"
                            value={authEmail}
                            onChange={(e) => setAuthEmail(e.target.value)}
                            className="pl-9"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="password">密码</Label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            placeholder="••••••••"
                            value={authPassword}
                            onChange={(e) => setAuthPassword(e.target.value)}
                            className="pl-9 pr-9"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="name">姓名（注册时使用）</Label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="name"
                            type="text"
                            placeholder="张三"
                            value={authName}
                            onChange={(e) => setAuthName(e.target.value)}
                            className="pl-9"
                          />
                        </div>
                      </div>

                      {authError && (
                        <div className="text-sm text-red-500 bg-red-50 dark:bg-red-900/20 p-3 rounded">
                          {authError}
                        </div>
                      )}

                      <div className="flex gap-2">
                        <Button
                          onClick={testLogin}
                          disabled={isAuthLoading || !authEmail || !authPassword}
                          className="flex-1"
                        >
                          {isAuthLoading ? (
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          ) : null}
                          登录
                        </Button>
                        <Button
                          onClick={testRegister}
                          disabled={isAuthLoading || !authEmail || !authPassword || !authName}
                          variant="outline"
                          className="flex-1"
                        >
                          {isAuthLoading ? (
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          ) : null}
                          注册
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* 业务 API 测试标签页 */}
          <TabsContent value="api">
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>API 请求构建器</CardTitle>
                  <CardDescription>
                    自定义测试任意 API 端点
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-[120px_1fr] gap-4">
                      <div>
                        <Label htmlFor="api-method">HTTP 方法</Label>
                        <select
                          id="api-method"
                          value={apiMethod}
                          onChange={(e) => setApiMethod(e.target.value as typeof apiMethod)}
                          className="mt-1 w-full h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                        >
                          <option value="">选择方法</option>
                          <option value="GET">GET</option>
                          <option value="POST">POST</option>
                          <option value="PUT">PUT</option>
                          <option value="DELETE">DELETE</option>
                          <option value="PATCH">PATCH</option>
                        </select>
                      </div>
                      <div>
                        <Label htmlFor="api-endpoint">API 端点</Label>
                        <Input
                          id="api-endpoint"
                          type="text"
                          placeholder="/users 或 /auth/profile"
                          value={apiEndpoint}
                          onChange={(e) => setApiEndpoint(e.target.value)}
                          className="mt-1 font-mono"
                        />
                      </div>
                    </div>

                    {["POST", "PUT", "PATCH"].includes(apiMethod) && (
                      <div>
                        <Label htmlFor="api-body">请求体（JSON）</Label>
                        <textarea
                          id="api-body"
                          value={apiBody}
                          onChange={(e) => setApiBody(e.target.value)}
                          placeholder='{"key": "value"}'
                          className="mt-1 w-full min-h-[120px] rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring font-mono"
                        />
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="api-auth"
                        checked={apiIncludeAuth}
                        onChange={(e) => setApiIncludeAuth(e.target.checked)}
                        className="h-4 w-4 rounded border-input"
                      />
                      <Label htmlFor="api-auth" className="text-sm cursor-pointer">
                        包含认证 Token（需要先登录）
                      </Label>
                    </div>

                    <Button
                      onClick={testBusinessApi}
                      disabled={isApiLoading || !apiEndpoint || !apiMethod}
                      className="w-full"
                    >
                      {isApiLoading ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4 mr-2" />
                      )}
                      发送请求
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* API 响应显示 */}
              {apiResponse && (
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>API 响应</CardTitle>
                        <CardDescription>
                          请求结果
                        </CardDescription>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-sm font-medium ${getStatusColor(apiResponse.status)}`}>
                          {apiResponse.status}
                        </span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {apiResponse.error ? (
                      <div className="text-sm text-red-500 bg-red-50 dark:bg-red-900/20 p-3 rounded">
                        {apiResponse.error}
                      </div>
                    ) : (
                      <div>
                        <Label className="text-xs">响应数据</Label>
                        <pre className="mt-2 p-4 bg-slate-100 dark:bg-slate-800 rounded-md overflow-x-auto text-xs">
                          {formatJson(apiResponse.data)}
                        </pre>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* 请求日志标签页 */}
          <TabsContent value="logs">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>请求日志</CardTitle>
                    <CardDescription>
                      查看所有 API 请求的历史记录
                    </CardDescription>
                  </div>
                  <Button
                    onClick={clearLogs}
                    disabled={logs.length === 0}
                    size="sm"
                    variant="outline"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    清空
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {logs.length === 0 ? (
                  <div className="flex items-center justify-center h-32 text-muted-foreground">
                    暂无请求记录
                  </div>
                ) : (
                  <div className="space-y-3">
                    {logs.map((log) => (
                      <div
                        key={log.id}
                        className="border rounded-lg p-3 space-y-2 hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {log.success ? (
                              <CheckCircle2 className="h-4 w-4 text-green-500" />
                            ) : (
                              <XCircle className="h-4 w-4 text-red-500" />
                            )}
                            <span className="font-mono text-sm font-medium">
                              {log.method}
                            </span>
                            <span className="text-sm text-muted-foreground">
                              {log.url}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 text-sm text-muted-foreground">
                            <span className={getStatusColor(log.status)}>
                              {log.status}
                            </span>
                            <span>{log.duration}ms</span>
                            <span>{formatTimestamp(log.timestamp)}</span>
                          </div>
                        </div>
                        {log.request != null && (
                          <div className="pl-6">
                            <Label className="text-xs">请求体</Label>
                            <pre className="mt-1 text-xs bg-slate-100 dark:bg-slate-800 p-2 rounded overflow-x-auto">
                              {String(formatJson(log.request))}
                            </pre>
                          </div>
                        )}
                        {log.response != null && (
                          <div className="pl-6">
                            <div className="flex items-center justify-between mb-1">
                              <Label className="text-xs">响应</Label>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-6 px-2"
                                onClick={() =>
                                  copyToClipboard(String(formatJson(log.response)))
                                }
                              >
                                <Copy className="h-3 w-3 mr-1" />
                                复制
                              </Button>
                            </div>
                            <pre className="text-xs bg-slate-100 dark:bg-slate-800 p-2 rounded overflow-x-auto">
                              {String(formatJson(log.response))}
                            </pre>
                          </div>
                        )}
                        {log.error && (
                          <div className="pl-6">
                            <Label className="text-xs text-red-500">
                              错误
                            </Label>
                            <div className="mt-1 text-xs bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-2 rounded">
                              {log.error}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
