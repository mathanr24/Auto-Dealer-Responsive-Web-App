export type DelhiHub =
  | 'Karol Bagh'
  | 'Okhla Phase II'
  | 'Rohini Sector 7'
  | 'Lajpat Nagar';

export type FuelType = 'Petrol' | 'Electric';

export type VehicleCategory = 'Scooter' | 'Cruiser' | 'Commuter' | 'Sport' | 'EV Scooter';

export type BookingStatus =
  | 'Scheduled'
  | 'In Service Bay'
  | 'Ready for Pickup'
  | 'Completed';

export interface ServiceRecord {
  id: string;
  date: string;
  serviceType: string;
  hub: DelhiHub;
  advisorName: string;
  odometerKm: number;
  costInr: number;
  notes: string;
  status: 'Completed' | 'In Progress';
}

export interface Vehicle {
  id: string;
  registrationNumber: string;
  modelName: string;
  brand: string;
  category: VehicleCategory;
  fuelType: FuelType;
  year: number;
  odometerKm: number;
  ownerId: string;
  ownerName: string;
  primaryHub: DelhiHub;
  warrantyActive: boolean;
  warrantyUntil: string;
  lastServiceDate: string | null;
  nextServiceDue: string;
  currentStatus: BookingStatus;
  imageUrl: string | null;
  serviceHistory: ServiceRecord[];
}

export interface Booking {
  id: string;
  vehicleId: string;
  registrationNumber: string;
  vehicleModel: string;
  hub: DelhiHub;
  servicePackage: string;
  preferredDate: string;
  preferredSlot: string;
  pickupRequired: boolean;
  ownerName: string;
  ownerPhone: string;
  ownerEmail: string;
  notes: string;
  status: BookingStatus;
  estimatedCostInr: number;
  createdAt: string;
}

export interface OwnerProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  preferredHub: DelhiHub;
  city: string;
  ownedVehicleIds: string[];
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface VehicleQueryParams {
  q?: string;
  hub?: string;
  fuelType?: string;
  status?: string;
  sort?: 'recent' | 'odometer_desc' | 'odometer_asc' | 'name_asc';
  page?: number;
  limit?: number;
  simulateError?: boolean;
}

export interface BookingDraft {
  vehicleId: string;
  registrationNumber: string;
  vehicleModel: string;
  servicePackage: string;
  hub: DelhiHub | '';
  preferredDate: string;
  preferredSlot: string;
  pickupRequired: boolean;
  ownerName: string;
  ownerPhone: string;
  ownerEmail: string;
  notes: string;
}

export interface DealershipStats {
  totalVehicles: number;
  activeInBay: number;
  scheduledCount: number;
  readyForPickup: number;
  completedCount: number;
  hubsCount: number;
}
