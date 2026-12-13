import { build } from 'vite';
import { authorize, verificationUrl } from './online.mjs';

const certificate = await authorize(process.env.PDF_FLOW_HOST?.trim().toLowerCase(), process.env.PDF_FLOW_LICENSE);
delete process.env.PDF_FLOW_LICENSE;
await build({
  define: { 'import.meta.env.PDF_FLOW_CERTIFICATE': JSON.stringify(certificate) },
  plugins: [{
    name: 'pdf-flow-certificate',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'pdf-flow-license.txt', source: verificationUrl(certificate) });
    },
  }],
});
