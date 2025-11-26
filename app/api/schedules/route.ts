import { NextRequest, NextResponse } from 'next/server';
import { DatabaseService } from '@/lib/db';

export async function GET() {
    try {
        const schedules = await DatabaseService.getSchedules();
        return NextResponse.json({ success: true, data: schedules });
    } catch (error: any) {
        console.error('Error fetching schedules:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}
