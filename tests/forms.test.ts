import { describe, expect, it } from 'vitest';
import { drag, hold, place, square, whole } from '../components/avatar-upload/crop';
import { anyFree } from '../components/calendar/free';
import { find, hits, pieces } from '../components/combobox/find';
import { partOf, pressed, reach, tidy } from '../components/date-range-picker/range';
import { allowedText, news, sizeOf, sort } from '../components/file-dropzone/files';
import { codeOf, countries, moved } from '../components/input/countries';
import { moveTo, nearest, snap } from '../components/slider/slide';
import { length, listOf, parse, show, startAt } from '../components/time-picker/times';

describe('times', () => {
  it.each([['9', '09:00'], ['930', '09:30'], ['0930', '09:30'], ['9.30', '09:30'], ['9:30pm', '21:30'], ['9.30 p.m.', '21:30'], ['12am', '00:00'], ['12 pm', '12:00'], ['21:30', '21:30'], ['noon', '12:00'], ['midnight', '00:00'], ['7 a', '07:00'], ['14h30', '14:30'], ['9 30', '09:30']])('%s', (typed, time) => expect(parse(typed)).toBe(time));
  it.each(['', 'half nine', '25', '9:75', '13pm', '0am', '9:3', '99999'])('not a time: "%s"', (typed) => expect(parse(typed)).toBeNull());
  it('are listed from a start, with how long each is', () => {
    expect(listOf(30, '09:00', '10:30')).toEqual(['09:00', '09:30', '10:00', '10:30']);
    expect(listOf(30, undefined, '10:15', '09:10')).toEqual(['09:40', '10:10']);
    expect(listOf(0)).toEqual([]);
    expect(['09:30', '10:30', '11:00', '09:31', '08:00'].map((x) => length('09:00', x))).toEqual(['30 minutes', '1 hour 30', '2 hours', '31 minutes', '']);
    expect(startAt(['09:00', '09:30', '10:00'], '09:40')).toBe(1);
    expect([show('21:30', 'en-GB'), show('21:30', 'en-US'), show('00:05', 'en-US')]).toEqual(['21:30', '9:30 pm', '12:05 am']);
  });
});

describe('a range of days', () => {
  const taken = (d: string) => d === '2030-03-10';
  it('starts again with an earlier day', () => {
    expect(pressed('2030-03-06', { start: null, end: null }, 0)).toEqual({ value: { start: '2030-03-06', end: null }, half: 1 });
    expect(pressed('2030-03-09', { start: '2030-03-06', end: null }, 1)).toEqual({ value: { start: '2030-03-06', end: '2030-03-09' }, half: 0 });
    expect(pressed('2030-03-04', { start: '2030-03-06', end: null }, 1)).toEqual({ value: { start: '2030-03-04', end: null }, half: 1 });
  });
  it('never jumps over a day that is taken', () => {
    expect(reach('2030-03-06', undefined, taken)).toBe('2030-03-09');
    expect(reach('2030-03-06', '2030-03-08', taken)).toBe('2030-03-08');
    expect(tidy({ start: '2030-03-06', end: '2030-03-12' }, undefined, undefined, taken)).toEqual({ start: '2030-03-06', end: null });
    expect(tidy({ start: '2030-03-09', end: '2030-03-06' })).toEqual({ start: '2030-03-06', end: '2030-03-09' });
  });
  it('says where a day is', () => {
    const r = { start: '2030-03-06', end: '2030-03-08' };
    expect(['2030-03-05', '2030-03-06', '2030-03-07', '2030-03-08'].map((d) => partOf(d, r))).toEqual(['', 'first day', 'in between', 'last day']);
  });
  it('knows a month with nothing free', () => {
    expect(anyFree('2030-02', undefined, undefined, () => true)).toBe(false);
    expect(anyFree('2030-02', '2030-02-28')).toBe(true);
    expect(anyFree('2030-02', '2030-03-01')).toBe(false);
  });
});

describe('a slider', () => {
  it('stops at its steps and its ends', () => {
    expect([snap(463, 0, 2000, 50), snap(-5, 0, 100, 1), snap(0.30000001, 0, 1, 0.1), snap(12, 5, 100, 10), snap(998, 0, 995, 10)]).toEqual([450, 0, 0.3, 15, 995]);
  });
  it('lets two handles meet but not cross', () => {
    expect(moveTo([10, 20], 0, 30)).toEqual([20, 20]);
    expect(moveTo([10, 20], 1, 5)).toEqual([10, 10]);
    expect([nearest([10, 20], 12), nearest([10, 20], 18), nearest([15, 15], 16), nearest([15, 15], 14), nearest(5, 90)]).toEqual([0, 1, 1, 0, 0]);
  });
});

