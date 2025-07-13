import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { RouteStopUpdateSchema } from '@/lib/validations/route-stop';
import { ZodError } from 'zod';

type Params = {
  params: Promise<{ id: string }>;
};

export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json();
    const validatedData = RouteStopUpdateSchema.parse(body);

    const routeStop = await prisma.routeStop.update({
      where: { id },
      data: {
        status: validatedData.status,
        paymentCollected: validatedData.paymentCollected,
        notes: validatedData.notes,
        completedAt: validatedData.status === 'COMPLETED' ? new Date() : null
      },
      include: {
        customer: true,
        route: true
      }
    });

    // If this stop is completed, check if all stops in the route are completed
    if (validatedData.status === 'COMPLETED') {
      const route = await prisma.route.findUnique({
        where: { id: routeStop.routeId },
        include: {
          stops: true
        }
      });

      if (route) {
        const allCompleted = route.stops.every(
          stop => stop.status === 'COMPLETED' || stop.status === 'SKIPPED'
        );

        if (allCompleted) {
          // Calculate totals
          const totalPayments = route.stops.reduce(
            (sum, stop) => sum + (Number(stop.paymentCollected) || 0),
            0
          );

          // Update route status to completed
          await prisma.route.update({
            where: { id: routeStop.routeId },
            data: {
              status: 'COMPLETED',
              totalPayments,
              completedAt: new Date()
            }
          });
        }
      }
    }

    return NextResponse.json({ routeStop });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Error updating route stop:', error);
    return NextResponse.json(
      { error: 'Failed to update route stop' },
      { status: 500 }
    );
  }
}