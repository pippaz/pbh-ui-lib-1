import { HttpErrorResponse } from '@angular/common/http';
import { FormControl } from '@angular/forms';
import { emailValidator, passwordValidator, phoneValidator, urlValidator } from './validators';
import { buildHttpParams, parseHttpError } from './http-utils';
import { validationMessages } from './validation-error-handler';
import { sanitizeFilename } from './string-utils';
import { escapeRegExp, matchesRegex } from './regex-utils';
import { toWords } from './to-words';

describe('generic validators', () => {
  it.each([emailValidator, passwordValidator(), phoneValidator, urlValidator])('allows optional empty values', validator => {
    expect(validator(new FormControl(''))).toBeNull();
    expect(validator(new FormControl(null))).toBeNull();
    expect(validator(new FormControl({ secret: true }))).not.toBeNull();
  });
  it('validates email, phone and HTTP URLs without credentials', () => {
    expect(emailValidator(new FormControl('name@example.com'))).toBeNull();
    expect(emailValidator(new FormControl('name@'))).toEqual({ email: true });
    expect(phoneValidator(new FormControl('+1 (555) 123-4567'))).toBeNull();
    expect(phoneValidator(new FormControl('abc1234567'))).toEqual({ phone: true });
    expect(urlValidator(new FormControl('https://example.com/path'))).toBeNull();
    for (const value of ['javascript:alert(1)', '/relative', '******example.com']) {
      expect(urlValidator(new FormControl(value))).toEqual({ url: true });
    }
  });
  it('uses configurable password policy and never returns the password', () => {
    expect(passwordValidator()(new FormControl('Abcdef1!'))).toBeNull();
    expect(passwordValidator()(new FormControl('abcdefg1'))).toEqual({ password: true });
    expect(passwordValidator({ minLength: 3, requireUppercase: false, requireNumber: false, requireSpecial: false })(new FormControl('abc'))).toBeNull();
  });
});
describe('safe error and query utilities', () => {
  it('never reflects secrets, full responses or raw messages', () => {
    const secret = 'secret-token-123';
    const error = new HttpErrorResponse({ status: 400, url: `https://example.com/${secret}`, error: { message: secret, password: secret } });
    expect(parseHttpError(error)).toEqual({ status: 400, message: 'The request is invalid.' });
    expect(parseHttpError(new Error(secret)).message).not.toContain(secret);
    expect(parseHttpError({ status: 401, message: secret }).status).toBe(0);
    expect(validationMessages({ required: true, password: { actualValue: secret }, [secret]: true }).join(' ')).not.toContain(secret);
  });
  it('builds encoded repeated parameters and omits absent/nonfinite values', () => {
    const params = buildHttpParams({ q: 'a&b', ids: [1, 2], active: false, empty: '', omit: null, bad: NaN, date: new Date('2020-01-01T00:00:00Z') });
    expect(params.getAll('ids')).toEqual(['1', '2']);
    expect(params.get('active')).toBe('false');
    expect(params.has('omit')).toBe(false);
    expect(params.has('bad')).toBe(false);
    expect(params.toString()).toContain('q=a%26b');
    expect(params.get('date')).toBe('2020-01-01T00:00:00.000Z');
  });
});
describe('filename and regex safety', () => {
  it.each(['', '.', '..', '   ', '\u0000'])('provides a safe fallback for %p', name => expect(sanitizeFilename(name)).toBe('download'));
  it.each(['../../file.txt', 'C:\\folder\\file.txt', 'name\u202efile.exe', 'CON.txt', 'LPT1'])('removes unsafe filename characters from %p', name => {
    const result = sanitizeFilename(name);
    expect(result).not.toMatch(/[/\\\u202a-\u202e]/);
    expect(Array.from(result).every(character => character.charCodeAt(0) > 31)).toBe(true);
    expect(result).not.toMatch(/^[.\s]|[.\s]$/);
    expect(result).not.toMatch(/^(con|lpt1)(\.|$)/i);
  });
  it('bounds filename length', () => expect(sanitizeFilename('x'.repeat(400))).toHaveLength(180));
  it('escapes literal patterns and does not mutate regex state', () => {
    expect(new RegExp(escapeRegExp('a.b[0]')).test('a.b[0]')).toBe(true);
    const pattern = /a/g;
    expect(matchesRegex('a', pattern)).toBe(true);
    expect(matchesRegex('a', pattern)).toBe(true);
    expect(pattern.lastIndex).toBe(0);
  });
});
describe('toWords supported finite range', () => {
  it.each([
    [0, 'zero'], [19, 'nineteen'], [21, 'twenty-one'], [105, 'one hundred five'],
    [1001, 'one thousand one'], [-42, 'minus forty-two'], [1000000000, 'one billion'],
    [999999999999, 'nine hundred ninety-nine billion nine hundred ninety-nine million nine hundred ninety-nine thousand nine hundred ninety-nine'],
  ])('converts %p', (value, words) => expect(toWords(value)).toBe(words));
  it.each([NaN, Infinity, -Infinity, 1.2, 1000000000000, -1000000000000])('rejects %p', value => expect(toWords(value)).toBe(''));
});
