import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { BookOpen, School, Users, Calendar } from "lucide-react";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "教室排课系统 - Classroom Scheduler",
  description: "上海大学 MBA 中心教室排课管理系统",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className={inter.className}>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
          {/* 导航栏 */}
          <nav className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center h-16">
                <Link href="/" className="flex items-center space-x-3">
                  <div className="bg-gradient-to-br from-blue-600 to-purple-600 p-2 rounded-lg">
                    <School className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    教室排课系统
                  </span>
                </Link>

                <div className="flex space-x-6">
                  <Link
                    href="/courses"
                    className="flex items-center space-x-2 text-gray-700 hover:text-blue-600 transition-colors"
                  >
                    <BookOpen className="w-5 h-5" />
                    <span>课程管理</span>
                  </Link>
                  <Link
                    href="/classrooms"
                    className="flex items-center space-x-2 text-gray-700 hover:text-blue-600 transition-colors"
                  >
                    <School className="w-5 h-5" />
                    <span>教室管理</span>
                  </Link>
                  <Link
                    href="/classes"
                    className="flex items-center space-x-2 text-gray-700 hover:text-blue-600 transition-colors"
                  >
                    <Users className="w-5 h-5" />
                    <span>班级管理</span>
                  </Link>
                  <Link
                    href="/schedule"
                    className="flex items-center space-x-2 text-gray-700 hover:text-blue-600 transition-colors"
                  >
                    <Calendar className="w-5 h-5" />
                    <span>排课</span>
                  </Link>
                </div>
              </div>
            </div>
          </nav>

          {/* 主内容 */}
          <main>{children}</main>

          {/* 页脚 */}
          <footer className="bg-white/50 backdrop-blur-sm border-t border-gray-200 mt-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <div className="text-center text-gray-600">
                <p>© 2025 上海大学 MBA 中心 - 教室排课系统</p>
                <p className="text-sm mt-2">Powered by Next.js & Vercel</p>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
