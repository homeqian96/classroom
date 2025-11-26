import { NextRequest, NextResponse } from 'next/server';
import { DatabaseService, Course } from '@/lib/db';

export async function GET() {
    try {
        const courses = await DatabaseService.getCourses();
        return NextResponse.json({ success: true, data: courses });
    } catch (error: any) {
        console.error('Error fetching courses:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const course: Course = {
            abbreviation: body.abbreviation,
            course_name_cn: body.course_name_cn,
            course_name_en: body.course_name_en,
            credits: parseFloat(body.credits)
        };

        const newCourse = await DatabaseService.createCourse(course);
        return NextResponse.json({ success: true, data: newCourse });
    } catch (error: any) {
        console.error('Error creating course:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}

export async function PUT(request: NextRequest) {
    try {
        const body = await request.json();
        const { id, ...updates } = body;

        if (!id) {
            return NextResponse.json(
                { success: false, error: 'Course ID is required' },
                { status: 400 }
            );
        }

        const updatedCourse = await DatabaseService.updateCourse(id, updates);
        return NextResponse.json({ success: true, data: updatedCourse });
    } catch (error: any) {
        console.error('Error updating course:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json(
                { success: false, error: 'Course ID is required' },
                { status: 400 }
            );
        }

        await DatabaseService.deleteCourse(parseInt(id));
        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('Error deleting course:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}
