import { NextRequest, NextResponse } from 'next/server';
import { DatabaseService } from '@/lib/db';
import { AutoScheduler } from '@/lib/scheduler';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { scheduleIds, options } = body;

        // 获取需要排课的记录
        const allSchedules = await DatabaseService.getSchedules();
        const schedulesToProcess = scheduleIds
            ? allSchedules.filter(s => scheduleIds.includes(s.id))
            : allSchedules.filter(s => !s.assigned_classroom);

        if (schedulesToProcess.length === 0) {
            return NextResponse.json({
                success: false,
                error: '没有需要排课的记录'
            }, { status: 400 });
        }

        // 获取教室和班级信息
        const classrooms = await DatabaseService.getClassrooms();
        const classes = await DatabaseService.getClasses();

        // 执行自动排课
        const scheduler = new AutoScheduler(classrooms, classes);
        const { results, summary } = await scheduler.schedule(schedulesToProcess, options);

        // 更新数据库
        for (const result of results) {
            if (result.assignedClassroom) {
                await DatabaseService.updateSchedule(result.scheduleId, {
                    assigned_classroom: result.assignedClassroom
                });
            }
        }

        return NextResponse.json({
            success: true,
            data: {
                results,
                summary
            }
        });
    } catch (error: any) {
        console.error('Error auto-scheduling:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}
