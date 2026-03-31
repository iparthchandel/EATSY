/**
 * Combine class names
 * @param {string[]} classes - Array of class names
 * @returns {string} - Combined class names
 */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

/**
 * Formats a number with commas
 * @param {number} num - Number to format
 * @returns {string} - Formatted number
 */
export function formatNumber(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/**
 * Format a currency value
 * @param {number} value - Value to format
 * @param {string} currency - Currency symbol
 * @returns {string} - Formatted currency
 */
export function formatCurrency(value, currency = '$') {
  return `${currency}${parseFloat(value).toFixed(2)}`;
}
