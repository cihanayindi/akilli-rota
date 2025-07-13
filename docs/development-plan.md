# Akilli Rota - Comprehensive Development Plan

## Overview

This development plan outlines the MVP implementation for the Smart Route Optimization Application based on the PRD requirements. The plan focuses on Next.js App Router architecture with a phased development approach.

## Phase 1: Foundation & Infrastructure (Week 1-2)

### 1.1 Database Structure & Backend Architecture

#### Database Schema (PostgreSQL with Prisma)

```sql
-- Customers table
CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name VARCHAR(255) NOT NULL,
  contact_person VARCHAR(255),
  phone VARCHAR(20),
  notes TEXT,
  address JSONB NOT NULL, -- Flexible address structure
  coordinates POINT, -- PostGIS for lat/lng
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Routes table
CREATE TABLE routes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255),
  start_location JSONB, -- Can be coordinates or customer_id
  status ENUM('draft', 'active', 'completed') DEFAULT 'draft',
  total_distance DECIMAL(10,2), -- in km
  total_duration INTEGER, -- in minutes
  total_payments DECIMAL(10,2), -- collected payments
  created_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP
);

-- Route stops table
CREATE TABLE route_stops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  route_id UUID REFERENCES routes(id) ON DELETE CASCADE,
  customer_id UUID REFERENCES customers(id),
  stop_order INTEGER NOT NULL,
  status ENUM('pending', 'completed', 'skipped') DEFAULT 'pending',
  payment_collected DECIMAL(10,2),
  completed_at TIMESTAMP,
  notes TEXT
);
```

#### Backend Architecture

**API Structure (Next.js App Router API Routes):**
```
src/app/api/
├── customers/
│   ├── route.ts          # GET, POST /api/customers
│   └── [id]/
│       └── route.ts      # GET, PUT, DELETE /api/customers/:id
├── routes/
│   ├── route.ts          # GET, POST /api/routes
│   ├── [id]/
│   │   └── route.ts      # GET, PUT, DELETE /api/routes/:id
│   └── optimize/
│       └── route.ts      # POST /api/routes/optimize
├── maps/
│   ├── geocode/
│   │   └── route.ts      # POST /api/maps/geocode
│   └── directions/
│       └── route.ts      # POST /api/maps/directions
└── route-stops/
    ├── route.ts          # GET, POST /api/route-stops
    └── [id]/
        └── route.ts      # PUT /api/route-stops/:id
```

**Key Services:**
- **GoogleMapsService**: Geocoding, directions, and optimization
- **DatabaseService**: Prisma ORM operations
- **RouteOptimizationService**: TSP algorithm implementation
- **ValidationService**: Input validation and sanitization

### 1.2 Environment Setup

#### Required Environment Variables
```env
# Database
DATABASE_URL="postgresql://..."

# Google Maps
GOOGLE_MAPS_API_KEY="..."

# Application
NEXTAUTH_SECRET="..."
NEXTAUTH_URL="http://localhost:3000"
```

#### Dependencies to Add
```json
{
  "dependencies": {
    "@prisma/client": "^5.x",
    "@googlemaps/js-api-loader": "^1.x",
    "react-map-gl": "^7.x",
    "react-hook-form": "^7.x",
    "@hookform/resolvers": "^3.x",
    "zod": "^3.x",
    "clsx": "^2.x",
    "date-fns": "^3.x"
  },
  "devDependencies": {
    "prisma": "^5.x",
    "@types/googlemaps": "^3.x"
  }
}
```

## Phase 2: Customer Management System (Week 3-4)

### 2.1 Customer CRUD Operations

#### Page Structure
```
src/app/
├── customers/
│   ├── page.tsx          # Customer list with search/filter
│   ├── new/
│   │   └── page.tsx      # Add new customer
│   └── [id]/
│       ├── page.tsx      # Customer details/view
│       └── edit/
│           └── page.tsx  # Edit customer
```

#### 2.2 Four Address Input Methods

**1. Manual Text Entry**
- Address autocomplete using Google Places API
- Validation and geocoding on submit

**2. Pin on Map**
- Interactive map with draggable marker
- Reverse geocoding to get address text
- Map component using react-map-gl

**3. Current Location**
- Geolocation API integration
- GPS coordinates capture
- Reverse geocoding for address display

**4. Map Link Parsing**
- Support for Google Maps links
- Extract coordinates from various URL formats
- Validation and coordinate extraction

#### Key Components
```
src/components/customers/
├── CustomerList.tsx      # Main list view
├── CustomerForm.tsx      # Form with address methods
├── AddressInput/
│   ├── ManualEntry.tsx
│   ├── MapPicker.tsx
│   ├── LocationPicker.tsx
│   └── LinkParser.tsx
├── CustomerCard.tsx      # Individual customer display
└── SearchFilter.tsx      # Search and filter UI
```

### 2.3 Customer Data Validation

**Zod Schema:**
```typescript
const CustomerSchema = z.object({
  company_name: z.string().min(1, "Company name is required"),
  contact_person: z.string().optional(),
  phone: z.string().regex(/^[\+]?[0-9\s\-\(\)]*$/, "Invalid phone format"),
  notes: z.string().optional(),
  address: z.object({
    text: z.string().min(1, "Address is required"),
    coordinates: z.object({
      lat: z.number(),
      lng: z.number()
    }),
    method: z.enum(['manual', 'map', 'location', 'link'])
  })
});
```

## Phase 3: Route Optimization & Planning (Week 5-6)

### 3.1 Route Creation Interface

