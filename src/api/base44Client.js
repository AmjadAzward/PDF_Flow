import { createClient } from '@base44/sdk';
import { appParams } from '@/lib/app-params';

const { appId, token, functionsVersion, appBaseUrl } = appParams;

const unavailableClient = new Proxy(
  function unavailableBase44Client() {
    return Promise.reject(new Error('Base44 is unavailable because this local project is not linked to an app.'));
  },
  {
    get: (target, property) => property === 'then' ? undefined : unavailableClient,
  },
);

export const base44 = appId
  ? createClient({
      appId,
      token,
      functionsVersion,
      serverUrl: '',
      appBaseUrl,
    })
  : unavailableClient;
