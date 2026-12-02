import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type {
  Booking,
  BookingDraft,
  BookingStatus,
  DealershipStats,
  OwnerProfile,
  PaginatedResponse,
  Vehicle,
  VehicleQueryParams,
} from '../types';

export interface ProfileResponse {
  profile: OwnerProfile;
  vehicles: Vehicle[];
  bookings: Booking[];
}

export interface BookingsQueryParams {
  q?: string;
  hub?: string;
  status?: string;
  simulateError?: boolean;
}

const apiBaseUrl =
  typeof window !== 'undefined' && window.location?.origin && window.location.origin !== 'null'
    ? `${window.location.origin}/api`
    : 'http://localhost/api';

export const motoApi = createApi({
  reducerPath: 'motoApi',
  baseQuery: fetchBaseQuery({ baseUrl: apiBaseUrl }),
  tagTypes: ['Vehicles', 'Bookings', 'Profile', 'Stats'],
  endpoints: (builder) => ({
    getStats: builder.query<DealershipStats, void>({
      query: () => '/stats',
      providesTags: ['Stats'],
    }),
    getVehicles: builder.query<PaginatedResponse<Vehicle>, VehicleQueryParams>({
      query: (params) => {
        const search = new URLSearchParams();
        if (params.q) search.set('q', params.q);
        if (params.hub && params.hub !== 'all') search.set('hub', params.hub);
        if (params.fuelType && params.fuelType !== 'all') search.set('fuelType', params.fuelType);
        if (params.status && params.status !== 'all') search.set('status', params.status);
        if (params.sort) search.set('sort', params.sort);
        if (params.page) search.set('page', String(params.page));
        if (params.limit) search.set('limit', String(params.limit));
        if (params.simulateError) search.set('simulateError', 'true');
        return `/vehicles?${search.toString()}`;
      },
      providesTags: ['Vehicles'],
    }),
    getVehicleById: builder.query<Vehicle, string>({
      query: (id) => `/vehicles/${id}`,
      providesTags: (_result, _err, id) => [{ type: 'Vehicles', id }],
    }),
    getProfile: builder.query<ProfileResponse, { emptyGarage?: boolean } | void>({
      query: (arg) => (arg?.emptyGarage ? '/profile?emptyGarage=true' : '/profile'),
      providesTags: ['Profile', 'Bookings'],
    }),
    getBookings: builder.query<Booking[], BookingsQueryParams | void>({
      query: (params) => {
        const search = new URLSearchParams();
        if (params?.q) search.set('q', params.q);
        if (params?.hub && params.hub !== 'all') search.set('hub', params.hub);
        if (params?.status && params.status !== 'all') search.set('status', params.status);
        if (params?.simulateError) search.set('simulateError', 'true');
        const qs = search.toString();
        return qs ? `/bookings?${qs}` : '/bookings';
      },
      providesTags: ['Bookings'],
    }),
    createBooking: builder.mutation<Booking, BookingDraft>({
      query: (draft) => ({
        url: '/bookings',
        method: 'POST',
        body: draft,
      }),
      invalidatesTags: ['Bookings', 'Vehicles', 'Profile', 'Stats'],
    }),
    updateBookingStatus: builder.mutation<Booking, { id: string; status: BookingStatus }>({
      query: ({ id, status }) => ({
        url: `/bookings/${id}`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['Bookings', 'Vehicles', 'Profile', 'Stats'],
    }),
  }),
});

export const {
  useGetStatsQuery,
  useGetVehiclesQuery,
  useGetVehicleByIdQuery,
  useGetProfileQuery,
  useGetBookingsQuery,
  useCreateBookingMutation,
  useUpdateBookingStatusMutation,
} = motoApi;
