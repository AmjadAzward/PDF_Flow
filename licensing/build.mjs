import { readFileSync } from 'node:fs';
import { build } from 'vite';
import { validate } from './license.mjs';

const publicKey = readFileSync(new URL('./public.pem', import.meta.url));
const token = process.env.PDF_FLOW_LICENSE;
const { host, id } = validate(token, process.env.PDF_FLOW_HOST, publicKey);
console.log(`Verified deployment license ${id} for ${host}`);
await build({
  define: { 'import.meta.env.PDF_FLOW_LICENSED_HOST': JSON.stringify(host) },
  plugins: [{
    name: 'pdf-flow-certificate',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'pdf-flow-license.txt', source: token });
    },
  }],
});
