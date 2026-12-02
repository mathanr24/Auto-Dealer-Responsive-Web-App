import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { BookingDraft } from '../../types';

export interface BookingState {
  currentStep: number;
  draft: BookingDraft;
  submittedBookingId: string | null;
}

export const initialDraft: BookingDraft = {
  vehicleId: '',
  registrationNumber: '',
  vehicleModel: '',
  servicePackage: 'Periodic Maintenance (₹1,499)',
  hub: '',
  preferredDate: '',
  preferredSlot: '10:00 AM',
  pickupRequired: false,
  ownerName: '',
  ownerPhone: '',
  ownerEmail: '',
  notes: '',
};

const initialState: BookingState = {
  currentStep: 1,
  draft: initialDraft,
  submittedBookingId: null,
};

const bookingSlice = createSlice({
  name: 'booking',
  initialState,
  reducers: {
    setStep(state, action: PayloadAction<number>) {
      state.currentStep = Math.min(4, Math.max(1, action.payload));
    },
    updateDraft(state, action: PayloadAction<Partial<BookingDraft>>) {
      state.draft = { ...state.draft, ...action.payload };
    },
    setSubmittedBookingId(state, action: PayloadAction<string | null>) {
      state.submittedBookingId = action.payload;
    },
    resetBooking(state) {
      state.currentStep = 1;
      state.draft = initialDraft;
      state.submittedBookingId = null;
    },
  },
});

export const { setStep, updateDraft, setSubmittedBookingId, resetBooking } = bookingSlice.actions;
export default bookingSlice.reducer;
