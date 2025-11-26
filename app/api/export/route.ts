import { NextRequest, NextResponse } from 'next/server';
import { DatabaseService } from '@/lib/db';
import { exportScheduleToExcel, exportClassroomUsageToExcel } from '@/lib/excel';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const type = searchParams.get('type') || 'schedule';

        const schedules = await DatabaseService.getSchedules();

        let buffer: Buffer;
        let filename: string;

        if (type === 'classroom-usage') {
            buffer = exportClassroomUsageToExcel(schedules);
            filename = 'classroom_usage.xlsx';
        } else {
            buffer = exportScheduleToExcel(schedules);
            filename = 'scheduled_courses.xlsx';
        }

        return new NextResponse(buffer, {
            headers: {
                'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'Content-Disposition': `attachment; filename="${filename}"`,
            },
        });
    } catch (error: any) {
        console.error('Error exporting:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}
