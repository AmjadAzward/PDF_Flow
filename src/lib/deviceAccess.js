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

export function getDeviceInfo() {
  const ua = navigator.userAgent;
  const browser = /Edg\//.test(ua) ? 'Microsoft Edge' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Google Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Other browser';
  const operatingSystem = /Windows/.test(ua) ? 'Windows' : /Android/.test(ua) ? 'Android' : /iPhone|iPad|iPod/.test(ua) ? 'iOS / iPadOS' : /Mac OS/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : navigator.platform || 'Unknown OS';
  const deviceType = /iPad|Tablet/.test(ua) ? 'Tablet' : /Mobi|Android|iPhone/.test(ua) ? 'Mobile' : 'Desktop';
  return { browser, operating_system: operatingSystem, device_type: deviceType, device_label: `${operatingSystem} ${deviceType} · ${browser}` };
}

export async function verifyDeviceAccess() {
  const { data, error } = await supabase.functions.invoke('device-access', { body: { device_id: getDeviceId(), ...getDeviceInfo() } });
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
