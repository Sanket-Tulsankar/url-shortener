import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { nanoid } from 'nanoid';

// Validate URL format
function isValidUrl(url: string): boolean {
    try {
        const urlObj = new URL(url);
        return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
    } catch {
        return false;
    }
}

// Validate code format (6-8 alphanumeric characters)
function isValidCode(code: string): boolean {
    return /^[A-Za-z0-9]{6,8}$/.test(code);
}

// POST - Create new link
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { targetUrl, code } = body;

        // Validate target URL
        if (!targetUrl || typeof targetUrl !== 'string') {
            return NextResponse.json(
                { error: 'Target URL is required' },
                { status: 400 }
            );
        }

        if (!isValidUrl(targetUrl)) {
            return NextResponse.json(
                { error: 'Invalid URL format' },
                { status: 400 }
            );
        }

        // Generate or validate code
        let shortCode = code;

        if (shortCode) {
            // Custom code provided
            if (!isValidCode(shortCode)) {
                return NextResponse.json(
                    { error: 'Code must be 6-8 alphanumeric characters' },
                    { status: 400 }
                );
            }

            // Check if code already exists
            const existing = await prisma.link.findUnique({
                where: { code: shortCode }
            });

            if (existing) {
                return NextResponse.json(
                    { error: 'Code already exists' },
                    { status: 409 }
                );
            }
        } else {
            // Generate unique code
            let attempts = 0;
            const maxAttempts = 10;

            while (attempts < maxAttempts) {
                shortCode = nanoid(8);
                const existing = await prisma.link.findUnique({
                    where: { code: shortCode }
                });

                if (!existing) break;
                attempts++;
            }

            if (attempts === maxAttempts) {
                return NextResponse.json(
                    { error: 'Failed to generate unique code' },
                    { status: 500 }
                );
            }
        }

        // Create link
        const link = await prisma.link.create({
            data: {
                code: shortCode,
                targetUrl: targetUrl,
            }
        });

        return NextResponse.json(link, { status: 201 });
    } catch (error) {
        console.error('Error creating link:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// GET - List all links
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const search = searchParams.get('search');

        let links;

        if (search) {
            links = await prisma.link.findMany({
                where: {
                    OR: [
                        { code: { contains: search, mode: 'insensitive' } },
                        { targetUrl: { contains: search, mode: 'insensitive' } }
                    ]
                },
                orderBy: { createdAt: 'desc' }
            });
        } else {
            links = await prisma.link.findMany({
                orderBy: { createdAt: 'desc' }
            });
        }

        return NextResponse.json(links);
    } catch (error) {
        console.error('Error fetching links:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}