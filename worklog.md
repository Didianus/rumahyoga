---
Task ID: 1
Agent: Main
Task: Fix capacity indicators on schedule page and fix deployment error

Work Log:
- Updated all schedule maxCapacity from 15-25 to 30 in prisma/seed.ts
- Updated Prisma schema default maxCapacity from 20 to 30
- Added capacity level helper functions to utils-rumah-yoga.ts (getCapacityLevel, getCapacityLabel, getCapacityDotColor, getCapacityBadgeClass, getCapacityBarColor, getCapacityTextColor)
- Completely rewrote schedule.tsx with: capacity legend, color-coded dots/badges, progress bars, full-capacity handling with "Maaf sudah penuh"
- Completely rewrote booking.tsx with: capacity info panel, progress bar, full-class warning, disabled submit when full
- Updated admin-schedules.tsx with capacity indicators and default 30 capacity
- Updated schedules API default capacity to 30
- Added demo data: Senin Hatha (22/30=yellow), Vinyasa (27/30=red), Power (30/30=full), Meditation (12/30=green)
- Reseeded database successfully
- Fixed deployment error by creating daemon.sh to keep dev server alive persistently

Stage Summary:
- 4-tier capacity system: Green (Tersedia <67%), Yellow (Hampir Penuh 67-86%), Red (Segera Penuh 87%+), Dark Red (Kelas Penuh 100%)
- Full class shows "Maaf sudah penuh" and disabled booking button
- Server running on port 3000 with daemon.sh keep-alive
- Gateway returning HTTP 200
