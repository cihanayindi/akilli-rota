import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { RouteUpdateSchema } from '@/lib/validations/route';
import { ZodError } from 'zod';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

type Params = {
  params: Promise<{ id: string }>;
};

export async function GET(request: NextRequest, { params }: Params) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    
    const route = await prisma.route.findUnique({
      where: { 
        id,
        userId: session.user.id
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

    if (!route) {
      return NextResponse.json(
        { error: 'Route not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ route });
  } catch (error) {
    console.error('Error fetching route:', error);
    return NextResponse.json(
      { error: 'Failed to fetch route' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const validatedData = RouteUpdateSchema.parse(body);

    const route = await prisma.route.update({
      where: { 
        id,
        userId: session.user.id
      },
      data: {
        name: validatedData.name,
        status: validatedData.status,
        totalDistance: validatedData.totalDistance,
        totalDuration: validatedData.totalDuration,
        totalPayments: validatedData.totalPayments,
        completedAt: validatedData.status === 'COMPLETED' ? new Date() : null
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

    return NextResponse.json({ route });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Error updating route:', error);
    return NextResponse.json(
      { error: 'Failed to update route' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    await prisma.route.delete({
      where: { 
        id,
        userId: session.user.id
      }
    });

    return NextResponse.json({ message: 'Route deleted successfully' });
  } catch (error) {
    console.error('Error deleting route:', error);
    return NextResponse.json(
      { error: 'Failed to delete route' },
      { status: 500 }
    );
  }
}