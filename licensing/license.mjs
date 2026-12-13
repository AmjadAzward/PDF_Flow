import { randomUUID, sign, verify } from 'node:crypto';

function hostname(value) {
  const host = value?.toLowerCase();
  if (!host || host.length > 253 || !host.split('.').every(label =>
    /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))) {
    throw new Error('Enter a hostname such as pdf.example.com without a protocol, port or path.');
  }
  return host;
}

export function issue(domain, privateKey) {
  const payload = Buffer.from(JSON.stringify({
    product: 'pdf-flow-deployment-v1', id: randomUUID(), host: hostname(domain),
  })).toString('base64url');
  return payload + '.' + sign(null, Buffer.from(payload), privateKey).toString('base64url');
}

export function validate(token, domain, publicKey) {
  const host = hostname(domain);
  if (!token || !/^[\w-]+\.[\w-]+$/.test(token)) throw new Error('Missing or malformed PDF_FLOW_LICENSE.');
  const [payload, signature] = token.split('.');
  const bytes = Buffer.from(signature, 'base64url');
  if (bytes.toString('base64url') !== signature || !verify(null, Buffer.from(payload), publicKey, bytes)) {
    throw new Error('Invalid PDF Flow license signature.');
  }
  const claims = JSON.parse(Buffer.from(payload, 'base64url'));
  if (claims.product !== 'pdf-flow-deployment-v1' || claims.host !== host) {
    throw new Error('License does not match this deployment hostname.');
  }
  return claims;
}
