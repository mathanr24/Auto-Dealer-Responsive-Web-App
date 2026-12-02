# Wireframes — Delhi MotoCare

Responsive wireframes (Desktop + 375px Mobile) for all six required screens:

1. **[01-home.svg](./01-home.svg)** — Home Screen (`/`): Dealership value proposition, quick registration lookup, KPI summary, Delhi NCR hubs, and primary booking CTA.
2. **[02-listing.svg](./02-listing.svg)** — Vehicle & Service Listing (`/vehicles`): Search, multi-criteria filters (Delhi hub, fuel/EV type, service status), sorting, pagination, loading skeletons, empty state, and error simulation/retry.
3. **[03-detail.svg](./03-detail.svg)** — Vehicle Detail & History (`/vehicles/:id`): Safe image fallback, long-name text wrapping, warranty specs, and chronological service history timeline (including empty-record edge case).
4. **[04-booking-form.svg](./04-booking-form.svg)** — Multi-Step Service Booking Form (`/book`): 4-step wizard (`Vehicle` → `Service & Hub` → `Owner` → `Review`) with per-step validation, `role="alert"` summaries, and focus management.
5. **[05-profile.svg](./05-profile.svg)** — Owner Profile & Garage (`/profile`): Owner details, saved two-wheelers (with empty-garage simulation edge case), and upcoming/past bookings.
6. **[06-admin.svg](./06-admin.svg)** — Service Advisor / Admin Console (`/admin`): Dealership bay KPIs, queue search/filters, and inline status transitions (`PATCH /api/bookings/:id`).
