'use client';

import { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Search } from 'lucide-react';

interface Course {
    id: number;
    abbreviation: string;
    course_name_cn: string;
    course_name_en: string;
    credits: number;
}

export default function CoursesPage() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingCourse, setEditingCourse] = useState<Course | null>(null);

    useEffect(() => {
        fetchCourses();
    }, []);

    const fetchCourses = async () => {
        try {
            const response = await fetch('/api/courses');
            const data = await response.json();
            if (data.success) {
                setCourses(data.data);
            }
        } catch (error) {
            console.error('Error fetching courses:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('确定要删除此课程吗？')) return;

        try {
            const response = await fetch(`/api/courses?id=${id}`, {
                method: 'DELETE'
            });
            const data = await response.json();
            if (data.success) {
                fetchCourses();
                alert('删除成功！');
            }
        } catch (error) {
            console.error('Error deleting course:', error);
            alert('删除失败');
        }
    };

    const filteredCourses = courses.filter(course =>
        course.course_name_cn.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.course_name_en.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.abbreviation.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold">课程管理</h1>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all flex items-center"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    添加课程
                </button>
            </div>

            {/* 搜索栏 */}
            <div className="bg-white rounded-2xl p-6 shadow-lg mb-6">
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="搜索课程名称或缩写..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                </div>
            </div>

            {/* 课程列表 */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">缩写</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">中文名称</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">英文名称</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">学分</th>
                            <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">操作</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {loading ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                                    加载中...
                                </td>
                            </tr>
                        ) : filteredCourses.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                                    {searchTerm ? '未找到匹配的课程' : '暂无课程数据'}
                                </td>
                            </tr>
                        ) : (
                            filteredCourses.map((course) => (
                                <tr key={course.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4">
                                        <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold">
                                            {course.abbreviation}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 font-medium text-gray-900">{course.course_name_cn}</td>
                                    <td className="px-6 py-4 text-gray-600">{course.course_name_en}</td>
                                    <td className="px-6 py-4 text-gray-900">{course.credits}</td>
                                    <td className="px-6 py-4 text-right space-x-3">
                                        <button
                                            onClick={() => setEditingCourse(course)}
                                            className="text-blue-600 hover:text-blue-800 inline-flex items-center"
                                        >
                                            <Edit2 className="w-4 h-4 mr-1" />
                                            编辑
                                        </button>
                                        <button
                                            onClick={() => handleDelete(course.id)}
                                            className="text-red-600 hover:text-red-800 inline-flex items-center"
                                        >
                                            <Trash2 className="w-4 h-4 mr-1" />
                                            删除
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* 统计信息 */}
            <div className="mt-6 text-center text-gray-600">
                共 {filteredCourses.length} 门课程
                {searchTerm && ` (从 ${courses.length} 门中筛选)`}
            </div>
        </div>
    );
}
