document.documentElement.style.background = '#f4f7fb';
document.documentElement.style.color = '#10244a';
document.body.innerHTML = '<main style="width:280px;padding:16px;font-family:system-ui"><h2>Gaze Anywhere</h2><p>Extension scaffold ready. Gaze control is off until enabled per site.</p><button id="open-options" style="width:100%;min-height:48px">Open settings</button></main>';
document.querySelector<HTMLButtonElement>('#open-options')?.addEventListener('click', () => chrome.runtime.openOptionsPage());
