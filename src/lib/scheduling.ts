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
export const WORK_END_HOUR = 20;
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
  
  // Create work start time in São Paulo timezone
  const dayInSP = toZonedTime(date, TIMEZONE);
  let slotStart = setMinutes(setHours(startOfDay(dayInSP), WORK_START_HOUR), 0);
  const workEndTime = setMinutes(setHours(startOfDay(dayInSP), WORK_END_HOUR), 0);
  
  // Generate slots
  while (true) {
    const slotEnd = addMinutes(slotStart, durationMinutes);
    
    // Check if slot ends before or at work end time
    if (isAfter(slotEnd, workEndTime)) break;
    
    // Convert back to UTC for storage
    const slotStartUTC = fromZonedTime(slotStart, TIMEZONE);
    const slotEndUTC = fromZonedTime(slotEnd, TIMEZONE);
    
    slots.push({
      start: slotStartUTC,
      end: slotEndUTC,
      startFormatted: format(slotStart, "HH:mm"),
      endFormatted: format(slotEnd, "HH:mm"),
      startISO: slotStartUTC.toISOString(),
      endISO: slotEndUTC.toISOString(),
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
 * Filters slots based on busy intervals from multiple calendars
 */
export function getAvailableSlots(
  date: Date,
  durationMinutes: number,
  busyData: BusyData,
  emailsToCheck: string[]
): TimeSlot[] {
  const allSlots = generateAllSlotsForDate(date, durationMinutes);
  const now = new Date();
  
  return allSlots.filter((slot) => {
    // Filter out past slots
    if (isBefore(slot.start, now)) return false;
    
    // Check if slot conflicts with any busy interval from the relevant calendars
    for (const email of emailsToCheck) {
      const calendarBusy = busyData[email]?.busy || [];
      
      for (const busyInterval of calendarBusy) {
        const busyStart = parseISO(busyInterval.start);
        const busyEnd = parseISO(busyInterval.end);
        
        if (intervalsOverlap(slot, { start: busyStart, end: busyEnd })) {
          return false;
        }
      }
    }
    
    return true;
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
