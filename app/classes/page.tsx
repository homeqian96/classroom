'use client';

import { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Users } from 'lucide-react';

interface Class {
    id: number;
    class_number: string;
    student_count: number;
    favorite_classroom: string;
    description: string;
}

export default function ClassesPage() {
    const [classes, setClasses] = useState<Class[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchClasses();
    }, []);

    const fetchClasses = async () => {
        try {
            const response = await fetch('/api/classes');
            const data = await response.json();
            if (data.success) {
                setClasses(data.data);
            }
        } catch (error) {
            console.error('Error fetching classes:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('确定要删除此班级吗？')) return;

        try {
            const response = await fetch(`/api/classes?id=${id}`, {
                method: 'DELETE'
            });
            const data = await response.json();
            if (data.success) {
                fetchClasses();
                alert('删除成功！');
            }
        } catch (error) {
            console.error('Error deleting class:', error);
            alert('删除失败');
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold">班级管理</h1>
                <button className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all flex items-center">
                    <Plus className="w-5 h-5 mr-2" />
                    添加班级
                </button>
            </div>

            {/* 班级列表 */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">班级编号</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">学生人数</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">首选教室</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">备注</th>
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
                        ) : classes.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                                    暂无班级数据
                                </td>
                            </tr>
                        ) : (
                            classes.map((classItem) => (
                                <tr key={classItem.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center">
                                            <div className="bg-gradient-to-br from-green-500 to-emerald-500 p-2 rounded-lg mr-3">
                                                <Users className="w-5 h-5 text-white" />
                                            </div>
                                            <span className="font-semibold text-gray-900">{classItem.class_number}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold">
                                            {classItem.student_count} 人
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-gray-900">
                                        {classItem.favorite_classroom || (
                                            <span className="text-gray-400 italic">未设置</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-gray-600">
                                        {classItem.description || (
                                            <span className="text-gray-400 italic">-</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-right space-x-3">
                                        <button className="text-blue-600 hover:text-blue-800 inline-flex items-center">
                                            <Edit2 className="w-4 h-4 mr-1" />
                                            编辑
                                        </button>
                                        <button
                                            onClick={() => handleDelete(classItem.id)}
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
            <div className="mt-8 bg-white rounded-2xl p-6 shadow-lg">
                <h2 className="text-xl font-bold mb-4">班级统计</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                        <p className="text-sm text-gray-600">班级总数</p>
                        <p className="text-2xl font-bold text-gray-900">{classes.length}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-600">学生总数</p>
                        <p className="text-2xl font-bold text-gray-900">
                            {classes.reduce((sum, c) => sum + c.student_count, 0)}
                        </p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-600">平均班级人数</p>
                        <p className="text-2xl font-bold text-gray-900">
                            {classes.length > 0
                                ? Math.round(classes.reduce((sum, c) => sum + c.student_count, 0) / classes.length)
                                : 0}
                        </p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-600">有首选教室</p>
                        <p className="text-2xl font-bold text-gray-900">
                            {classes.filter(c => c.favorite_classroom).length}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
