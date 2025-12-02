/**
 * Creates a URL for a page in the application
 * @param {string} pageName - The name of the page
 * @returns {string} The URL path for the page
 */
export function createPageUrl(pageName) {
    return `/${pageName}`;
}

/**
 * Formats a number as currency (EUR)
 * @param {number} amount - The amount to format
 * @returns {string} Formatted currency string
 */
export function formatCurrency(amount) {
    return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'EUR',
    }).format(amount);
}

/**
 * Formats a date to French locale
 * @param {Date|string} date - The date to format
 * @returns {string} Formatted date string
 */
export function formatDate(date) {
    return new Date(date).toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
}

/**
 * Formats a date to short format
 * @param {Date|string} date - The date to format
 * @returns {string} Formatted date string (DD/MM/YYYY)
 */
export function formatShortDate(date) {
    return new Date(date).toLocaleDateString('fr-FR');
}
