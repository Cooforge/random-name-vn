import { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, Search, Upload } from 'lucide-react';
import { DEFAULT_TXT_FILENAME } from '../data/defaultWords';
import {
  type WordCategory,
  classifyWord,
  getCategoryLabel,
  parseVerticalTxt,
  sortVietnameseWords,
} from '../utils/nameGenerator';

interface WordBankViewProps {
  words: string[];
  sourceName: string;
  onReplaceWords: (filename: string, nextWords: string[]) => void;
  onResetWords: () => void;
}

type FilterCategory = 'all' | WordCategory;

const FILTER_OPTIONS: Array<{ id: FilterCategory; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'male', label: 'Nam' },
  { id: 'female', label: 'Nữ' },
  { id: 'unisex', label: 'Trung tính' },
  { id: 'surname', label: 'Họ' },
];

export function WordBankView({
  words,
  sourceName,
  onReplaceWords,
  onResetWords,
}: WordBankViewProps) {
  const [filter, setFilter] = useState<FilterCategory>('all');
  const [search, setSearch] = useState('');
  const [draftText, setDraftText] = useState(() => words.join('\n'));
  const [feedback, setFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setDraftText(words.join('\n'));
  }, [words]);

  const counts = useMemo(() => {
    const map: Record<FilterCategory, number> = {
      all: words.length,
      male: 0,
      female: 0,
      unisex: 0,
      surname: 0,
    };
    for (const word of words) {
      map[classifyWord(word)] += 1;
    }
    return map;
  }, [words]);

  const filteredWords = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('vi');
    return sortVietnameseWords(words).filter((word) => {
      if (filter !== 'all' && classifyWord(word) !== filter) return false;
      if (q && !word.toLocaleLowerCase('vi').includes(q)) return false;
      return true;
    });
  }, [words, filter, search]);

  function handleApplyDraft() {
    const rawLines = draftText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const parsed = parseVerticalTxt(draftText);

    if (parsed.length < 2) {
      setFeedback('Cần ít nhất 2 dòng từ hợp lệ (mỗi dòng 1 chữ).');
      return;
    }

    const removed = rawLines.length - parsed.length;
    onReplaceWords('danh-sach-tuy-chinh.txt', parsed);
    setFeedback(
      removed > 0
        ? `Đã áp dụng ${parsed.length} chữ (tự động lọc bỏ ${removed} dòng trùng lặp).`
        : `Đã áp dụng ${parsed.length} chữ theo hàng dọc.`
    );
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result ?? '');
      const parsed = parseVerticalTxt(content);
      if (parsed.length < 2) {
        setFeedback('File TXT cần có ít nhất 2 dòng từ hợp lệ.');
        return;
      }
      onReplaceWords(file.name, parsed);
      setFeedback(`Đã tải ${parsed.length} chữ từ file ${file.name}.`);
    };
    reader.readAsText(file, 'utf-8');
    event.target.value = '';
  }

  return (
    <div className="space-y-6">
      <section className="space-y-2 pt-2">
        <h1 className="text-[clamp(1.75rem,3vw,2.25rem)] font-bold tracking-tight text-ink leading-tight">
          Kho từ TXT theo hàng dọc
        </h1>
        <p className="max-w-[68ch] text-[15px] leading-relaxed text-ink-secondary">
          Đang đọc từ <span className="font-medium text-ink">{sourceName}</span>. Bạn có thể lọc xem từng nhóm từ, chỉnh sửa trực tiếp hoặc tải file TXT mới (mỗi dòng 1 chữ).
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-6 items-start">
        {/* Word Explorer */}
        <section
          aria-label="Danh sách từ đã phân loại"
          className="rounded-xl border border-line bg-surface overflow-hidden"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-line px-6 py-4">
            <div
              role="group"
              aria-label="Lọc theo phân loại từ"
              className="flex flex-wrap items-center gap-1 rounded-lg bg-surface-muted p-1"
            >
              {FILTER_OPTIONS.map((opt) => {
                const active = filter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFilter(opt.id)}
                    aria-pressed={active}
                    className={`h-8 rounded-md px-3 text-xs whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-surface font-semibold text-ink shadow-xs'
                        : 'font-medium text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {opt.label}{' '}
                    <span className="font-mono text-ink-muted tabular-nums">
                      {counts[opt.id]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-[220px]">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm từ..."
                aria-label="Tìm từ trong kho TXT"
                className="h-9 w-full rounded-lg border border-line bg-canvas pl-9 pr-3 text-xs text-ink placeholder:text-ink-muted focus:border-accent focus:bg-surface focus:outline-none"
              />
            </div>
          </div>

          {filteredWords.length === 0 ? (
            <div className="px-6 py-16 text-center text-sm text-ink-muted">
              Không tìm thấy từ nào phù hợp.
            </div>
          ) : (
            <div className="thin-scroll max-h-[540px] overflow-y-auto px-6 py-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-4 gap-y-1">
                {filteredWords.map((word) => {
                  const category = classifyWord(word);
                  return (
                    <div
                      key={word}
                      className="flex items-baseline justify-between gap-2 border-b border-line/70 py-2"
                    >
                      <span className="text-sm font-semibold text-ink truncate">
                        {word}
                      </span>
                      <span className="text-[11px] text-ink-muted whitespace-nowrap shrink-0">
                        {getCategoryLabel(category)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Vertical Editor */}
        <aside
          aria-label="Chỉnh sửa hoặc tải file TXT mới"
          className="rounded-xl border border-line bg-surface p-6 space-y-4"
        >
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-ink">
              Dán hoặc tải file .txt
            </h2>
            <p className="text-xs text-ink-muted">
              Mỗi dòng là một chữ. Khi áp dụng, các dòng trống và chữ trùng lặp sẽ tự động được loại bỏ.
            </p>
          </div>

          <div>
            <label htmlFor="txt-editor" className="sr-only">
              Nội dung danh sách chữ theo hàng dọc
            </label>
            <textarea
              id="txt-editor"
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              rows={13}
              spellCheck={false}
              className="thin-scroll w-full rounded-lg border border-line-strong bg-canvas px-3 py-2.5 font-mono text-xs leading-relaxed text-ink focus:border-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/15"
            />
          </div>

          {feedback && (
            <p role="status" className="text-xs font-medium text-accent-hover">
              {feedback}
            </p>
          )}

          <div className="space-y-2">
            <button
              type="button"
              onClick={handleApplyDraft}
              className="h-10 w-full rounded-lg bg-accent text-sm font-semibold text-white hover:bg-accent-hover transition-colors"
            >
              Áp dụng danh sách từ
            </button>

            <div className="grid grid-cols-2 gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,text/plain"
                onChange={handleFileChange}
                className="sr-only"
                tabIndex={-1}
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3 text-xs font-medium text-ink hover:bg-canvas transition-colors whitespace-nowrap"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tải file .txt</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onResetWords();
                  setFeedback(`Đã khôi phục ${DEFAULT_TXT_FILENAME}.`);
                }}
                disabled={sourceName === DEFAULT_TXT_FILENAME}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-xs font-medium text-ink-secondary hover:border-line-strong hover:text-ink transition-colors disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mặc định</span>
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
