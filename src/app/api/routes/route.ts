import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { RouteSchema } from '@/lib/validations/route';
import { ZodError } from 'zod';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    
    const routes = await prisma.route.findMany({
      where: status ? { status: status as any } : {},
      include: {
        stops: {
          include: {
            customer: true
          },
          orderBy: { stopOrder: 'asc' }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ routes });
  } catch (error) {
    console.error('Error fetching routes:', error);
    return NextResponse.json(
      { error: 'Failed to fetch routes' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = RouteSchema.parse(body);

    const route = await prisma.route.create({
      data: {
        name: validatedData.name,
        startLocation: validatedData.startLocation,
        status: 'DRAFT',
        stops: {
          create: validatedData.customerIds.map((customerId, index) => ({
            customerId,
            stopOrder: index + 1,
            status: 'PENDING'
          }))
        }
      },
      include: {
        stops: {
          include: {
            customer: true
          },
          orderBy: { stopOrder: 'asc' }
        }
      }
    });

    return NextResponse.json({ route }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Error creating route:', error);
    return NextResponse.json(
      { error: 'Failed to create route' },
      { status: 500 }
    );
  }
}