import { http, HttpResponse, delay } from 'msw';
import seedData from './db.json';
import type {
  Booking,
  BookingStatus,
  DealershipStats,
  OwnerProfile,
  PaginatedResponse,
  Vehicle,
} from '../types';

const nodeEnv = (
  globalThis as unknown as { process?: { env?: { NODE_ENV?: string } } }
).process?.env?.NODE_ENV;
const isTestEnv = nodeEnv === 'test';
const mockDelay = () => delay(isTestEnv ? 0 : 220);

interface MockDb {
  profile: OwnerProfile;
  vehicles: Vehicle[];
  bookings: Booking[];
}

function cloneSeed(): MockDb {
  return JSON.parse(JSON.stringify(seedData)) as MockDb;
}

let db: MockDb = cloneSeed();

export function resetMockDb(): void {
  db = cloneSeed();
}

function estimateCostFromPackage(pkg: string): number {
  const match = pkg.match(/₹([\d,]+)/);
  if (!match) return 1499;
  return Number(match[1].replace(/,/g, '')) || 1499;
}

export const handlers = [
  http.get('/api/stats', async () => {
    await mockDelay();
    const stats: DealershipStats = {
      totalVehicles: db.vehicles.length,
      activeInBay: db.bookings.filter((b) => b.status === 'In Service Bay').length,
      scheduledCount: db.bookings.filter((b) => b.status === 'Scheduled').length,
      readyForPickup: db.bookings.filter((b) => b.status === 'Ready for Pickup').length,
      completedCount: db.bookings.filter((b) => b.status === 'Completed').length,
      hubsCount: 4,
    };
    return HttpResponse.json(stats);
  }),

  http.get('/api/vehicles', async ({ request }) => {
    await mockDelay();
    const url = new URL(request.url);

    if (url.searchParams.get('simulateError') === 'true') {
      return HttpResponse.json(
        { message: 'Service tracker API temporarily unavailable. Please retry.' },
        { status: 503 }
      );
    }

    const q = (url.searchParams.get('q') ?? '').trim().toLowerCase();
    const hub = url.searchParams.get('hub') ?? 'all';
    const fuelType = url.searchParams.get('fuelType') ?? 'all';
    const status = url.searchParams.get('status') ?? 'all';
    const sort = url.searchParams.get('sort') ?? 'recent';
    const page = Math.max(1, Number(url.searchParams.get('page') ?? '1') || 1);
    const limit = Math.max(1, Number(url.searchParams.get('limit') ?? '4') || 4);

    let filtered = db.vehicles.filter((v) => {
      if (hub !== 'all' && v.primaryHub !== hub) return false;
      if (fuelType !== 'all' && v.fuelType !== fuelType) return false;
      if (status !== 'all' && v.currentStatus !== status) return false;
      if (q) {
        const hay = `${v.modelName} ${v.registrationNumber} ${v.ownerName} ${v.brand}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    filtered = [...filtered].sort((a, b) => {
      if (sort === 'odometer_desc') return b.odometerKm - a.odometerKm;
      if (sort === 'odometer_asc') return a.odometerKm - b.odometerKm;
      if (sort === 'name_asc') return a.modelName.localeCompare(b.modelName);
      // 'recent': most recent service date first (nulls last)
      const dateA = a.lastServiceDate ? new Date(a.lastServiceDate).getTime() : 0;
      const dateB = b.lastServiceDate ? new Date(b.lastServiceDate).getTime() : 0;
      return dateB - dateA;
    });

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * limit;
    const data = filtered.slice(start, start + limit);

    const body: PaginatedResponse<Vehicle> = {
      data,
      total,
      page: safePage,
      limit,
      totalPages,
    };

    return HttpResponse.json(body);
  }),

  http.get('/api/vehicles/:id', async ({ params }) => {
    await mockDelay();
    const vehicle = db.vehicles.find((v) => v.id === params.id);
    if (!vehicle) {
      return HttpResponse.json({ message: 'Vehicle not found' }, { status: 404 });
    }
    return HttpResponse.json(vehicle);
  }),

  http.get('/api/profile', async ({ request }) => {
    await mockDelay();
    const url = new URL(request.url);
    const emptyGarage = url.searchParams.get('emptyGarage') === 'true';

    const vehicles = emptyGarage
      ? []
      : db.vehicles.filter((v) => db.profile.ownedVehicleIds.includes(v.id));

    const bookings = db.bookings.filter(
      (b) => b.ownerEmail === db.profile.email || db.profile.ownedVehicleIds.includes(b.vehicleId)
    );

    return HttpResponse.json({
      profile: db.profile,
      vehicles,
      bookings,
    });
  }),

  http.get('/api/bookings', async ({ request }) => {
    await mockDelay();
    const url = new URL(request.url);

    if (url.searchParams.get('simulateError') === 'true') {
      return HttpResponse.json(
        { message: 'Unable to load advisor queue.' },
        { status: 500 }
      );
    }

    const q = (url.searchParams.get('q') ?? '').trim().toLowerCase();
    const hub = url.searchParams.get('hub') ?? 'all';
    const status = url.searchParams.get('status') ?? 'all';

    const filtered = db.bookings.filter((b) => {
      if (hub !== 'all' && b.hub !== hub) return false;
      if (status !== 'all' && b.status !== status) return false;
      if (q) {
        const hay = `${b.id} ${b.registrationNumber} ${b.vehicleModel} ${b.ownerName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return HttpResponse.json(filtered);
  }),

  http.post('/api/bookings', async ({ request }) => {
    await mockDelay();
    const payload = (await request.json()) as Partial<Booking>;

    if (!payload.registrationNumber || !payload.hub || !payload.ownerName || !payload.ownerPhone) {
      return HttpResponse.json(
        { message: 'Missing required booking fields.' },
        { status: 400 }
      );
    }

    const nextNum = 1043 + db.bookings.length;
    const newBooking: Booking = {
      id: `BK-${nextNum}`,
      vehicleId: payload.vehicleId || 'veh-custom',
      registrationNumber: payload.registrationNumber.toUpperCase(),
      vehicleModel: payload.vehicleModel || 'Two-Wheeler',
      hub: payload.hub,
      servicePackage: payload.servicePackage || 'Periodic Maintenance (₹1,499)',
      preferredDate: payload.preferredDate || '2026-12-08',
      preferredSlot: payload.preferredSlot || '10:00 AM',
      pickupRequired: Boolean(payload.pickupRequired),
      ownerName: payload.ownerName,
      ownerPhone: payload.ownerPhone,
      ownerEmail: payload.ownerEmail || '',
      notes: payload.notes || '',
      status: 'Scheduled',
      estimatedCostInr: estimateCostFromPackage(payload.servicePackage || ''),
      createdAt: new Date().toISOString(),
    };

    db.bookings.unshift(newBooking);

    const matchedVehicle = db.vehicles.find(
      (v) =>
        v.id === newBooking.vehicleId ||
        v.registrationNumber.toLowerCase() === newBooking.registrationNumber.toLowerCase()
    );
    if (matchedVehicle) {
      matchedVehicle.currentStatus = 'Scheduled';
    }

    return HttpResponse.json(newBooking, { status: 201 });
  }),

  http.patch('/api/bookings/:id', async ({ params, request }) => {
    await mockDelay();
    const body = (await request.json()) as { status?: BookingStatus };
    const booking = db.bookings.find((b) => b.id === params.id);
    if (!booking) {
      return HttpResponse.json({ message: 'Booking not found' }, { status: 404 });
    }
    if (!body.status) {
      return HttpResponse.json({ message: 'Status is required' }, { status: 400 });
    }

    booking.status = body.status;

    const matchedVehicle = db.vehicles.find((v) => v.id === booking.vehicleId);
    if (matchedVehicle) {
      matchedVehicle.currentStatus = body.status;
    }

    return HttpResponse.json(booking);
  }),
];
