import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { CustomerCategorySchema } from '@/lib/validations/customer';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const category = await prisma.customerCategory.findFirst({
      where: {
        id: params.id,
        userId: session.user.id
      },
      include: {
        customers: {
          select: {
            id: true,
            companyName: true,
            contactPerson: true,
            phone: true,
            priority: true
          }
        },
        _count: {
          select: { customers: true }
        }
      }
    });

    if (!category) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ data: category });
  } catch (error) {
    console.error('Error fetching customer category:', error);
    return NextResponse.json(
      { error: 'Failed to fetch customer category' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = CustomerCategorySchema.partial().parse(body);

    // Check if category belongs to user
    const existingCategory = await prisma.customerCategory.findFirst({
      where: {
        id: params.id,
        userId: session.user.id
      }
    });

    if (!existingCategory) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 404 }
      );
    }

    // Check if new name already exists (if name is being changed)
    if (validatedData.name && validatedData.name !== existingCategory.name) {
      const nameExists = await prisma.customerCategory.findFirst({
        where: {
          userId: session.user.id,
          name: validatedData.name,
          NOT: { id: params.id }
        }
      });

      if (nameExists) {
        return NextResponse.json(
          { error: 'Category name already exists' },
          { status: 400 }
        );
      }
    }

    const updatedCategory = await prisma.customerCategory.update({
      where: { id: params.id },
      data: validatedData,
      include: {
        _count: {
          select: { customers: true }
        }
      }
    });

    return NextResponse.json({ data: updatedCategory });
  } catch (error) {
    console.error('Error updating customer category:', error);
    
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Invalid data format', details: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to update customer category' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if category belongs to user
    const category = await prisma.customerCategory.findFirst({
      where: {
        id: params.id,
        userId: session.user.id
      },
      include: {
        _count: {
          select: { customers: true }
        }
      }
    });

    if (!category) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 404 }
      );
    }

    // Check if category has customers
    if (category._count.customers > 0) {
      return NextResponse.json(
        { error: 'Cannot delete category with assigned customers' },
        { status: 400 }
      );
    }

    await prisma.customerCategory.delete({
      where: { id: params.id }
    });

    return NextResponse.json({ message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Error deleting customer category:', error);
    return NextResponse.json(
      { error: 'Failed to delete customer category' },
      { status: 500 }
    );
  }
}