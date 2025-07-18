import { 
  Customer, 
  Route, 
  RouteStop, 
  RouteStatus, 
  StopStatus, 
  CustomerCategory, 
  VisitHistory, 
  CustomerPriority, 
  RoutePriority, 
  VisitType 
} from '@prisma/client';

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
  category?: CustomerCategory;
  visitHistory?: VisitHistory[];
};

export type CustomerListItem = Customer & {
  category?: CustomerCategory;
  _count?: {
    visitHistory: number;
  };
};

export interface CustomerCreateInput {
  companyName: string;
  contactPerson?: string;
  phone?: string;
  notes?: string;
  address: Address;
  priority?: CustomerPriority;
  categoryId?: string;
}

export interface CustomerUpdateInput extends Partial<CustomerCreateInput> {}

// Phase 7 additions
export interface CustomerCategoryCreateInput {
  name: string;
  description?: string;
  color?: string;
}

export interface CustomerCategoryUpdateInput extends Partial<CustomerCategoryCreateInput> {}

export interface VisitHistoryCreateInput {
  customerId: string;
  routeId?: string;
  visitDate: Date;
  visitType: VisitType;
  paymentCollected?: number;
  notes?: string;
  duration?: number;
  success?: boolean;
}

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
  priority?: RoutePriority;
}

export interface RouteUpdateInput {
  name?: string;
  status?: RouteStatus;
  priority?: RoutePriority;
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
export { 
  RouteStatus, 
  StopStatus, 
  CustomerPriority, 
  RoutePriority, 
  VisitType 
} from '@prisma/client';

// Phase 7 Priority helpers
export const PRIORITY_LABELS = {
  LOW: 'Düşük',
  NORMAL: 'Normal',
  HIGH: 'Yüksek',
  URGENT: 'Acil'
} as const;

export const PRIORITY_COLORS = {
  LOW: '#6B7280',
  NORMAL: '#3B82F6',
  HIGH: '#F59E0B',
  URGENT: '#EF4444'
} as const;

export const VISIT_TYPE_LABELS = {
  DELIVERY: 'Teslimat',
  COLLECTION: 'Tahsilat',
  MEETING: 'Toplantı',
  MAINTENANCE: 'Bakım',
  OTHER: 'Diğer'
} as const;