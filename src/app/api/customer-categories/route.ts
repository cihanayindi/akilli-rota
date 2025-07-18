import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { CustomerCategorySchema } from '@/lib/validations/customer';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const categories = await prisma.customerCategory.findMany({
      where: {
        userId: session.user.id
      },
      include: {
        _count: {
          select: { customers: true }
        }
      },
      orderBy: {
        name: 'asc'
      }
    });

    return NextResponse.json({ data: categories });
  } catch (error) {
    console.error('Error fetching customer categories:', error);
    return NextResponse.json(
      { error: 'Failed to fetch customer categories' },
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
    
    const validatedData = CustomerCategorySchema.parse(body);

    // Check if category name already exists for this user
    const existingCategory = await prisma.customerCategory.findFirst({
      where: {
        userId: session.user.id,
        name: validatedData.name
      }
    });

    if (existingCategory) {
      return NextResponse.json(
        { error: 'Category name already exists' },
        { status: 400 }
      );
    }

    const category = await prisma.customerCategory.create({
      data: {
        ...validatedData,
        userId: session.user.id
      },
      include: {
        _count: {
          select: { customers: true }
        }
      }
    });

    return NextResponse.json({ data: category }, { status: 201 });
  } catch (error) {
    console.error('Error creating customer category:', error);
    
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Invalid data format', details: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to create customer category' },
      { status: 500 }
    );
  }
}