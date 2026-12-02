import type { BookingDraft } from '../../types';

export type StepErrors = Partial<Record<keyof BookingDraft, string>>;

const REG_PATTERN = /^[A-Z]{2}[-\s]?\d{1,2}[-\s]?[A-Z]{1,3}[-\s]?\d{3,4}$/i;
const PHONE_PATTERN = /^[6-9]\d{9}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateStep(step: number, draft: BookingDraft): StepErrors {
  const errors: StepErrors = {};

  if (step === 1) {
    if (!draft.registrationNumber.trim()) {
      errors.registrationNumber = 'Please enter your two-wheeler registration number.';
    } else if (!REG_PATTERN.test(draft.registrationNumber.trim())) {
      errors.registrationNumber = 'Enter a valid registration format (e.g., DL-01-AB-4821).';
    }

    if (!draft.vehicleModel.trim()) {
      errors.vehicleModel = 'Please enter the make and model of your two-wheeler.';
    }
  }

  if (step === 2) {
    if (!draft.servicePackage.trim()) {
      errors.servicePackage = 'Please choose a service package.';
    }
    if (!draft.hub) {
      errors.hub = 'Please select a Delhi service hub.';
    }
    if (!draft.preferredDate) {
      errors.preferredDate = 'Please pick a preferred service date.';
    }
    if (!draft.preferredSlot) {
      errors.preferredSlot = 'Please pick a time slot.';
    }
  }

  if (step === 3) {
    if (draft.ownerName.trim().length < 2) {
      errors.ownerName = 'Please enter the owner full name (at least 2 characters).';
    }
    const cleanPhone = draft.ownerPhone.replace(/\s+/g, '');
    if (!PHONE_PATTERN.test(cleanPhone)) {
      errors.ownerPhone = 'Enter a valid 10-digit Indian mobile number starting with 6–9.';
    }
    if (draft.ownerEmail.trim() && !EMAIL_PATTERN.test(draft.ownerEmail.trim())) {
      errors.ownerEmail = 'Enter a valid email address or leave it blank.';
    }
  }

  return errors;
}
