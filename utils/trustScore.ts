/**
 * Calculates a trust score (0-5) based on the content of the message.
 * Logic based on Aspass Connect PDF requirements.
 */
export const calculateTrustScore = (text: string, phone: string | null, hasSalary: boolean): number => {
  let score = 0;

  const lowerText = text.toLowerCase();

  // Base Score
  score += 1; 

  // Phone Number presence (+2)
  if (phone && phone.length >= 10) {
    score += 2;
  }

  // Financial details presence (+2)
  if (hasSalary || /₹|rs\.|rupees|salary|price|charge/.test(lowerText)) {
    score += 2;
  }

  // Keyword checks (+1 max)
  if (/shop|store|pvt ltd|limited|company|agency/.test(lowerText)) {
    score += 1;
  }

  // Penalties (-1 each)
  if (/invest|scheme|double money/.test(lowerText)) {
    score -= 2;
  }

  // Cap at 5, Floor at 0
  return Math.max(0, Math.min(5, score));
};
