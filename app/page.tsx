'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, School, Users, Calendar, Upload, Download, TrendingUp, AlertCircle } from 'lucide-react';

interface Stats {
  courses: number;
  classrooms: number;
  classes: number;
  schedules: number;
  assigned: number;
}

export default function HomePage() {
  const [stats, setStats] = useState<Stats>({
    courses: 0,
    classrooms: 0,
    classes: 0,
    schedules: 0,
    assigned: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [coursesRes, classroomsRes, classesRes, schedulesRes] = await Promise.all([
        fetch('/api/courses'),
        fetch('/api/classrooms'),
        fetch('/api/classes'),
        fetch('/api/schedules')
      ]);

      const [coursesData, classroomsData, classesData, schedulesData] = await Promise.all([
        coursesRes.json(),
        classroomsRes.json(),
        classesRes.json(),
        schedulesRes.json()
      ]);

      const schedules = schedulesData.data || [];
      const assigned = schedules.filter((s: any) => s.assigned_classroom).length;

      setStats({
        courses: coursesData.data?.length || 0,
        classrooms: classroomsData.data?.length || 0,
        classes: classesData.data?.length || 0,
        schedules: schedules.length,
        assigned
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: '课程总数',
      value: stats.courses,
      icon: BookOpen,
      color: 'from-blue-500 to-cyan-500',
      link: '/courses'
    },
    {
      title: '教室数量',
      value: stats.classrooms,
      icon: School,
      color: 'from-purple-500 to-pink-500',
      link: '/classrooms'
    },
    {
      title: '班级数量',
      value: stats.classes,
      icon: Users,
      color: 'from-green-500 to-emerald-500',
      link: '/classes'
    },
    {
      title: '排课记录',
      value: stats.schedules,
      icon: Calendar,
      color: 'from-orange-500 to-red-500',
      link: '/schedule'
    }
  ];

  const utilizationRate = stats.schedules > 0
    ? Math.round((stats.assigned / stats.schedules) * 100)
    : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* 欢迎区域 */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
          教室排课管理系统
        </h1>
        <p className="text-gray-600 text-lg">
          上海大学 MBA 中心 - 智能化教室资源管理平台
        </p>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <Link
              key={index}
              href={card.link}
              className="group"
            >
              <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                <div className="flex items-center justify-between mb-4">
                  <div className={`bg-gradient-to-br ${card.color} p-3 rounded-xl`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <TrendingUp className="w-5 h-5 text-gray-400 group-hover:text-green-500 transition-colors" />
                </div>
                <h3 className="text-gray-600 text-sm mb-1">{card.title}</h3>
                <p className="text-3xl font-bold text-gray-900">{loading ? '...' : card.value}</p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* 排课进度 */}
      <div className="bg-white rounded-2xl p-8 shadow-lg mb-12">
        <h2 className="text-2xl font-bold mb-6 flex items-center">
          <Calendar className="w-6 h-6 mr-3 text-blue-600" />
          排课进度
        </h2>
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-gray-600">已分配教室</span>
            <span className="text-2xl font-bold text-blue-600">{stats.assigned} / {stats.schedules}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
            <div
              className="bg-gradient-to-r from-blue-500 to-purple-600 h-full rounded-full transition-all duration-1000"
              style={{ width: `${utilizationRate}%` }}
            />
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-500">完成率</span>
            <span className="font-semibold text-blue-600">{utilizationRate}%</span>
          </div>
        </div>
      </div>

      {/* 快速操作 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          href="/schedule"
          className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
        >
          <Upload className="w-12 h-12 mb-4" />
          <h3 className="text-xl font-bold mb-2">上传课表</h3>
          <p className="text-blue-100">上传 Excel 课程表文件</p>
        </Link>

        <Link
          href="/schedule"
          className="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
        >
          <AlertCircle className="w-12 h-12 mb-4" />
          <h3 className="text-xl font-bold mb-2">自动排课</h3>
          <p className="text-purple-100">智能分配教室资源</p>
        </Link>

        <a
          href="/api/export?type=schedule"
          className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
        >
          <Download className="w-12 h-12 mb-4" />
          <h3 className="text-xl font-bold mb-2">导出课表</h3>
          <p className="text-green-100">下载完整排课结果</p>
        </a>
      </div>

      {/* 系统说明 */}
      <div className="mt-12 bg-blue-50 border border-blue-200 rounded-xl p-6">
        <h3 className="font-bold text-blue-900 mb-2 flex items-center">
          <AlertCircle className="w-5 h-5 mr-2" />
          使用说明
        </h3>
        <ul className="text-blue-800 space-y-1 text-sm">
          <li>• 首次使用请先在各管理页面配置课程、教室、班级信息</li>
          <li>• 在"排课"页面上传 Excel 课表文件，系统将自动解析</li>
          <li>• 点击"自动排课"按钮，系统将智能分配教室</li>
          <li>• 可随时导出课表或查看教室使用情况</li>
        </ul>
      </div>
    </div>
  );
}
