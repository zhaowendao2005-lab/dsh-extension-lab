import React, { useEffect, useRef, useStore } from '../../runtime';
import type { Workbench } from '../../types';
import { Icon } from '../../components/common';

/**
 * 成果隔离预览对话框。列表行的「可查看」现在走 WebView 路线打开，
 * Files 页的 WebView 在无法打开独立窗口时使用这里的隔离 iframe。
 */
export function CustomOutputPreview({ store }: { store: Workbench }) {
  const preview = useStore(store.custom, state => state.preview);
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (preview.open && !element.open) element.showModal();
    if (!preview.open && element.open) element.close();
  }, [preview.open]);

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    element.srcdoc = preview.open && preview.html ? preview.html : '';
  }, [preview.open, preview.html]);

  useEffect(() => () => {
    const element = frame.current;
    if (element) element.srcdoc = '';
  }, []);

  const close = () => store.actions.dismissPreview();
  const label = preview.label ?? '成果预览';
  return <dialog className="mit-custom-preview" ref={dialog} onClose={close} onCancel={close} aria-label={label}>
    <header>
      <div><strong>{label}</strong><code>{preview.path || 'output.html'}</code></div>
      <button type="button" className="mit-icon-button" aria-label="关闭预览" onClick={close}><Icon name="close" /></button>
    </header>
    <p className="mit-custom-preview-notice">隔离执行 · 禁止访问 Host、网络与父页面</p>
    {preview.loading && <p className="mit-custom-preview-status" role="status">正在读取并验证文件…</p>}
    {preview.error && <p className="mit-custom-preview-status" role="alert">{preview.error}</p>}
    <iframe ref={frame} title={label} sandbox="allow-scripts" referrerPolicy="no-referrer" hidden={!preview.html} />
  </dialog>;
}
