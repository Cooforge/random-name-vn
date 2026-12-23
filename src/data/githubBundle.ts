import indexHtml from '../../github-pages/index.html?raw';
import styleCss from '../../github-pages/style.css?raw';
import scriptJs from '../../github-pages/script.js?raw';

export interface GithubFileSpec {
  id: 'index.html' | 'style.css' | 'script.js';
  filename: 'index.html' | 'style.css' | 'script.js';
  language: string;
  description: string;
  content: string;
}

export const GITHUB_PAGES_FILES: GithubFileSpec[] = [
  {
    id: 'index.html',
    filename: 'index.html',
    language: 'HTML',
    description: 'Cấu trúc giao diện chính, bộ lọc 2–3 chữ, giới tính, họ tùy chọn và danh sách kết quả.',
    content: indexHtml,
  },
  {
    id: 'style.css',
    filename: 'style.css',
    language: 'CSS',
    description: 'Giao diện tinh gọn, chữ tiếng Việt rõ nét, hỗ trợ tốt máy tính và điện thoại.',
    content: styleCss,
  },
  {
    id: 'script.js',
    filename: 'script.js',
    language: 'JavaScript',
    description: 'Tích hợp sẵn 131 chữ từ file TXT, lọc trùng lặp, điều chỉnh tốc độ tên/s và sao chép.',
    content: scriptJs,
  },
];

export function triggerFileDownload(filename: string, content: string, mimeType = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadSingleGithubFile(file: GithubFileSpec): void {
  const mimeMap: Record<GithubFileSpec['filename'], string> = {
    'index.html': 'text/html;charset=utf-8',
    'style.css': 'text/css;charset=utf-8',
    'script.js': 'application/javascript;charset=utf-8',
  };
  triggerFileDownload(file.filename, file.content, mimeMap[file.filename]);
}

export function downloadAllGithubFiles(): void {
  GITHUB_PAGES_FILES.forEach((file, idx) => {
    setTimeout(() => {
      downloadSingleGithubFile(file);
    }, idx * 180);
  });
}
