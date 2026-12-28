import { describe, expect, it } from 'vitest';
import {
  formatDate,
  formatDateInput,
  getAnnouncementBadgeClass,
  getCategoryBadgeClass,
  getErrorMessage,
  getFieldErrors,
  getStatusBadgeClass,
} from '../formatters';

describe('formatters utilities', () => {
  it('formats valid dates and returns TBA for empty/invalid dates', () => {
    expect(formatDate(null)).toBe('TBA');
    expect(formatDate('not-a-date')).toBe('TBA');
    expect(formatDate('2027-03-15T00:00:00.000Z')).toMatch(/2027/);
  });

  it('formats input dates as YYYY-MM-DD', () => {
    expect(formatDateInput('2027-03-15T12:00:00.000Z')).toBe('2027-03-15');
    expect(formatDateInput('')).toBe('');
  });

  it('returns consistent badge classes with safe fallbacks', () => {
    expect(getCategoryBadgeClass('Hackathon')).toContain('teal');
    expect(getCategoryBadgeClass('UnknownCat')).toContain('slate');
    expect(getStatusBadgeClass('cancelled')).toContain('rose');
    expect(getAnnouncementBadgeClass('urgent')).toContain('amber');
  });

  it('extracts backend error messages and network fallbacks cleanly', () => {
    expect(getErrorMessage({ response: { data: { message: 'Already registered' } } })).toBe(
      'Already registered'
    );
    expect(getErrorMessage({ code: 'ERR_NETWORK' })).toMatch(/Unable to reach the server/i);
    expect(getErrorMessage(null, 'Fallback msg')).toBe('Fallback msg');
  });

  it('maps validation errors array into a field-keyed dictionary', () => {
    const err = {
      response: {
        data: {
          errors: [
            { field: 'title', message: 'Title too short' },
            { field: 'title', message: 'Second title error ignored' },
            { field: 'capacity', message: 'Must be >= 1' },
          ],
        },
      },
    };
    expect(getFieldErrors(err)).toEqual({
      title: 'Title too short',
      capacity: 'Must be >= 1',
    });
    expect(getFieldErrors({})).toEqual({});
  });
});
