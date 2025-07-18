import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { VisitHistorySchema } from '@/lib/validations/customer';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const customerId = searchParams.get('customerId');
    const routeId = searchParams.get('routeId');
    const visitType = searchParams.get('visitType');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = (page - 1) * limit;

    const where: any = {};
    
    if (customerId) {
      // Verify customer belongs to user
      const customer = await prisma.customer.findFirst({
        where: {
          id: customerId,
          userId: session.user.id
        }
      });
      
      if (!customer) {
        return NextResponse.json(
          { error: 'Customer not found' },
          { status: 404 }
        );
      }
      
      where.customerId = customerId;
    } else {
      // Get all visit history for user's customers
      where.customer = {
        userId: session.user.id
      };
    }

    if (routeId) {
      where.routeId = routeId;
    }

    if (visitType) {
      where.visitType = visitType;
    }

    const [visitHistory, total] = await Promise.all([
      prisma.visitHistory.findMany({
        where,
        include: {
          customer: {
            select: {
              id: true,
              companyName: true,
              contactPerson: true,
              phone: true
            }
          },
          route: {
            select: {
              id: true,
              name: true,
              status: true
            }
          }
        },
        orderBy: {
          visitDate: 'desc'
        },
        skip: offset,
        take: limit
      }),
      prisma.visitHistory.count({ where })
    ]);

    return NextResponse.json({
      data: visitHistory,
      total,
      page,
      limit
    });
  } catch (error) {
    console.error('Error fetching visit history:', error);
    return NextResponse.json(
      { error: 'Failed to fetch visit history' },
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
    
    // Convert date string to Date object
    if (body.visitDate) {
      body.visitDate = new Date(body.visitDate);
    }
    
    const validatedData = VisitHistorySchema.parse(body);

    // Verify customer belongs to user
    const customer = await prisma.customer.findFirst({
      where: {
        id: validatedData.customerId,
        userId: session.user.id
      }
    });

    if (!customer) {
      return NextResponse.json(
        { error: 'Customer not found' },
        { status: 404 }
      );
    }

    // If routeId is provided, verify it belongs to user
    if (validatedData.routeId) {
      const route = await prisma.route.findFirst({
        where: {
          id: validatedData.routeId,
          userId: session.user.id
        }
      });

      if (!route) {
        return NextResponse.json(
          { error: 'Route not found' },
          { status: 404 }
        );
      }
    }

    const visitHistory = await prisma.visitHistory.create({
      data: validatedData,
      include: {
        customer: {
          select: {
            id: true,
            companyName: true,
            contactPerson: true,
            phone: true
          }
        },
        route: {
          select: {
            id: true,
            name: true,
            status: true
          }
        }
      }
    });

    return NextResponse.json({ data: visitHistory }, { status: 201 });
  } catch (error) {
    console.error('Error creating visit history:', error);
    
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Invalid data format', details: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to create visit history' },
      { status: 500 }
    );
  }
}