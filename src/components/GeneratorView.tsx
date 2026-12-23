import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Pause,
  Play,
  Search,
  Trash2,
} from 'lucide-react';
import {
  type GenderOption,
  type GeneratedNameItem,
  type WordCountOption,
  estimateMaxUniqueCombinations,
  getFormatExample,
  getGenderLabel,
} from '../utils/nameGenerator';
import { copyToClipboard } from '../utils/clipboard';
import { triggerFileDownload } from '../data/githubBundle';

interface GeneratorViewProps {
  words: string[];
  surname: string;
  wordCount: WordCountOption;
  gender: GenderOption;
  speed: number;
  isRunning: boolean;
  generated: GeneratedNameItem[];
  notice: string | null;
  onSurnameChange: (value: string) => void;
  onWordCountChange: (value: WordCountOption) => void;
  onGenderChange: (value: GenderOption) => void;
  onSpeedChange: (value: number) => void;
  onToggleRun: () => void;
  onGenerateOne: () => void;
  onGenerateBatch: (count: number) => void;
  onClearList: () => void;
}

const SURNAME_SUGGESTIONS = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng'];

export function GeneratorView({
  words,
  surname,
  wordCount,
  gender,
  speed,
  isRunning,
  generated,
  notice,
  onSurnameChange,
  onWordCountChange,
  onGenderChange,
  onSpeedChange,
  onToggleRun,
  onGenerateOne,
  onGenerateBatch,
  onClearList,
}: GeneratorViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const maxTotal = useMemo(
    () => estimateMaxUniqueCombinations(words, { wordCount, gender, surname }),
    [words, wordCount, gender, surname]
  );

  const remaining = Math.max(0, maxTotal - generated.length);
  const previewExample = useMemo(
    () => getFormatExample(wordCount, gender, surname),
    [wordCount, gender, surname]
  );

  const filteredGenerated = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase('vi');
    if (!query) return generated;
    return generated.filter((item) =>
      item.fullName.toLocaleLowerCase('vi').includes(query)
    );
  }, [generated, searchQuery]);

  const latestItem = generated[0] ?? null;

  async function handleCopySingle(item: GeneratedNameItem) {
    const ok = await copyToClipboard(item.fullName);
    if (!ok) return;
    setCopiedId(item.id);
    window.setTimeout(() => {
      setCopiedId((current) => (current === item.id ? null : current));
    }, 1400);
  }

  async function handleCopyAll() {
    if (generated.length === 0) return;
    const text = generated.map((item) => item.fullName).join('\n');
    const ok = await copyToClipboard(text);
    if (!ok) return;
    setCopiedAll(true);
    window.setTimeout(() => {
      setCopiedAll(false);
    }, 1600);
  }

  function handleExportTxt() {
    if (generated.length === 0) return;
    const content = generated.map((item) => item.fullName).join('\n');
    triggerFileDownload('danh-sach-ten-viet-nam.txt', content, 'text/plain;charset=utf-8');
  }

  return (
    <div className="space-y-6">
      <section className="space-y-2 pt-2">
        <h1 className="text-[clamp(1.75rem,3vw,2.25rem)] font-bold tracking-tight text-ink leading-tight [text-wrap:balance]">
          Create tên ngẫu nhiên Việt Nam
        </h1>
        <p className="max-w-[68ch] text-[15px] leading-relaxed text-ink-secondary">
          Tạo danh sách tên không trùng lặp dựa trên file TXT theo hàng dọc. Hỗ trợ chọn 2 hoặc 3 chữ, giới tính, họ tùy chọn và tốc độ sinh tên mỗi giây.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-[360px_minmax(0,1fr)] gap-6 items-start">
        {/* Controls Panel */}
        <aside
          aria-label="Thiết lập tạo tên"
          className="rounded-xl border border-line bg-surface p-6 space-y-5"
        >
          {/* Optional Surname */}
          <div className="space-y-2">
            <label
              htmlFor="surname-input"
              className="block text-sm font-semibold text-ink"
            >
              Họ{' '}
              <span className="font-normal text-ink-muted">(Không bắt buộc)</span>
            </label>
            <input
              id="surname-input"
              type="text"
              value={surname}
              onChange={(e) => onSurnameChange(e.target.value)}
              placeholder="Ví dụ: Nguyễn, Trần, Lê..."
              autoComplete="off"
              className="h-11 w-full rounded-lg border border-line-strong bg-surface px-3.5 text-sm text-ink placeholder:text-ink-muted/80 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15 transition-colors"
            />
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Chọn nhanh họ phổ biến">
              {SURNAME_SUGGESTIONS.map((item) => {
                const isSelected = surname.trim() === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => onSurnameChange(item)}
                    className={`h-8 rounded-md border px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                      isSelected
                        ? 'border-accent bg-accent-soft text-accent'
                        : 'border-line bg-canvas text-ink-secondary hover:border-line-strong hover:text-ink'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
              {surname.trim().length > 0 && (
                <button
                  type="button"
                  onClick={() => onSurnameChange('')}
                  className="h-8 rounded-md border border-line bg-surface px-2.5 text-xs font-medium text-ink-muted hover:border-line-strong hover:text-ink transition-colors whitespace-nowrap"
                >
                  Bỏ họ
                </button>
              )}
            </div>
          </div>

          {/* Word Count (2 or 3 words) */}
          <div className="space-y-2">
            <span className="block text-sm font-semibold text-ink">Số chữ</span>
            <div
              role="group"
              aria-label="Chọn số chữ"
              className="grid grid-cols-2 gap-1 rounded-lg bg-surface-muted p-1"
            >
              {([2, 3] as WordCountOption[]).map((count) => {
                const active = wordCount === count;
                return (
                  <button
                    key={count}
                    type="button"
                    onClick={() => onWordCountChange(count)}
                    aria-pressed={active}
                    className={`h-9 rounded-md text-sm whitespace-nowrap transition-all duration-150 ${
                      active
                        ? 'bg-surface font-semibold text-ink shadow-xs'
                        : 'font-medium text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {count} chữ
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-ink-muted">
              Mẫu hiển thị:{' '}
              <span className="font-medium text-ink-secondary">{previewExample}</span>
            </p>
          </div>

          {/* Gender */}
          <div className="space-y-2">
            <span className="block text-sm font-semibold text-ink">Giới tính</span>
            <div
              role="group"
              aria-label="Chọn giới tính"
              className="grid grid-cols-3 gap-1 rounded-lg bg-surface-muted p-1"
            >
              {(['all', 'male', 'female'] as GenderOption[]).map((option) => {
                const active = gender === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => onGenderChange(option)}
                    aria-pressed={active}
                    className={`h-9 rounded-md text-sm whitespace-nowrap transition-all duration-150 ${
                      active
                        ? 'bg-surface font-semibold text-ink shadow-xs'
                        : 'font-medium text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {getGenderLabel(option)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Generation Speed */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="speed-slider"
                className="text-sm font-semibold text-ink"
              >
                Tốc độ tạo tên
              </label>
              <span className="font-mono text-xs font-medium text-accent tabular-nums">
                {speed} tên/s
              </span>
            </div>
            <input
              id="speed-slider"
              type="range"
              min={1}
              max={30}
              step={1}
              value={speed}
              onChange={(e) => onSpeedChange(Number(e.target.value))}
              className="w-full cursor-pointer accent-accent"
            />
            <div className="flex justify-between text-xs text-ink-muted tabular-nums">
              <span>1 tên/s</span>
              <span>15 tên/s</span>
              <span>30 tên/s</span>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={onToggleRun}
              className={`inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold text-white transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 ${
                isRunning
                  ? 'bg-ink hover:bg-ink/90'
                  : 'bg-accent hover:bg-accent-hover'
              }`}
            >
              {isRunning ? (
                <>
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  <span>Tạm dừng</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>Bắt đầu tạo</span>
                </>
              )}
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onGenerateOne}
                className="h-10 rounded-lg border border-line-strong bg-surface px-3 text-sm font-medium text-ink transition-colors hover:bg-canvas whitespace-nowrap"
              >
                Tạo 1 tên
              </button>
              <button
                type="button"
                onClick={() => onGenerateBatch(10)}
                className="h-10 rounded-lg border border-line-strong bg-surface px-3 text-sm font-medium text-ink transition-colors hover:bg-canvas whitespace-nowrap"
              >
                Tạo nhanh 10
              </button>
            </div>
          </div>
        </aside>

        {/* Results Panel */}
        <section
          aria-label="Danh sách tên đã tạo"
          className="rounded-xl border border-line bg-surface overflow-hidden flex flex-col"
        >
          {/* Spotlight Latest Name */}
          <div className="border-b border-line px-6 py-7">
            <p className="mb-1.5 text-xs font-medium text-ink-muted">
              {isRunning
                ? `Đang tạo tự động · ${speed} tên/s`
                : latestItem
                  ? 'Tên mới nhất vừa tạo'
                  : 'Sẵn sàng tạo tên không trùng lặp'}
            </p>
            <div
              aria-live="polite"
              data-testid="latest-generated-name"
              className="font-serif text-[clamp(1.75rem,3vw,2.4rem)] font-semibold leading-tight text-ink min-h-[1.3em]"
            >
              {latestItem ? latestItem.fullName : 'Nhấn "Bắt đầu tạo"'}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-secondary">
              <span>
                Đã tạo:{' '}
                <strong
                  data-testid="generated-count"
                  className="font-mono font-medium text-ink tabular-nums"
                >
                  {generated.length.toLocaleString('vi-VN')}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Còn lại tối đa:{' '}
                <strong className="font-mono font-medium text-ink tabular-nums">
                  {remaining.toLocaleString('vi-VN')}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Tốc độ:{' '}
                <strong className="font-mono font-medium text-ink tabular-nums">
                  {speed} tên/s
                </strong>
              </span>
            </div>
          </div>

          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-line bg-canvas px-6 py-3.5">
            <div className="relative w-full sm:max-w-[260px]">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm trong danh sách..."
                aria-label="Tìm trong danh sách tên đã tạo"
                className="h-9 w-full rounded-lg border border-line bg-surface pl-9 pr-3 text-xs text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyAll}
                disabled={generated.length === 0}
                className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold whitespace-nowrap transition-colors disabled:opacity-45 disabled:cursor-not-allowed ${
                  copiedAll
                    ? 'border-green-200 bg-green-50 text-success'
                    : 'border-line-strong bg-surface text-ink hover:bg-surface-muted'
                }`}
              >
                {copiedAll ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Đã chép {generated.length} tên</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Sao chép tất cả</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleExportTxt}
                disabled={generated.length === 0}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-xs font-medium text-ink-secondary hover:border-line-strong hover:text-ink whitespace-nowrap transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Xuất .txt</span>
              </button>

              <button
                type="button"
                onClick={onClearList}
                disabled={generated.length === 0}
                aria-label="Xóa toàn bộ danh sách tên đã tạo"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-ink-secondary hover:bg-surface-muted hover:text-ink whitespace-nowrap transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Xóa</span>
              </button>
            </div>
          </div>

          {notice && (
            <div
              role="status"
              className="mx-6 mt-4 rounded-lg border border-rose-200 bg-accent-soft px-4 py-2.5 text-sm text-accent-hover"
            >
              {notice}
            </div>
          )}

          {/* List or Empty State */}
          {generated.length === 0 ? (
            <div className="px-6 py-20 text-center">
              <p className="text-sm font-semibold text-ink">
                Chưa có tên nào trong danh sách
              </p>
              <p className="mx-auto mt-1.5 max-w-[46ch] text-sm text-ink-muted">
                Nhấn "Bắt đầu tạo" để sinh tên theo tốc độ đã chọn, hoặc dùng "Tạo nhanh 10" để lấy ngay một nhóm tên không trùng lặp.
              </p>
            </div>
          ) : filteredGenerated.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <p className="text-sm font-medium text-ink">
                Không tìm thấy tên khớp với "{searchQuery}"
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="mt-2 text-xs font-semibold text-accent underline underline-offset-2"
              >
                Xóa bộ lọc tìm kiếm
              </button>
            </div>
          ) : (
            <ol
              data-testid="generated-name-list"
              aria-label="Danh sách các tên ngẫu nhiên đã tạo"
              className="thin-scroll divide-y divide-line max-h-[540px] overflow-y-auto"
            >
              {filteredGenerated.map((item) => {
                const isCopied = copiedId === item.id;
                const genderText =
                  item.gender === 'male'
                    ? 'Nam'
                    : item.gender === 'female'
                      ? 'Nữ'
                      : 'Trung tính';

                return (
                  <li
                    key={item.id}
                    className="animate-name-reveal flex items-center justify-between gap-4 px-6 py-3 hover:bg-canvas/70 transition-colors"
                  >
                    <div className="flex min-w-0 items-baseline gap-3.5">
                      <span className="w-9 shrink-0 font-mono text-xs text-ink-muted tabular-nums">
                        {String(item.id).padStart(2, '0')}
                      </span>
                      <span className="truncate text-[15px] font-semibold text-ink">
                        {item.fullName}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-4">
                      <span className="hidden sm:inline text-xs text-ink-muted whitespace-nowrap">
                        {genderText} · {item.wordCount} chữ
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopySingle(item)}
                        aria-label={`Sao chép tên ${item.fullName}`}
                        className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                          isCopied
                            ? 'border-green-200 bg-green-50 text-success'
                            : 'border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink'
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Đã chép</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Sao chép</span>
                          </>
                        )}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
