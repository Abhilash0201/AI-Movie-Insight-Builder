/**
 * Unit tests for utility functions
 */

import { 
  isValidImdbId, 
  formatImdbId, 
  parseImdbRating, 
  formatNumber,
  truncateText,
  cn 
} from '../app/lib/utils';

describe('Utility Functions', () => {
  describe('isValidImdbId', () => {
    it('should return true for valid IMDb IDs', () => {
      expect(isValidImdbId('tt0133093')).toBe(true);   // The Matrix
      expect(isValidImdbId('tt0111161')).toBe(true);   // Shawshank
      expect(isValidImdbId('tt0468569')).toBe(true);   // Dark Knight
      expect(isValidImdbId('tt0000001')).toBe(true);   // Minimum digits
      expect(isValidImdbId('tt123456789')).toBe(true); // Maximum digits
    });

    it('should return false for invalid IMDb IDs', () => {
      expect(isValidImdbId('')).toBe(false);
      expect(isValidImdbId('invalid')).toBe(false);
      expect(isValidImdbId('tt123')).toBe(false);      // Too few digits
      expect(isValidImdbId('tt1234567890')).toBe(false); // Too many digits
      expect(isValidImdbId('0133093')).toBe(false);    // Missing tt prefix
      expect(isValidImdbId('TT0133093')).toBe(false);  // Uppercase (should be lowercase)
      expect(isValidImdbId('tt0133093a')).toBe(false); // Extra character
      expect(isValidImdbId('tt013309')).toBe(false);   // Only 6 digits
    });

    it('should handle edge cases', () => {
      expect(isValidImdbId('  tt0133093  ')).toBe(true); // With whitespace
      expect(isValidImdbId('TT0133093')).toBe(true);     // Case insensitive
      expect(isValidImdbId(null as unknown as string)).toBe(false);
      expect(isValidImdbId(undefined as unknown as string)).toBe(false);
      expect(isValidImdbId(123 as unknown as string)).toBe(false);
    });
  });

  describe('formatImdbId', () => {
    it('should format valid IMDb IDs correctly', () => {
      expect(formatImdbId('tt0133093')).toBe('tt0133093');
      expect(formatImdbId('  tt0133093  ')).toBe('tt0133093');
      expect(formatImdbId('TT0133093')).toBe('tt0133093');
    });

    it('should return null for invalid IMDb IDs', () => {
      expect(formatImdbId('invalid')).toBeNull();
      expect(formatImdbId('')).toBeNull();
      expect(formatImdbId('tt123')).toBeNull();
    });
  });

  describe('parseImdbRating', () => {
    it('should parse valid rating strings', () => {
      expect(parseImdbRating('8.7')).toBe(8.7);
      expect(parseImdbRating('10')).toBe(10);
      expect(parseImdbRating('0')).toBe(0);
      expect(parseImdbRating('7.5')).toBe(7.5);
    });

    it('should return null for invalid rating strings', () => {
      expect(parseImdbRating('N/A')).toBeNull();
      expect(parseImdbRating('')).toBeNull();
      expect(parseImdbRating('invalid')).toBeNull();
      expect(parseImdbRating(null as unknown as string)).toBeNull();
    });
  });

  describe('formatNumber', () => {
    it('should format numbers with commas', () => {
      expect(formatNumber(1000)).toBe('1,000');
      expect(formatNumber(1000000)).toBe('1,000,000');
      expect(formatNumber(1234567)).toBe('1,234,567');
    });

    it('should handle string inputs', () => {
      expect(formatNumber('1000')).toBe('1,000');
      expect(formatNumber('1,000,000')).toBe('1,000,000');
    });

    it('should handle invalid inputs gracefully', () => {
      expect(formatNumber('invalid')).toBe('invalid');
      expect(formatNumber('')).toBe('');
    });
  });

  describe('truncateText', () => {
    it('should truncate text longer than maxLength', () => {
      const longText = 'This is a very long text that needs to be truncated';
      expect(truncateText(longText, 20)).toBe('This is a very long...');
    });

    it('should not truncate text shorter than maxLength', () => {
      const shortText = 'Short text';
      expect(truncateText(shortText, 100)).toBe('Short text');
    });

    it('should handle edge cases', () => {
      expect(truncateText('', 10)).toBe('');
      expect(truncateText(null as unknown as string, 10)).toBe(null);
      expect(truncateText(undefined as unknown as string, 10)).toBe(undefined);
    });
  });

  describe('cn (className utility)', () => {
    it('should merge class names correctly', () => {
      expect(cn('class1', 'class2')).toBe('class1 class2');
      expect(cn('class1', false && 'class2', 'class3')).toBe('class1 class3');
    });

    it('should handle conditional classes', () => {
      const isActive = true;
      expect(cn('base', isActive && 'active')).toBe('base active');
      expect(cn('base', !isActive && 'inactive')).toBe('base');
    });

    it('should merge Tailwind classes correctly', () => {
      expect(cn('px-2 py-1', 'px-4')).toBe('py-1 px-4');
      expect(cn('text-red-500', 'text-blue-500')).toBe('text-blue-500');
    });
  });
});
