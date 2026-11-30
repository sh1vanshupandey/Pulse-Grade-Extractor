(async () => {
  const printButton = document.getElementById('print');
  const loading = document.getElementById('loading');
  try {
    const key = location.hash.slice(1);
    if (!/^report-[a-f0-9-]{36}$/.test(key)) throw new Error('Open a new report from the extension popup.');
    const data = (await chrome.storage.session.get(key))[key];
    if (!data) throw new Error('This report has expired. Extract grades again.');
    await chrome.storage.session.remove(key);
    const response = await fetch(chrome.runtime.getURL('template.html'));
    if (!response.ok) throw new Error('Cannot load report template.');
    const doc = new DOMParser().parseFromString(buildReport(data, await response.text()), 'text/html');
    const style = doc.querySelector('style');
    if (style) document.head.append(document.importNode(style, true));
    document.body.append(document.importNode(doc.querySelector('main'), true));
    loading.remove();
    printButton.disabled = false;
    printButton.addEventListener('click', () => window.print());
  } catch (error) { loading.textContent = error.message || String(error); }
})();
