import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { RouteStopUpdateSchema } from '@/lib/validations/route-stop';
import { ZodError } from 'zod';

type Params = {
  params: Promise<{ id: string; stopId: string }>;
};

export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const { id: routeId, stopId } = await params;
    const body = await request.json();
    const validatedData = RouteStopUpdateSchema.parse(body);

    // Check if route exists and is active
    const route = await prisma.route.findUnique({
      where: { id: routeId },
      include: { stops: true }
    });

    if (!route) {
      return NextResponse.json(
        { error: 'Route not found' },
        { status: 404 }
      );
    }

    if (route.status !== 'ACTIVE') {
      return NextResponse.json(
        { error: 'Route must be active to update stops' },
        { status: 400 }
      );
    }

    // Check if stop exists and belongs to this route
    const stop = route.stops.find(s => s.id === stopId);
    if (!stop) {
      return NextResponse.json(
        { error: 'Stop not found in this route' },
        { status: 404 }
      );
    }

    // Update the stop
    const updatedStop = await prisma.routeStop.update({
      where: { id: stopId },
      data: {
        status: validatedData.status,
        paymentCollected: validatedData.paymentCollected,
        notes: validatedData.notes,
        completedAt: validatedData.status === 'COMPLETED' ? new Date() : null
      },
      include: {
        customer: true
      }
    });

    // Update route totals if needed
    if (validatedData.status === 'COMPLETED' && validatedData.paymentCollected) {
      const totalPayments = await prisma.routeStop.aggregate({
        where: { routeId },
        _sum: { paymentCollected: true }
      });

      await prisma.route.update({
        where: { id: routeId },
        data: {
          totalPayments: totalPayments._sum.paymentCollected || 0
        }
      });
    }

    return NextResponse.json({ stop: updatedStop });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Error updating route stop:', error);
    return NextResponse.json(
      { error: 'Failed to update stop' },
      { status: 500 }
    );
  }
}