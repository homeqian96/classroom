'use client';

import { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, School } from 'lucide-react';

interface Classroom {
    id: number;
    name: string;
    capacity: number;
    priority: number;
    building: string;
}

export default function ClassroomsPage() {
    const [classrooms, setClassrooms] = useState<Classroom[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchClassrooms();
    }, []);

    const fetchClassrooms = async () => {
        try {
            const response = await fetch('/api/classrooms');
            const data = await response.json();
            if (data.success) {
                setClassrooms(data.data);
            }
        } catch (error) {
            console.error('Error fetching classrooms:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('确定要删除此教室吗？')) return;

        try {
            const response = await fetch(`/api/classrooms?id=${id}`, {
                method: 'DELETE'
            });
            const data = await response.json();
            if (data.success) {
                fetchClassrooms();
                alert('删除成功！');
            }
        } catch (error) {
            console.error('Error deleting classroom:', error);
            alert('删除失败');
        }
    };

    const getPriorityColor = (priority: number) => {
        if (priority <= 5) return 'bg-green-100 text-green-800';
        if (priority <= 15) return 'bg-blue-100 text-blue-800';
        if (priority <= 30) return 'bg-yellow-100 text-yellow-800';
        return 'bg-gray-100 text-gray-800';
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold">教室管理</h1>
                <button className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all flex items-center">
                    <Plus className="w-5 h-5 mr-2" />
                    添加教室
                </button>
            </div>

            {/* 教室卡片网格 */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading ? (
                    <div className="col-span-full text-center py-12 text-gray-500">
                        加载中...
                    </div>
                ) : classrooms.length === 0 ? (
                    <div className="col-span-full text-center py-12 text-gray-500">
                        暂无教室数据
                    </div>
                ) : (
                    classrooms.map((classroom) => (
                        <div
                            key={classroom.id}
                            className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center">
                                    <div className="bg-gradient-to-br from-purple-500 to-pink-500 p-3 rounded-xl mr-3">
                                        <School className="w-6 h-6 text-white" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg text-gray-900">{classroom.name}</h3>
                                        {classroom.building && (
                                            <p className="text-sm text-gray-500">{classroom.building}</p>
                                        )}
                                    </div>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getPriorityColor(classroom.priority)}`}>
                                    优先级 {classroom.priority}
                                </span>
                            </div>

                            <div className="mb-4">
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-gray-600">容量</span>
                                    <span className="font-bold text-2xl text-gray-900">{classroom.capacity}</span>
                                </div>
                            </div>

                            <div className="flex space-x-2 pt-4 border-t border-gray-100">
                                <button className="flex-1 bg-blue-50 text-blue-600 py-2 rounded-lg hover:bg-blue-100 transition-colors flex items-center justify-center">
                                    <Edit2 className="w-4 h-4 mr-1" />
                                    编辑
                                </button>
                                <button
                                    onClick={() => handleDelete(classroom.id)}
                                    className="flex-1 bg-red-50 text-red-600 py-2 rounded-lg hover:bg-red-100 transition-colors flex items-center justify-center"
                                >
                                    <Trash2 className="w-4 h-4 mr-1" />
                                    删除
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* 统计信息 */}
            <div className="mt-8 bg-white rounded-2xl p-6 shadow-lg">
                <h2 className="text-xl font-bold mb-4">教室统计</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                        <p className="text-sm text-gray-600">教室总数</p>
                        <p className="text-2xl font-bold text-gray-900">{classrooms.length}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-600">总容量</p>
                        <p className="text-2xl font-bold text-gray-900">
                            {classrooms.reduce((sum, r) => sum + (r.capacity < 1000 ? r.capacity : 0), 0)}
                        </p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-600">平均容量</p>
                        <p className="text-2xl font-bold text-gray-900">
                            {classrooms.length > 0
                                ? Math.round(
                                    classrooms
                                        .filter(r => r.capacity < 1000)
                                        .reduce((sum, r) => sum + r.capacity, 0) / classrooms.filter(r => r.capacity < 1000).length
                                )
                                : 0}
                        </p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-600">最大容量</p>
                        <p className="text-2xl font-bold text-gray-900">
                            {classrooms.length > 0
                                ? Math.max(...classrooms.filter(r => r.capacity < 1000).map(r => r.capacity))
                                : 0}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
