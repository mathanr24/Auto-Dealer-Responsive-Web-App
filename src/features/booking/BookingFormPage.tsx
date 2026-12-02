import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useCreateBookingMutation, useGetVehiclesQuery } from '../../app/api';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import {
  resetBooking,
  setStep,
  setSubmittedBookingId,
  updateDraft,
} from './bookingSlice';
import { validateStep, type StepErrors } from './validation';
import { Stepper } from '../../components/ui/Stepper';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import type { DelhiHub } from '../../types';

const STEP_LABELS = ['Vehicle', 'Service & Hub', 'Owner Contact', 'Review'];

const SERVICE_PACKAGES = [
  'Periodic Maintenance (₹1,499)',
  'Comprehensive Major Service (₹3,499)',
  'EV Battery & Software Health Check (₹999)',
  'Brake, Clutch & Chain Overhaul (₹2,199)',
];

const HUBS: DelhiHub[] = [
  'Karol Bagh',
  'Okhla Phase II',
  'Rohini Sector 7',
  'Lajpat Nagar',
];

const TIME_SLOTS = ['09:30 AM', '10:00 AM', '11:30 AM', '02:00 PM', '04:00 PM'];

export default function BookingFormPage() {
  const dispatch = useAppDispatch();
  const { currentStep, draft, submittedBookingId } = useAppSelector((state) => state.booking);
  const [searchParams] = useSearchParams();
  const prefillVehicleId = searchParams.get('vehicleId');

  const { data: vehiclesData } = useGetVehiclesQuery({ limit: 20, page: 1 });
  const [createBooking, { isLoading: isSubmitting, isError: submitError }] =
    useCreateBookingMutation();

  const [errors, setErrors] = useState<StepErrors>({});
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!prefillVehicleId || !vehiclesData?.data) return;
    const found = vehiclesData.data.find((v) => v.id === prefillVehicleId);
    if (found) {
      dispatch(
        updateDraft({
          vehicleId: found.id,
          registrationNumber: found.registrationNumber,
          vehicleModel: found.modelName,
          hub: found.primaryHub,
          ownerName: found.ownerName,
        })
      );
    }
  }, [prefillVehicleId, vehiclesData, dispatch]);

  const moveToStep = (next: number) => {
    dispatch(setStep(next));
    setErrors({});
    setTimeout(() => {
      stepHeadingRef.current?.focus();
    }, 0);
  };

  const handleSavedVehicleChange = (vehicleId: string) => {
    if (!vehicleId) {
      dispatch(updateDraft({ vehicleId: '', registrationNumber: '', vehicleModel: '' }));
      return;
    }
    const found = vehiclesData?.data.find((v) => v.id === vehicleId);
    if (found) {
      dispatch(
        updateDraft({
          vehicleId: found.id,
          registrationNumber: found.registrationNumber,
          vehicleModel: found.modelName,
          hub: found.primaryHub,
          ownerName: draft.ownerName || found.ownerName,
        })
      );
    }
  };

  const handleNext = () => {
    const stepErrors = validateStep(currentStep, draft);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }
    moveToStep(currentStep + 1);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (currentStep < 4) {
      handleNext();
      return;
    }

    try {
      const created = await createBooking(draft).unwrap();
      dispatch(setSubmittedBookingId(created.id));
    } catch {
      // handled via submitError banner
    }
  };

  if (submittedBookingId) {
    return (
      <section className="card" aria-labelledby="booking-confirmed-heading">
        <div className="alert-success" role="status">
          <strong>Service Booking Confirmed!</strong> Reference ID: <strong>#{submittedBookingId}</strong>
        </div>
        <h1 id="booking-confirmed-heading" className="page-title">
          We’ve reserved your service slot
        </h1>
        <p style={{ color: 'var(--color-text-muted)' }}>
          {draft.vehicleModel} ({draft.registrationNumber}) is scheduled at{' '}
          <strong>{draft.hub}</strong> on <strong>{draft.preferredDate}</strong> at{' '}
          <strong>{draft.preferredSlot}</strong>.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1rem' }}>
          <Link to="/profile" className="btn btn-primary" onClick={() => dispatch(resetBooking())}>
            View My Bookings
          </Link>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => dispatch(resetBooking())}
          >
            Book Another Service
          </button>
        </div>
      </section>
    );
  }

  const errorList = Object.values(errors).filter(Boolean);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Book Two-Wheeler Service</h1>
          <p className="page-subtitle">
            Complete the 4-step booking form to schedule servicing at an AutoVista Delhi hub.
          </p>
        </div>
      </div>

      <Stepper steps={STEP_LABELS} currentStep={currentStep} />

      <form className="card" onSubmit={handleSubmit} noValidate>
        {errorList.length > 0 && (
          <div className="alert-error" role="alert" aria-live="assertive">
            <strong>Please fix {errorList.length} error(s) before continuing:</strong>
            <ul style={{ margin: '0.4rem 0 0', paddingLeft: '1.25rem' }}>
              {errorList.map((msg) => (
                <li key={msg}>{msg}</li>
              ))}
            </ul>
          </div>
        )}

        {submitError && (
          <div className="alert-error" role="alert">
            Unable to submit your booking right now. Please try again.
          </div>
        )}

        {currentStep === 1 && (
          <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
            <legend className="sr-only">Step 1: Two-Wheeler Details</legend>
            <h2
              ref={stepHeadingRef}
              tabIndex={-1}
              style={{ margin: '0 0 1rem', fontSize: '1.2rem' }}
            >
              Step 1: Select or Enter Vehicle
            </h2>

            <div className="grid" style={{ gap: '1rem' }}>
              <Select
                id="saved-vehicle"
                label="Choose from Registered Vehicles (Optional)"
                value={draft.vehicleId}
                onChange={(e) => handleSavedVehicleChange(e.target.value)}
              >
                <option value="">-- Enter vehicle details manually --</option>
                {(vehiclesData?.data ?? []).map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.registrationNumber} — {v.modelName}
                  </option>
                ))}
              </Select>

              <Input
                id="registration-number"
                label="Registration Number"
                required
                placeholder="DL-01-AB-4821"
                hint="Delhi / NCR registration format, e.g. DL-01-AB-4821"
                value={draft.registrationNumber}
                error={errors.registrationNumber}
                onChange={(e) =>
                  dispatch(updateDraft({ registrationNumber: e.target.value.toUpperCase() }))
                }
              />

              <Input
                id="vehicle-model"
                label="Make & Model"
                required
                placeholder="e.g. Honda Activa 6G H-Smart"
                value={draft.vehicleModel}
                error={errors.vehicleModel}
                onChange={(e) => dispatch(updateDraft({ vehicleModel: e.target.value }))}
              />
            </div>
          </fieldset>
        )}

        {currentStep === 2 && (
          <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
            <legend className="sr-only">Step 2: Service Package and Delhi Hub</legend>
            <h2
              ref={stepHeadingRef}
              tabIndex={-1}
              style={{ margin: '0 0 1rem', fontSize: '1.2rem' }}
            >
              Step 2: Service Package &amp; Delhi Hub
            </h2>

            <div className="grid" style={{ gap: '1rem' }}>
              <Select
                id="service-package"
                label="Service Package"
                required
                value={draft.servicePackage}
                error={errors.servicePackage}
                onChange={(e) => dispatch(updateDraft({ servicePackage: e.target.value }))}
              >
                {SERVICE_PACKAGES.map((pkg) => (
                  <option key={pkg} value={pkg}>
                    {pkg}
                  </option>
                ))}
              </Select>

              <div className="grid grid-2">
                <Select
                  id="service-hub"
                  label="Delhi Dealership Hub"
                  required
                  value={draft.hub}
                  error={errors.hub}
                  onChange={(e) => dispatch(updateDraft({ hub: e.target.value as DelhiHub }))}
                >
                  <option value="">-- Select a Delhi Hub --</option>
                  {HUBS.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </Select>

                <Input
                  id="preferred-date"
                  label="Preferred Date"
                  type="date"
                  required
                  value={draft.preferredDate}
                  error={errors.preferredDate}
                  onChange={(e) => dispatch(updateDraft({ preferredDate: e.target.value }))}
                />
              </div>

              <Select
                id="preferred-slot"
                label="Preferred Time Slot"
                required
                value={draft.preferredSlot}
                error={errors.preferredSlot}
                onChange={(e) => dispatch(updateDraft({ preferredSlot: e.target.value }))}
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </Select>

              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={draft.pickupRequired}
                  onChange={(e) => dispatch(updateDraft({ pickupRequired: e.target.checked }))}
                />
                <span>Request doorstep pickup &amp; drop (within 8 km of hub)</span>
              </label>
            </div>
          </fieldset>
        )}

        {currentStep === 3 && (
          <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
            <legend className="sr-only">Step 3: Owner Contact Details</legend>
            <h2
              ref={stepHeadingRef}
              tabIndex={-1}
              style={{ margin: '0 0 1rem', fontSize: '1.2rem' }}
            >
              Step 3: Owner Contact &amp; Notes
            </h2>

            <div className="grid" style={{ gap: '1rem' }}>
              <Input
                id="owner-name"
                label="Owner Full Name"
                required
                placeholder="e.g. Aarav Sharma"
                value={draft.ownerName}
                error={errors.ownerName}
                onChange={(e) => dispatch(updateDraft({ ownerName: e.target.value }))}
              />

              <div className="grid grid-2">
                <Input
                  id="owner-phone"
                  label="Mobile Number"
                  type="tel"
                  required
                  placeholder="9811044210"
                  hint="10-digit mobile number"
                  value={draft.ownerPhone}
                  error={errors.ownerPhone}
                  onChange={(e) => dispatch(updateDraft({ ownerPhone: e.target.value }))}
                />

                <Input
                  id="owner-email"
                  label="Email Address (Optional)"
                  type="email"
                  placeholder="name@example.in"
                  value={draft.ownerEmail}
                  error={errors.ownerEmail}
                  onChange={(e) => dispatch(updateDraft({ ownerEmail: e.target.value }))}
                />
              </div>

              <div className="field">
                <label htmlFor="service-notes" className="field-label">
                  Reported Issues or Notes
                </label>
                <textarea
                  id="service-notes"
                  className="field-textarea"
                  rows={3}
                  placeholder="Brake noise, vibration, battery range check..."
                  value={draft.notes}
                  onChange={(e) => dispatch(updateDraft({ notes: e.target.value }))}
                />
              </div>
            </div>
          </fieldset>
        )}

        {currentStep === 4 && (
          <section aria-labelledby="review-heading">
            <h2
              id="review-heading"
              ref={stepHeadingRef}
              tabIndex={-1}
              style={{ margin: '0 0 1rem', fontSize: '1.2rem' }}
            >
              Step 4: Review &amp; Confirm Booking
            </h2>

            <dl
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '0.85rem',
                background: 'var(--color-surface-muted)',
                padding: '1rem',
                borderRadius: 'var(--radius-sm)',
                margin: '0 0 1rem',
              }}
            >
              <div>
                <dt style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Two-Wheeler</dt>
                <dd className="wrap-anywhere" style={{ margin: 0, fontWeight: 700 }}>
                  {draft.vehicleModel} ({draft.registrationNumber})
                </dd>
              </div>
              <div>
                <dt style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Service Package</dt>
                <dd style={{ margin: 0, fontWeight: 700 }}>{draft.servicePackage}</dd>
              </div>
              <div>
                <dt style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Hub &amp; Slot</dt>
                <dd style={{ margin: 0, fontWeight: 700 }}>
                  {draft.hub} • {draft.preferredDate} at {draft.preferredSlot}
                </dd>
              </div>
              <div>
                <dt style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Pickup &amp; Drop</dt>
                <dd style={{ margin: 0 }}>{draft.pickupRequired ? 'Requested' : 'Self Drop-off'}</dd>
              </div>
              <div>
                <dt style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Owner Contact</dt>
                <dd className="wrap-anywhere" style={{ margin: 0 }}>
                  {draft.ownerName} • {draft.ownerPhone}
                  {draft.ownerEmail ? ` • ${draft.ownerEmail}` : ''}
                </dd>
              </div>
              {draft.notes && (
                <div>
                  <dt style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Notes</dt>
                  <dd style={{ margin: 0 }}>{draft.notes}</dd>
                </div>
              )}
            </dl>
          </section>
        )}

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: '0.75rem',
            marginTop: '1.5rem',
            paddingTop: '1rem',
            borderTop: '1px solid var(--color-border)',
          }}
        >
          {currentStep > 1 ? (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => moveToStep(currentStep - 1)}
            >
              ← Back
            </button>
          ) : (
            <span />
          )}

          {currentStep < 4 ? (
            <button type="button" className="btn btn-primary" onClick={handleNext}>
              Next Step →
            </button>
          ) : (
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Confirming…' : 'Confirm Service Booking'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
