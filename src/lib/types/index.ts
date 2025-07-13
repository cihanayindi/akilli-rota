import { Customer, Route, RouteStop, RouteStatus, StopStatus } from '@prisma/client';

// Base types
export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Address {
  text: string;
  coordinates: Coordinates;
  method: 'manual' | 'map' | 'location';
}

// Customer types
export type CustomerWithStops = Customer & {
  routeStops: (RouteStop & {
    route: Route;
  })[];
};

export type CustomerListItem = Customer;

export interface CustomerCreateInput {
  companyName: string;
  contactPerson?: string;
  phone?: string;
  notes?: string;
  address: Address;
}

export interface CustomerUpdateInput extends Partial<CustomerCreateInput> {}

// Route types
export type RouteWithStops = Route & {
  stops: (RouteStop & {
    customer: Customer;
  })[];
};

export interface RouteCreateInput {
  name?: string;
  customerIds: string[];
  startLocation?: Coordinates | string;
}

export interface RouteUpdateInput {
  name?: string;
  status?: RouteStatus;
  totalDistance?: number;
  totalDuration?: number;
  totalPayments?: number;
}

export interface RouteOptimizationInput {
  customerIds: string[];
  startLocation?: Coordinates;
}

// Route Stop types
export interface RouteStopUpdateInput {
  status?: StopStatus;
  paymentCollected?: number;
  notes?: string;
}

// Google Maps types
export interface Waypoint {
  id: string;
  name: string;
  coordinates: Coordinates;
}

export interface OptimizedRoute {
  waypoints: Waypoint[];
  totalDistance: number; // in meters
  totalDuration: number; // in seconds
  legs: google.maps.DirectionsLeg[];
}

export interface GeocodeResult {
  coordinates: Coordinates;
  formattedAddress: string;
}

// API Response types
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  details?: any;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  total: number;
  page: number;
  limit: number;
}

// Form types
export interface CustomerFormData {
  companyName: string;
  contactPerson: string;
  phone: string;
  notes: string;
  addressMethod: 'manual' | 'map' | 'location' | 'link';
  addressText: string;
  mapLink: string;
  coordinates?: Coordinates;
}

export interface RouteFormData {
  name: string;
  selectedCustomers: string[];
  startLocationMethod: 'current' | 'customer';
  startCustomerId?: string;
}

// Navigation types
export interface NavigationStep {
  stopId: string;
  customerId: string;
  customerName: string;
  address: string;
  coordinates: Coordinates;
  status: StopStatus;
  stopOrder: number;
}

export interface RouteSummary {
  routeId: string;
  totalDistance: number; // in km
  totalDuration: number; // in minutes
  totalPayments: number;
  completedStops: number;
  totalStops: number;
  startTime: Date;
  endTime?: Date;
}

// Enums re-export for convenience
export { RouteStatus, StopStatus } from '@prisma/client';