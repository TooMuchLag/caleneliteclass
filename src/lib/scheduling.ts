import {
  addMinutes,
  parseISO,
  startOfDay,
  setHours,
  setMinutes,
  format,
  isBefore,
  isAfter,
  addDays,
} from "date-fns";
import { toZonedTime, fromZonedTime } from "date-fns-tz";

export const TIMEZONE = "America/Sao_Paulo";
export const WORK_START_HOUR = 9;
export const WORK_END_HOUR = 24; // Midnight (slots can end at midnight)
export const MAX_DAYS_AHEAD = 14;

export interface BusyInterval {
  start: string;
  end: string;
}

export interface BusyData {
  [email: string]: {
    busy: BusyInterval[];
  };
}

export interface TimeSlot {
  start: Date;
  end: Date;
  startFormatted: string;
  endFormatted: string;
  startISO: string;
  endISO: string;
}

/**
 * Gets the available dates for scheduling (next 14 days from today)
 */
export function getAvailableDates(): Date[] {
  const dates: Date[] = [];
  const today = new Date();
  
  for (let i = 0; i < MAX_DAYS_AHEAD; i++) {
    const date = addDays(today, i);
    // Skip weekends (optional - uncomment to enable)
    // const dayOfWeek = date.getDay();
    // if (dayOfWeek === 0 || dayOfWeek === 6) continue;
    dates.push(startOfDay(date));
  }
  
  return dates;
}

/**
 * Generates all possible time slots for a given date based on duration
 */
function generateAllSlotsForDate(date: Date, durationMinutes: number): TimeSlot[] {
  const slots: TimeSlot[] = [];
  
  // Get the date components (year, month, day) from the input date
  // and create slots in São Paulo timezone
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();
  
  // Create a date string for the specific day in São Paulo timezone
  // Format: YYYY-MM-DD
  const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  
  // Create work start time in São Paulo timezone
  const workStartStr = `${dateStr}T${String(WORK_START_HOUR).padStart(2, '0')}:00:00`;
  
  // Convert to UTC (these represent São Paulo local times)
  let slotStart = fromZonedTime(workStartStr, TIMEZONE);
  
  // For work end time, if it's 24 (midnight), use 00:00 of the next day
  let workEndTime: Date;
  if (WORK_END_HOUR >= 24) {
    const nextDay = addDays(date, 1);
    const nextDayStr = `${nextDay.getFullYear()}-${String(nextDay.getMonth() + 1).padStart(2, '0')}-${String(nextDay.getDate()).padStart(2, '0')}`;
    workEndTime = fromZonedTime(`${nextDayStr}T00:00:00`, TIMEZONE);
  } else {
    const workEndStr = `${dateStr}T${String(WORK_END_HOUR).padStart(2, '0')}:00:00`;
    workEndTime = fromZonedTime(workEndStr, TIMEZONE);
  }
  
  // Generate slots
  while (true) {
    const slotEnd = addMinutes(slotStart, durationMinutes);
    
    // Check if slot ends before or at work end time
    if (isAfter(slotEnd, workEndTime)) break;
    
    // Convert to São Paulo time for display
    const slotStartSP = toZonedTime(slotStart, TIMEZONE);
    const slotEndSP = toZonedTime(slotEnd, TIMEZONE);
    
    slots.push({
      start: slotStart,
      end: slotEnd,
      startFormatted: format(slotStartSP, "HH:mm"),
      endFormatted: format(slotEndSP, "HH:mm"),
      startISO: slotStart.toISOString(),
      endISO: slotEnd.toISOString(),
    });
    
    // Move to next slot (30 min intervals for 30 min calls, 60 min for 60 min calls)
    slotStart = addMinutes(slotStart, durationMinutes === 30 ? 30 : 60);
  }
  
  return slots;
}

/**
 * Checks if two time intervals overlap
 */
function intervalsOverlap(
  slot: { start: Date; end: Date },
  busy: { start: Date; end: Date }
): boolean {
  // Two intervals overlap if one starts before the other ends
  return isBefore(slot.start, busy.end) && isAfter(slot.end, busy.start);
}

/**
 * Checks if a slot conflicts with busy intervals for a specific email
 */
function isSlotBusyForEmail(
  slot: { start: Date; end: Date },
  busyIntervals: BusyInterval[]
): boolean {
  for (const busyInterval of busyIntervals) {
    const busyStart = parseISO(busyInterval.start);
    const busyEnd = parseISO(busyInterval.end);
    
    if (intervalsOverlap(slot, { start: busyStart, end: busyEnd })) {
      return true;
    }
  }
  return false;
}

/**
 * Calculates the minimum booking time based on API behavior:
 * - Add 2 hours to now
 * - Round up to the next full hour
 */
function getMinBookingTime(): Date {
  const now = new Date();
  // Add 2 hours
  const d = addMinutes(now, 2 * 60);
  
  // Round up to the next full hour if not already on an exact hour
  if (d.getMinutes() !== 0 || d.getSeconds() !== 0 || d.getMilliseconds() !== 0) {
    d.setHours(d.getHours() + 1);
  }
  d.setMinutes(0, 0, 0);
  
  return d;
}

/**
 * Filters slots based on busy intervals from multiple calendars
 * A slot is available if AT LEAST ONE of the emails is free at that time
 */
export function getAvailableSlots(
  date: Date,
  durationMinutes: number,
  busyData: BusyData,
  emailsToCheck: string[]
): TimeSlot[] {
  const allSlots = generateAllSlotsForDate(date, durationMinutes);
  const now = new Date();
  // Calculate minimum booking time matching API behavior (now + 2h, rounded to next full hour)
  const minBookingTime = getMinBookingTime();
  
  return allSlots.filter((slot) => {
    // Filter out past slots
    if (isBefore(slot.start, now)) return false;
    
    // Filter out slots before the API's data window starts
    if (isBefore(slot.start, minBookingTime)) return false;
    
    // Check if AT LEAST ONE email is available for this slot
    // A slot is available if ANY of the emails is free
    for (const email of emailsToCheck) {
      const calendarBusy = busyData[email]?.busy || [];
      
      // If this email is NOT busy for this slot, the slot is available
      if (!isSlotBusyForEmail(slot, calendarBusy)) {
        return true;
      }
    }
    
    // All emails are busy for this slot
    return false;
  });
}

/**
 * Gets all email addresses from the busy data
 */
export function getAllEmailsFromBusyData(busyData: BusyData): string[] {
  return Object.keys(busyData);
}

/**
 * Formats a date for display
 */
export function formatDateDisplay(date: Date): string {
  const zonedDate = toZonedTime(date, TIMEZONE);
  return format(zonedDate, "dd/MM/yyyy");
}

/**
 * Formats a date for calendar header
 */
export function formatDateHeader(date: Date): string {
  const zonedDate = toZonedTime(date, TIMEZONE);
  return format(zonedDate, "EEEE, d 'de' MMMM", { locale: undefined });
}
