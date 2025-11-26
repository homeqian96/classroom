import { NextRequest, NextResponse } from 'next/server';
import { DatabaseService, Classroom } from '@/lib/db';

export async function GET() {
    try {
        const classrooms = await DatabaseService.getClassrooms();
        return NextResponse.json({ success: true, data: classrooms });
    } catch (error: any) {
        console.error('Error fetching classrooms:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const classroom: Classroom = {
            name: body.name,
            capacity: parseInt(body.capacity),
            priority: parseInt(body.priority),
            building: body.building || ''
        };

        const newClassroom = await DatabaseService.createClassroom(classroom);
        return NextResponse.json({ success: true, data: newClassroom });
    } catch (error: any) {
        console.error('Error creating classroom:', error);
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
                { success: false, error: 'Classroom ID is required' },
                { status: 400 }
            );
        }

        const updatedClassroom = await DatabaseService.updateClassroom(id, updates);
        return NextResponse.json({ success: true, data: updatedClassroom });
    } catch (error: any) {
        console.error('Error updating classroom:', error);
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
                { success: false, error: 'Classroom ID is required' },
                { status: 400 }
            );
        }

        await DatabaseService.deleteClassroom(parseInt(id));
        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('Error deleting classroom:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}
