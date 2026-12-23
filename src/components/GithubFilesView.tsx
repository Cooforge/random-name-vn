import { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import {
  GITHUB_PAGES_FILES,
  type GithubFileSpec,
  downloadAllGithubFiles,
  downloadSingleGithubFile,
} from '../data/githubBundle';
import { copyToClipboard } from '../utils/clipboard';

export function GithubFilesView() {
  const [activeFileId, setActiveFileId] =
    useState<GithubFileSpec['id']>('index.html');
  const [copiedFile, setCopiedFile] = useState<string | null>(null);

  const activeFile =
    GITHUB_PAGES_FILES.find((file) => file.id === activeFileId) ??
    GITHUB_PAGES_FILES[0];

  const lineCount = activeFile.content.split('\n').length;
  const byteSize = new Blob([activeFile.content]).size;
  const formattedSize =
    byteSize >= 1024
      ? `${(byteSize / 1024).toFixed(1)} KB`
      : `${byteSize} B`;

  async function handleCopyFile(file: GithubFileSpec) {
    const ok = await copyToClipboard(file.content);
    if (!ok) return;
    setCopiedFile(file.id);
    window.setTimeout(() => {
      setCopiedFile((current) => (current === file.id ? null : current));
    }, 1500);
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pt-2">
        <div className="space-y-2">
          <h1 className="text-[clamp(1.75rem,3vw,2.25rem)] font-bold tracking-tight text-ink leading-tight">
            Mã nguồn 3 file cho GitHub Pages
          </h1>
          <p className="max-w-[66ch] text-[15px] leading-relaxed text-ink-secondary">
            Trọn bộ 3 file độc lập (HTML, CSS, JavaScript thuần) đã nhúng sẵn 131 chữ từ file TXT của bạn. Chỉ cần tải lên kho GitHub là chạy ngay không cần build.
          </p>
        </div>

        <button
          type="button"
          onClick={downloadAllGithubFiles}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-line-strong bg-surface px-4 text-sm font-semibold text-ink hover:bg-canvas transition-colors whitespace-nowrap"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>Tải trọn bộ 3 file</span>
        </button>
      </section>

      {/* Summary strip for the 3 files */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {GITHUB_PAGES_FILES.map((file) => {
          const isSelected = file.id === activeFile.id;
          const fileLines = file.content.split('\n').length;
          return (
            <button
              key={file.id}
              type="button"
              onClick={() => setActiveFileId(file.id)}
              className={`rounded-xl border p-5 text-left transition-colors ${
                isSelected
                  ? 'border-accent bg-surface'
                  : 'border-line bg-surface hover:border-line-strong'
              }`}
            >
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-mono text-sm font-semibold text-ink">
                  {file.filename}
                </span>
                <span className="text-xs text-ink-muted tabular-nums">
                  {file.language} · {fileLines} dòng
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                {file.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Code Viewer */}
      <section
        aria-label={`Nội dung file ${activeFile.filename}`}
        className="rounded-xl border border-line bg-surface overflow-hidden"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-line bg-canvas px-6 py-3">
          <div className="flex items-center gap-3 text-xs text-ink-secondary">
            <span className="font-mono font-semibold text-ink">
              {activeFile.filename}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{lineCount} dòng</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{formattedSize}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleCopyFile(activeFile)}
              className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-xs font-medium whitespace-nowrap transition-colors ${
                copiedFile === activeFile.id
                  ? 'border-green-200 bg-green-50 text-success'
                  : 'border-line-strong bg-surface text-ink hover:bg-surface-muted'
              }`}
            >
              {copiedFile === activeFile.id ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Đã sao chép</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sao chép {activeFile.filename}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => downloadSingleGithubFile(activeFile)}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line bg-surface px-3 text-xs font-medium text-ink-secondary hover:border-line-strong hover:text-ink whitespace-nowrap transition-colors"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tải xuống</span>
            </button>
          </div>
        </div>

        <pre className="thin-scroll max-h-[540px] overflow-auto bg-[#0F172A] p-5 font-mono text-xs leading-relaxed text-[#E2E8F0]">
          <code>{activeFile.content}</code>
        </pre>
      </section>

      {/* Brief Deployment Guide */}
      <section className="rounded-xl border border-line bg-surface p-6">
        <h2 className="text-base font-semibold text-ink">
          Cách đưa lên GitHub Pages trong 3 bước
        </h2>
        <ol className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-ink-secondary">
          <li className="space-y-1">
            <span className="font-mono text-xs font-semibold text-accent">01.</span>
            <p className="font-semibold text-ink">Tạo repository mới</p>
            <p className="text-xs leading-relaxed text-ink-muted">
              Vào GitHub, chọn New repository, đặt tên tùy ý (ví dụ: tao-ten-viet-nam) và để chế độ Public.
            </p>
          </li>
          <li className="space-y-1">
            <span className="font-mono text-xs font-semibold text-accent">02.</span>
            <p className="font-semibold text-ink">Tải 3 file lên nhánh chính</p>
            <p className="text-xs leading-relaxed text-ink-muted">
              Upload cùng lúc index.html, style.css và script.js vào thư mục gốc (thư mục ngoài cùng) của repo rồi nhấn Commit.
            </p>
          </li>
          <li className="space-y-1">
            <span className="font-mono text-xs font-semibold text-accent">03.</span>
            <p className="font-semibold text-ink">Bật GitHub Pages</p>
            <p className="text-xs leading-relaxed text-ink-muted">
              Vào Settings → Pages → Source chọn Deploy from a branch → chọn nhánh main (/root) rồi Save để nhận link web.
            </p>
          </li>
        </ol>
      </section>
    </div>
  );
}
