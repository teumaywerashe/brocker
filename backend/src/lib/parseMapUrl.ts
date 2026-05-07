/**
 * Extract latitude and longitude from common Google Maps URL formats.
 *
 * Supported patterns:
 *  - https://www.google.com/maps/place/.../@9.0054,38.7636,15z/...
 *  - https://maps.google.com/?q=9.0054,38.7636
 *  - https://www.google.com/maps?q=9.0054,38.7636
 *  - https://maps.app.goo.gl/... (short links — cannot be resolved server-side without a redirect follow)
 *  - Plain "lat,lng" string e.g. "9.0054,38.7636"
 */
export function parseMapUrl(input: string): { latitude: number; longitude: number } | null {
  const s = input.trim();

  // Pattern 1: /@lat,lng,zoom
  const atMatch = s.match(/@(-?\d+\.?\d*),(-?\d+\.?\d*)/);
  if (atMatch) {
    return { latitude: parseFloat(atMatch[1]), longitude: parseFloat(atMatch[2]) };
  }

  // Pattern 2: ?q=lat,lng or &q=lat,lng
  const qMatch = s.match(/[?&]q=(-?\d+\.?\d*),(-?\d+\.?\d*)/);
  if (qMatch) {
    return { latitude: parseFloat(qMatch[1]), longitude: parseFloat(qMatch[2]) };
  }

  // Pattern 3: plain "lat,lng"
  const plainMatch = s.match(/^(-?\d+\.?\d*),\s*(-?\d+\.?\d*)$/);
  if (plainMatch) {
    return { latitude: parseFloat(plainMatch[1]), longitude: parseFloat(plainMatch[2]) };
  }

  return null;
}
