import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, Database, Lock, Server } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mb-4">
            MyApp 前端测试平台
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400">
            测试 myapp-banked 后端 API 功能
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-blue-500" />
                API 测试页面
              </CardTitle>
              <CardDescription>
                测试后端 API 连接和功能
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/test-api">
                <Button className="w-full">前往测试页面</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Server className="h-5 w-5 text-green-500" />
                项目信息
              </CardTitle>
              <CardDescription>
                查看项目技术栈和配置
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <div><strong>前端:</strong> Next.js 16 + React 19</div>
                <div><strong>后端:</strong> NestJS 11 (localhost:3001)</div>
                <div><strong>样式:</strong> TailwindCSS 4</div>
                <div><strong>语言:</strong> TypeScript 5</div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5 text-purple-500" />
                测试功能
              </CardTitle>
              <CardDescription>
                支持的测试内容
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-1 text-sm text-slate-600 dark:text-slate-400">
                <li>• 健康检查</li>
                <li>• 用户认证 (登录/注册)</li>
                <li>• 业务 API 测试</li>
                <li>• JWT Token 管理</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5 text-orange-500" />
                后端配置
              </CardTitle>
              <CardDescription>
                API 服务地址
              </CardDescription>
            </CardHeader>
            <CardContent>
              <code className="text-sm bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                http://localhost:3001
              </code>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