#### Page Structure
```
src/app/
├── routes/
│   ├── page.tsx          # Route list/dashboard
│   ├── new/
│   │   └── page.tsx      # Create new route
│   └── [id]/
│       ├── page.tsx      # Route details/tracking
│       └── edit/
│           └── page.tsx  # Edit route
```

### 3.2 Google Maps Integration

**Services Implementation:**
```typescript
// Google Maps Directions API
class GoogleMapsService {
  async optimizeRoute(stops: Coordinate[], startPoint?: Coordinate) {
    // Use Google Maps Directions API with waypoint optimization
    // Maximum 12 stops as per PRD requirement
  }
  
  async geocodeAddress(address: string) {
    // Convert address to coordinates
  }
  
  async reverseGeocode(coordinates: Coordinate) {
    // Convert coordinates to address
  }
}
```

**Route Optimization Algorithm:**
- Use Google Maps Directions API with `optimizeWaypoints: true`
- Support dynamic starting point selection
- Handle traffic data integration
- Maximum 12 stops constraint

### 3.3 Route Selection Interface

**Features:**
- Multi-select customer list
- Drag-and-drop reordering (before optimization)
- Starting point selection (current location or customer)
- Live preview of route on map
- Distance and time estimates

**Components:**
```
src/components/routes/
├── RouteBuilder.tsx      # Main route creation
├── CustomerSelector.tsx  # Multi-select customer list
├── RouteMap.tsx         # Interactive route display
├── RouteOptimizer.tsx   # Optimization controls
└── RouteSummary.tsx     # Distance/time preview
```

## Phase 4: Navigation & Tracking (Week 7-8)

### 4.1 Route Execution Interface

**Features:**
- Step-by-step stop navigation
- One-click Google Maps launch
- Stop completion marking
- Payment collection input
- Route progress tracking

### 4.2 Navigation Integration

**External Navigation:**
```typescript
// Launch Google Maps with destination
const launchNavigation = (destination: Coordinate) => {
  const url = `https://www.google.com/maps/dir/?api=1&destination=${destination.lat},${destination.lng}`;
  window.open(url, '_blank');
};
```

### 4.3 Route Tracking Components

```
src/components/tracking/
├── ActiveRoute.tsx       # Current route display
├── StopCard.tsx         # Individual stop with actions
├── PaymentInput.tsx     # Payment collection form
├── RouteProgress.tsx    # Progress indicator
└── RouteSummary.tsx     # End-of-route summary
```

**Stop Management:**
- Mark as completed
- Record payment amount
- Add completion notes
- Skip stop option
- Route completion summary

## Phase 5: Responsive Design & Mobile Optimization (Week 9-10)

### 5.1 Mobile-First Design Approach

**Tailwind CSS Configuration:**
```javascript
// tailwind.config.js
module.exports = {
  theme: {
    screens: {
      'xs': '475px',
      'sm': '640px',
      'md': '768px',
      'lg': '1024px',
      'xl': '1280px',
    }
  }
}
```

### 5.2 Responsive Components

**Key Considerations:**
- Touch-friendly interface (minimum 44px touch targets)
- Optimized map interactions for mobile
- Swipe gestures for navigation
- Bottom sheet patterns for forms
- Progressive Web App (PWA) capabilities

### 5.3 PWA Implementation

**Features:**
- Offline customer list viewing
- Route caching
- Push notifications for route reminders
- App-like installation on mobile devices

## Phase 6: Testing & Deployment (Week 11-12)

### 6.1 Testing Strategy

**Unit Tests:**
- API route testing
- Component testing with React Testing Library
- Service function testing

**Integration Tests:**
- Google Maps API integration
- Database operations
- End-to-end route creation workflow

**Performance Testing:**
- Map rendering performance
- Route optimization speed
- Mobile performance metrics

### 6.2 Deployment Architecture

**Recommended Stack:**
- **Frontend/Backend**: Vercel (Next.js optimized)
- **Database**: Supabase PostgreSQL or Railway
- **Monitoring**: Vercel Analytics + Sentry
- **Environment Management**: Vercel environment variables

## Development Priorities & Success Metrics

### MVP Success Criteria
1. **Customer Management**: Full CRUD with all 4 address input methods
2. **Route Optimization**: 12-stop routes optimized in <3 seconds
3. **Navigation**: Seamless Google Maps integration
4. **Mobile Performance**: <2s initial load time on 3G
5. **User Experience**: Complete route workflow in <5 minutes

### Performance Targets
- Route optimization: <3 seconds for 12 stops
- Customer search: <500ms response time
- Mobile performance score: >90 (Lighthouse)
- Map rendering: <1 second initial load

### Technical Debt Considerations
- Google Maps API rate limiting
- Offline functionality for future versions
- Multi-user support architecture preparation
- Data export capabilities
- Advanced analytics foundation

## Risk Mitigation

### Technical Risks
1. **Google Maps API Limits**: Implement caching and optimize requests
2. **Mobile Performance**: Lazy loading and code splitting
3. **Database Scaling**: Proper indexing and query optimization
4. **User Location Privacy**: Transparent permissions and data handling

### Business Risks
1. **User Adoption**: Simple onboarding and clear value demonstration
2. **Route Accuracy**: Comprehensive testing in Ankara Siteler area
3. **Data Migration**: Export/import functionality for existing customer data

This comprehensive plan provides a structured approach to building the Akilli Rota MVP while maintaining focus on the core value proposition: reducing delivery time and fuel costs through intelligent route optimization.