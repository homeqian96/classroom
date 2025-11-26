'use client';

import { useState } from 'react';
import { Upload, Play, Download, AlertCircle, CheckCircle, XCircle } from 'lucide-react';

export default function SchedulePage() {
    const [uploading, setUploading] = useState(false);
    const [scheduling, setScheduling] = useState(false);
    const [uploadResult, setUploadResult] = useState<any>(null);
    const [scheduleResult, setScheduleResult] = useState<any>(null);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        setUploadResult(null);
        setScheduleResult(null);

        try {
            const formData = new FormData();
            formData.append('file', file);

            const response = await fetch('/api/upload', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();
            setUploadResult(data);

            if (data.success) {
                // 自动刷新排课列表（这里可以添加状态管理）
                alert(`成功上传 ${data.data.count} 条记录！`);
            }
        } catch (error: any) {
            setUploadResult({
                success: false,
                error: error.message
            });
        } finally {
            setUploading(false);
        }
    };

    const handleAutoSchedule = async () => {
        if (!confirm('确定要执行自动排课吗？这将为所有未分配教室的课程智能分配教室。')) {
            return;
        }

        setScheduling(true);
        setScheduleResult(null);

        try {
            const response = await fetch('/api/schedule/auto', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    options: {
                        preferFavoriteClassroom: true,
                        optimizeUtilization: true
                    }
                })
            });

            const data = await response.json();
            setScheduleResult(data);

            if (data.success) {
                const summary = data.data.summary;
                alert(`排课完成！
总计: ${summary.total} 条
成功: ${summary.assigned} 条
冲突: ${summary.conflicts} 条
利用率: ${(summary.utilizationRate * 100).toFixed(1)}%`);
            }
        } catch (error: any) {
            setScheduleResult({
                success: false,
                error: error.message
            });
        } finally {
            setScheduling(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <h1 className="text-3xl font-bold mb-8">排课管理</h1>

            {/* 上传区域 */}
            <div className="bg-white rounded-2xl p-8 shadow-lg mb-8">
                <h2 className="text-xl font-bold mb-4 flex items-center">
                    <Upload className="w-6 h-6 mr-3 text-blue-600" />
                    上传课程表
                </h2>

                <div className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center hover:border-blue-500 transition-colors">
                    <input
                        type="file"
                        accept=".xlsx,.xls"
                        onChange={handleFileUpload}
                        className="hidden"
                        id="file-upload"
                        disabled={uploading}
                    />
                    <label htmlFor="file-upload" className="cursor-pointer">
                        <Upload className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                        <p className="text-lg font-semibold mb-2">
                            {uploading ? '上传中...' : '点击选择 Excel 文件'}
                        </p>
                        <p className="text-sm text-gray-500">
                            支持 .xlsx 和 .xls 格式
                        </p>
                    </label>
                </div>

                {/* 上传结果 */}
                {uploadResult && (
                    <div className={`mt-6 p-4 rounded-lg ${uploadResult.success
                            ? 'bg-green-50 border border-green-200'
                            : 'bg-red-50 border border-red-200'
                        }`}>
                        <div className="flex items-start">
                            {uploadResult.success ? (
                                <CheckCircle className="w-5 h-5 text-green-600 mr-3 mt-0.5" />
                            ) : (
                                <XCircle className="w-5 h-5 text-red-600 mr-3 mt-0.5" />
                            )}
                            <div>
                                <p className={`font-semibold ${uploadResult.success ? 'text-green-900' : 'text-red-900'
                                    }`}>
                                    {uploadResult.success ? uploadResult.message : uploadResult.error}
                                </p>
                                {uploadResult.details && uploadResult.details.length > 0 && (
                                    <ul className="mt-2 text-sm text-red-700 space-y-1">
                                        {uploadResult.details.slice(0, 5).map((err: string, i: number) => (
                                            <li key={i}>• {err}</li>
                                        ))}
                                        {uploadResult.details.length > 5 && (
                                            <li>... 还有 {uploadResult.details.length - 5} 个错误</li>
                                        )}
                                    </ul>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* 自动排课 */}
            <div className="bg-white rounded-2xl p-8 shadow-lg mb-8">
                <h2 className="text-xl font-bold mb-4 flex items-center">
                    <Play className="w-6 h-6 mr-3 text-purple-600" />
                    自动排课
                </h2>

                <p className="text-gray-600 mb-6">
                    智能分配教室，优先匹配首选教室，自动避免时间冲突，优化教室利用率。
                </p>

                <button
                    onClick={handleAutoSchedule}
                    disabled={scheduling}
                    className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-8 py-3 rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {scheduling ? (
                        <>
                            <div className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                            排课中...
                        </>
                    ) : (
                        <>
                            <Play className="w-5 h-5 inline mr-2" />
                            开始自动排课
                        </>
                    )}
                </button>

                {/* 排课结果 */}
                {scheduleResult && (
                    <div className={`mt-6 p-6 rounded-lg ${scheduleResult.success
                            ? 'bg-blue-50 border border-blue-200'
                            : 'bg-red-50 border border-red-200'
                        }`}>
                        {scheduleResult.success ? (
                            <div>
                                <h3 className="font-bold text-blue-900 mb-4">排课结果</h3>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div className="bg-white rounded-lg p-4">
                                        <p className="text-sm text-gray-600">总计</p>
                                        <p className="text-2xl font-bold text-gray-900">
                                            {scheduleResult.data.summary.total}
                                        </p>
                                    </div>
                                    <div className="bg-white rounded-lg p-4">
                                        <p className="text-sm text-gray-600">成功分配</p>
                                        <p className="text-2xl font-bold text-green-600">
                                            {scheduleResult.data.summary.assigned}
                                        </p>
                                    </div>
                                    <div className="bg-white rounded-lg p-4">
                                        <p className="text-sm text-gray-600">冲突</p>
                                        <p className="text-2xl font-bold text-orange-600">
                                            {scheduleResult.data.summary.conflicts}
                                        </p>
                                    </div>
                                    <div className="bg-white rounded-lg p-4">
                                        <p className="text-sm text-gray-600">利用率</p>
                                        <p className="text-2xl font-bold text-blue-600">
                                            {(scheduleResult.data.summary.utilizationRate * 100).toFixed(1)}%
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-start">
                                <XCircle className="w-5 h-5 text-red-600 mr-3 mt-0.5" />
                                <p className="text-red-900">{scheduleResult.error}</p>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* 导出功能 */}
            <div className="bg-white rounded-2xl p-8 shadow-lg">
                <h2 className="text-xl font-bold mb-4 flex items-center">
                    <Download className="w-6 h-6 mr-3 text-green-600" />
                    导出课表
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <a
                        href="/api/export?type=schedule"
                        className="flex items-center justify-center bg-green-50 border-2 border-green-200 rounded-xl p-6 hover:bg-green-100 transition-colors"
                    >
                        <Download className="w-5 h-5 text-green-600 mr-3" />
                        <span className="font-semibold text-green-900">导出完整课表</span>
                    </a>

                    <a
                        href="/api/export?type=classroom-usage"
                        className="flex items-center justify-center bg-blue-50 border-2 border-blue-200 rounded-xl p-6 hover:bg-blue-100 transition-colors"
                    >
                        <Download className="w-5 h-5 text-blue-600 mr-3" />
                        <span className="font-semibold text-blue-900">导出教室使用情况</span>
                    </a>
                </div>
            </div>

            {/* 使用提示 */}
            <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-xl p-6">
                <h3 className="font-bold text-yellow-900 mb-2 flex items-center">
                    <AlertCircle className="w-5 h-5 mr-2" />
                    注意事项
                </h3>
                <ul className="text-yellow-800 space-y-1 text-sm">
                    <li>• Excel 文件应包含：日期、课程、班级、学生人数、时间段等列</li>
                    <li>• 上传前请确保课程、教室、班级信息已在系统中配置</li>
                    <li>• 自动排课会覆盖之前的教室分配结果</li>
                    <li>• 标记为"TBC"的课程将不会分配教室</li>
                </ul>
            </div>
        </div>
    );
}
