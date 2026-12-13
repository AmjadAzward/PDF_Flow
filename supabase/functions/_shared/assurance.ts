// Call only after Supabase Auth has validated this exact token via getUser(token).
export function hasSecondFactor(verifiedToken: string, userId: string) {
  try {
    const payload = verifiedToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const claims = JSON.parse(atob(payload));
    return claims.sub === userId && claims.aal === 'aal2' && claims.exp > Date.now() / 1000;
  } catch {
    return false;
  }
}
