import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

/**
 * Utility function to merge Tailwind CSS classes
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Validates IMDb ID format
 * IMDb IDs should start with 'tt' followed by 7-9 digits
 * @param id - The IMDb ID to validate
 * @returns boolean indicating if the ID is valid
 */
export function isValidImdbId(id: string): boolean {
  if (!id || typeof id !== 'string') {
    return false;
  }
  
  // Trim whitespace and convert to lowercase
  const trimmedId = id.trim().toLowerCase();
  
  // IMDb ID pattern: tt followed by 7-9 digits
  const imdbPattern = /^tt\d{7,9}$/;
  
  return imdbPattern.test(trimmedId);
}

/**
 * Formats IMDb ID to standard format
 * @param id - The IMDb ID to format
 * @returns formatted IMDb ID or null if invalid
 */
export function formatImdbId(id: string): string | null {
  if (!isValidImdbId(id)) {
    return null;
  }
  
  return id.trim().toLowerCase();
}

/**
 * Extracts numeric rating from IMDb rating string
 * @param rating - IMDb rating string (e.g., "8.7")
 * @returns numeric rating or null
 */
export function parseImdbRating(rating: string): number | null {
  const parsed = parseFloat(rating);
  return isNaN(parsed) ? null : parsed;
}

/**
 * Formats a number with commas as thousands separators
 * @param num - Number to format
 * @returns formatted string
 */
export function formatNumber(num: number | string): string {
  const parsed = typeof num === 'string' ? parseInt(num.replace(/,/g, ''), 10) : num;
  if (isNaN(parsed)) return String(num);
  return parsed.toLocaleString('en-US');
}

/**
 * Truncates text to a specified length with ellipsis
 * @param text - Text to truncate
 * @param maxLength - Maximum length
 * @returns truncated text
 */
export function truncateText(text: string, maxLength: number): string {
  if (!text || text.length <= maxLength) {
    return text;
  }
  return text.slice(0, maxLength).trim() + '...';
}

/**
 * Debounces a function call
 * @param fn - Function to debounce
 * @param delay - Delay in milliseconds
 * @returns debounced function
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Retry a function with exponential backoff
 * @param fn - Function to retry
 * @param maxRetries - Maximum number of retries
 * @param delay - Initial delay in milliseconds
 * @returns result of the function
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<T> {
  let lastError: Error;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      
      if (attempt < maxRetries) {
        const backoffDelay = delay * Math.pow(2, attempt);
        await new Promise(resolve => setTimeout(resolve, backoffDelay));
      }
    }
  }
  
  throw lastError!;
}