describe('finding an option', () => {
  const list = [{ value: 'a', label: 'North Mill', detail: 'Zoë Lane' }, { value: 'b', label: 'Lane House' }, { value: 'c', label: 'Hill, 12' }];
  it('looks at the start of words, names first, without accents', () => {
    expect(find(list, 'lane').map((x) => x.value)).toEqual(['b', 'a']);
    expect(find(list, 'zoe').map((x) => x.value)).toEqual(['a']);
    expect(find(list, 'ill')).toEqual([]);
    expect(find(list, 'mill nor').map((x) => x.value)).toEqual(['a']);
    expect(hits('North Mill', 'mi')).toEqual([[6, 8]]);
  });
  it('marks what was typed', () => {
    expect(pieces('North Mill', 'mi')).toEqual([{ text: 'North ', on: false }, { text: 'Mi', on: true }, { text: 'll', on: false }]);
    expect(pieces('North', '')).toEqual([{ text: 'North', on: false }]);
  });
});

describe('phone numbers', () => {
  it('move the country when they carry their own code', () => {
    expect(moved('+44 7700 900123', 'FR')).toEqual({ country: 'GB', rest: '7700 900123' });
    expect(moved('0033 6 12 34', 'GB')).toEqual({ country: 'FR', rest: '6 12 34' });
    expect(moved('+1 416 555 0100', 'CA')?.country).toBe('CA');
    expect(moved('+1 416 555 0100', 'GB')?.country).toBe('US');
    expect(moved('07700 900123', 'GB')).toBeUndefined();
    expect(moved('+', 'GB')).toBeUndefined();
  });
  it('lists the usual country first, and each once', () => {
    const list = countries('GB');
    expect(list[0]).toMatchObject({ value: 'GB', detail: '+44' });
    expect(new Set(list.map((c) => c.value)).size).toBe(list.length);
    expect(codeOf('XX')).toBe('');
  });
});

describe('files', () => {
  it('keeps the good and explains the rest', () => {
    const { good, bad } = sort([{ name: 'a.pdf', size: 5 }, { name: 'b.HEIC', size: 5 }, { name: 'c.jpeg', size: 5 }, { name: 'd.pdf', size: 12e6 }, { name: 'e.pdf', size: 0 }, { name: 'pdf', size: 3 }], ['pdf', 'jpg'], 10, true);
    expect(good.map((f) => f.name)).toEqual(['a.pdf', 'c.jpeg']);
    expect(bad).toEqual(['b.HEIC is not a PDF or JPG', 'd.pdf is 12 MB. The most is 10 MB', 'e.pdf is empty', 'pdf is not a PDF or JPG']);
    expect(sort([{ name: 'a.pdf' }, { name: 'b.pdf' }], ['pdf'], 10, false)).toMatchObject({ good: [{ name: 'a.pdf' }], bad: ['b.pdf was left out. Only one file is needed'] });
  });
  it('says sizes and changes in words', () => {
    expect([12, 8400, 2.44e6, 25e6].map(sizeOf)).toEqual(['12 bytes', '8 KB', '2.4 MB', '25 MB']);
    expect(allowedText(['pdf', 'csv'], 10)).toBe('PDF or CSV, up to 10 MB');
    expect(news([{ id: '1', name: 'a.pdf', progress: 0.4 }], [{ id: '1', name: 'a.pdf', progress: 0.6 }])).toBe('');
    expect(news([{ id: '1', name: 'a.pdf', progress: 0.4 }], [{ id: '1', name: 'a.pdf' }])).toBe('a.pdf added');
  });
});

describe('cropping', () => {
  const wide = { width: 400, height: 200 };
  it('always fills the window', () => {
    expect(hold({ x: 0, y: 0, zoom: 1 }, wide)).toEqual({ x: 0.25, y: 0.5, zoom: 1 });
    expect(square({ x: 0.5, y: 0.5, zoom: 2 }, wide)).toEqual({ x: 150, y: 50, size: 100 });
    expect(drag({ x: 0.5, y: 0.5, zoom: 1 }, wide, { x: 9999, y: 40 }, 100)).toMatchObject({ x: 0.25, y: 0.5 });
    const at = place({ x: 0.5, y: 0.5, zoom: 1 }, wide);
    expect(at).toEqual({ width: 2, height: 1, left: -0.5, top: -0 });
  });
  it('keeps a logo whole', () => expect(whole(wide)).toEqual({ x: 0, y: 128, width: 512, height: 256 }));
});
