import { NextRequest, NextResponse } from 'next/server';
import { parseScheduleExcel } from '@/lib/excel';
import { DatabaseService } from '@/lib/db';

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const file = formData.get('file') as File;

        if (!file) {
            return NextResponse.json(
                { success: false, error: '请上传文件' },
                { status: 400 }
            );
        }

        // 验证文件类型
        if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
            return NextResponse.json(
                { success: false, error: '只支持 Excel 文件格式 (.xlsx, .xls)' },
                { status: 400 }
            );
        }

        // 解析 Excel 文件
        const parsed = await parseScheduleExcel(file, file.name);

        if (parsed.errors.length > 0) {
            return NextResponse.json({
                success: false,
                error: '文件解析出现错误',
                details: parsed.errors,
                partialData: parsed.courses
            }, { status: 400 });
        }

        // 保存到数据库
        const savedCourses = [];
        for (const course of parsed.courses) {
            const saved = await DatabaseService.createSchedule(course);
            savedCourses.push(saved);
        }

        return NextResponse.json({
            success: true,
            message: `成功导入 ${savedCourses.length} 条记录`,
            data: {
                filename: parsed.filename,
                count: savedCourses.length,
                courses: savedCourses
            }
        });
    } catch (error: any) {
        console.error('Error uploading file:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}
