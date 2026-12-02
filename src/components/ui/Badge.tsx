import type { BookingStatus } from '../../types';

const STATUS_CLASS: Record<BookingStatus, string> = {
  Scheduled: 'badge badge-scheduled',
  'In Service Bay': 'badge badge-bay',
  'Ready for Pickup': 'badge badge-ready',
  Completed: 'badge badge-completed',
};

interface StatusBadgeProps {
  status: BookingStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return <span className={STATUS_CLASS[status]}>{status}</span>;
}
