import { createHash, timingSafeEqual } from 'node:crypto';

const SHA256_BYTES = 32;

export function hashRefreshToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function refreshTokenHashMatches(
  stored: string,
  presented: string,
): boolean {
  const storedBytes = Buffer.from(stored, 'hex');
  const presentedBytes = Buffer.from(presented, 'hex');
  if (
    storedBytes.length !== SHA256_BYTES ||
    presentedBytes.length !== SHA256_BYTES
  ) {
    return false;
  }
  return timingSafeEqual(storedBytes, presentedBytes);
}

interface RefreshClaimsFields {
  sub: unknown;
}

function hasSub(value: object): value is RefreshClaimsFields {
  return 'sub' in value;
}

export function refreshTokenSubject(payload: object): number | undefined {
  if (!hasSub(payload)) {
    return undefined;
  }
  if (typeof payload.sub !== 'number' || !Number.isInteger(payload.sub)) {
    return undefined;
  }
  return payload.sub;
}
