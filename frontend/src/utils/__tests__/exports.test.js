import { describe, expect, it } from 'vitest';
import { buildEventIcsContent } from '../calendar';
import { buildCsv, escapeCsvCell } from '../csv';

describe('calendar export utility', () => {
  it('generates valid RFC-5545 VCALENDAR/VEVENT content with escaped punctuation', () => {
    const ics = buildEventIcsContent({
      _id: 'evt123',
      title: 'Web Dev, AI; & Cloud',
      description: 'Line 1\nLine 2',
      date: '2027-04-10T00:00:00.000Z',
      startTime: '02:30 PM',
      endTime: '04:00 PM',
      venue: 'Hall A, Block 2',
    });
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('BEGIN:VEVENT');
    expect(ics).toContain('UID:evt123@campusconnect');
    expect(ics).toContain('SUMMARY:Web Dev\\, AI\\; & Cloud');
    expect(ics).toContain('DESCRIPTION:Line 1\\nLine 2');
    expect(ics).toContain('DTSTART:20270410T143000Z');
    expect(ics).toContain('DTEND:20270410T160000Z');
    expect(ics).toContain('END:VCALENDAR');
  });
});

describe('csv export utility', () => {
  it('escapes double quotes and neutralizes formula injection prefixes', () => {
    expect(escapeCsvCell('Hello "World"')).toBe('"Hello ""World"""');
    expect(escapeCsvCell('=CMD()')).toBe('"\'=CMD()"');
    expect(escapeCsvCell('+1234')).toBe('"\'+1234"');
    expect(escapeCsvCell('@SUM(A1)')).toBe('"\'@SUM(A1)"');
  });

  it('builds CRLF-separated CSV tables', () => {
    const csv = buildCsv(['Name', 'Role'], [['Aarav', 'student'], ['Diya', 'admin']]);
    expect(csv).toBe('"Name","Role"\r\n"Aarav","student"\r\n"Diya","admin"');
  });
});
