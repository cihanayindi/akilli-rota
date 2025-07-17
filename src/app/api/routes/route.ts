import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { RouteSchema } from '@/lib/validations/route';
import { ZodError } from 'zod';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const skip = (page - 1) * limit;
    
    const where = {
      userId: session.user.id,
      ...(status ? { status: status as 'DRAFT' | 'ACTIVE' | 'COMPLETED' } : {})
    };
    
    // Use parallel queries for better performance
    const [routes, totalCount] = await Promise.all([
      prisma.route.findMany({
        where,
        include: {
          stops: {
            include: {
              customer: {
                select: {
                  id: true,
                  companyName: true,
                  contactPerson: true,
                  phone: true,
                  address: true
                }
              }
            },
            orderBy: { stopOrder: 'asc' }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.route.count({ where })
    ]);

    return NextResponse.json({ 
      routes,
      pagination: {
        page,
        limit,
        total: totalCount,
        pages: Math.ceil(totalCount / limit)
      }
    });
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
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = RouteSchema.parse(body);

    const route = await prisma.route.create({
      data: {
        userId: session.user.id,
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
        { error: 'Validation failed', details: error.issues },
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