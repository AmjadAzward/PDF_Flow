// This is the issuer's public endpoint, independent of a customer's own Supabase account.
export const registry = 'https://brkffkcfyukenwerfiqx.supabase.co/functions/v1/deployment-licenses';

export async function authorize(host, key, request = fetch) {
  if (!host || !/^pdf_[a-f0-9]{64}$/.test(key || '')) {
    throw new Error('Set PDF_FLOW_HOST and a valid PDF_FLOW_LICENSE from the issuer.');
  }
  const response = await request(registry, {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(10000),
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'build', host, key }),
  });
  if (!response.ok) throw new Error('Deployment authorization failed. Check the license, host and service availability.');
  const certificate = await response.json();
  if (certificate.host !== host || !/^[a-f0-9-]{36}$/.test(certificate.id) ||
      !(Date.parse(certificate.expires_at) > Date.now())) {
    throw new Error('Invalid deployment certificate.');
  }
  return { id: certificate.id, host };
}

export function verificationUrl({ id, host }) {
  return registry + '?' + new URLSearchParams({ id, host });
}
