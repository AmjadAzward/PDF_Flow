import { supabase } from '@/api/supabaseClient';

const DEVICE_KEY = 'pdfflow_device_id';

export function getDeviceId() {
  let deviceId = window.localStorage.getItem(DEVICE_KEY);
  if (!deviceId) {
    deviceId = crypto.randomUUID();
    window.localStorage.setItem(DEVICE_KEY, deviceId);
  }
  return deviceId;
}

export async function verifyDeviceAccess() {
  const { data, error } = await supabase.functions.invoke('device-access', { body: { device_id: getDeviceId() } });
  if (error) {
    let message = error.message;
    try {
      const details = await error.context?.json();
      message = details?.error || message;
    } catch {
      // Keep the SDK error when the response has no JSON body.
    }
    throw new Error(message);
  }
  if (data?.error) throw new Error(data.error);
  return data;
}
