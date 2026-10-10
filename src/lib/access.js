export const PRO_TOOL_IDS = new Set([
  'batch', 'workflow', 'searchable-ocr', 'ocr', 'smart-redact', 'sanitize',
  'compare', 'repair', 'pdf-to-csv', 'pdf-to-word', 'pdf-a', 'flatten', 'fill-forms',
]);

export function requiredPlanForPath(pathname) {
  if (pathname === '/scan-to-pdf') return 'pro';
  const match = pathname.match(/^\/tools\/([^/]+)/);
  return match && PRO_TOOL_IDS.has(match[1]) ? 'pro' : 'plus';
}

export function hasPlanAccess(plan, requiredPlan, isAdmin = false) {
  return isAdmin || requiredPlan === 'plus' || plan === 'pro';
}
