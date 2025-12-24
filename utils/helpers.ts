
/**
 * Generates a non-guessable, alphanumeric Hall Ticket Number.
 * Format: CSCA-YYYY-[RANDOM_ALPHANUMERIC]
 */
export const generateHallTicketNumber = (): string => {
  const year = new Date().getFullYear();
  const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `CSCA-${year}-${randomPart}`;
};

export const formatDate = (date: Date): string => {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  }).format(date);
};
