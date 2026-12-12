const allowed = new Set<string>();
chrome.storage.local.get('gaze.allowlist', result => {
  for (const origin of (result['gaze.allowlist'] as string[] | undefined) ?? []) allowed.add(origin);
  if (!allowed.has(location.origin)) return;
  document.documentElement.dataset.gazeEnabled = 'true';
});
