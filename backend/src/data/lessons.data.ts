// Static curriculum content (MODULES) has been removed. Modules, lessons, and
// questions are now fully managed by admins and stored in the database
// (see the Module, Lesson, and Question Prisma models).
//
// This file now only holds small, app-level display config that isn't
// "curriculum content" — the path map colors/offsets and hearts config.

export const UNIT_COLORS = ['blue', 'purple', 'green'];
export const HEARTS_MAX = 5;
export const OFFSETS = [0, 55, 0, -55, 0, 55, 0, -55];