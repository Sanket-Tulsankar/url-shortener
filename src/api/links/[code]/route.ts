import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// GET - Get single link stats
export async function GET(
    request: NextRequest,
    { params }: { params: { code: string } }
) {
    try {
        const link = await prisma.link.findUnique({
            where: { code: params.code }
        });

        if (!link) {
            return NextResponse.json(
                { error: 'Link not found' },
                { status: 404 }
            );
        }

        return NextResponse.json(link);
    } catch (error) {
        console.error('Error fetching link:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// DELETE - Delete link
export async function DELETE(
    request: NextRequest,
    { params }: { params: { code: string } }
) {
    try {
        const link = await prisma.link.findUnique({
            where: { code: params.code }
        });

        if (!link) {
            return NextResponse.json(
                { error: 'Link not found' },
                { status: 404 }
            );
        }

        await prisma.link.delete({
            where: { code: params.code }
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting link:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
