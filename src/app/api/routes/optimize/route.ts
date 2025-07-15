import { NextRequest, NextResponse } from 'next/server';
import { googleMapsService } from '@/lib/services/google-maps';
import { prisma } from '@/lib/prisma';
import { RouteOptimizationSchema } from '@/lib/validations/route';
import { ZodError } from 'zod';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = RouteOptimizationSchema.parse(body);

    // Fetch customer coordinates
    const customers = await prisma.customer.findMany({
      where: {
        id: { in: validatedData.customerIds }
      },
      select: {
        id: true,
        companyName: true,
        coordinates: true
      }
    });

    if (customers.length !== validatedData.customerIds.length) {
      return NextResponse.json(
        { error: 'One or more customers not found' },
        { status: 400 }
      );
    }

    // Prepare waypoints for Google Maps optimization
    const waypoints = customers.map(customer => ({
      id: customer.id,
      name: customer.companyName,
      coordinates: customer.coordinates as { lat: number; lng: number }
    }));

    // Get optimized route from Google Maps
    const optimizedRoute = await googleMapsService.optimizeRoute(
      waypoints,
      validatedData.startLocation
    );

    return NextResponse.json({ 
      optimizedRoute: {
        waypoints: optimizedRoute.waypoints,
        totalDistance: optimizedRoute.totalDistance,
        totalDuration: optimizedRoute.totalDuration,
        legs: optimizedRoute.legs
      }
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Error optimizing route:', error);
    return NextResponse.json(
      { error: 'Failed to optimize route' },
      { status: 500 }
    );
  }
}