import { NextRequest, NextResponse } from 'next/server';
import { DatabaseService, Class } from '@/lib/db';

export async function GET() {
    try {
        const classes = await DatabaseService.getClasses();
        return NextResponse.json({ success: true, data: classes });
    } catch (error: any) {
        console.error('Error fetching classes:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const classData: Class = {
            class_number: body.class_number,
            student_count: parseInt(body.student_count),
            favorite_classroom: body.favorite_classroom || '',
            description: body.description || ''
        };

        const newClass = await DatabaseService.createClass(classData);
        return NextResponse.json({ success: true, data: newClass });
    } catch (error: any) {
        console.error('Error creating class:', error);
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
                { success: false, error: 'Class ID is required' },
                { status: 400 }
            );
        }

        const updatedClass = await DatabaseService.updateClass(id, updates);
        return NextResponse.json({ success: true, data: updatedClass });
    } catch (error: any) {
        console.error('Error updating class:', error);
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
                { success: false, error: 'Class ID is required' },
                { status: 400 }
            );
        }

        await DatabaseService.deleteClass(parseInt(id));
        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('Error deleting class:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}
