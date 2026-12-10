// Sandboxed preview: waits for the page Killer sends, then shows it in an inner sandboxed frame.
// Two locks: this page is a manifest "sandbox" page (no extension access), and the inner frame has a
// unique origin too, so the previewed page can't reach Killer, the extension or your data.
document.documentElement.style.cssText = 'height:100%';
document.body.style.cssText = 'margin:0;height:100%;background:#fff';
let frame = null;
window.addEventListener('message', (e) => {
  if (!e.data) return;
  // errors from the previewed page: pass them up so Killer can show them under the preview
  if (frame && e.source === frame.contentWindow) {
    if (e.data.type === 'killer-preview-error') parent.postMessage({ type: 'killer-preview-error', msg: String(e.data.msg || '').slice(0, 300) }, '*');
    return;
  }
  if (e.source !== parent || e.data.type !== 'killer-preview') return;
  if (frame) frame.remove();
  frame = document.createElement('iframe');
  frame.setAttribute('sandbox', 'allow-scripts allow-forms allow-modals');
  frame.style.cssText = 'border:0;width:100%;height:100%;display:block';
  frame.srcdoc = String(e.data.html);
  document.body.appendChild(frame);
});
parent.postMessage({ type: 'killer-preview-ready' }, '*');
