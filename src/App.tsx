import { useCallback, useEffect, useRef, useState } from 'react';
import { TopBar, type AppTab } from './components/TopBar';
import { GeneratorView } from './components/GeneratorView';
import { WordBankView } from './components/WordBankView';
import { GithubFilesView } from './components/GithubFilesView';
import {
  DEFAULT_TXT_FILENAME,
  DEFAULT_WORDS,
} from './data/defaultWords';
import { downloadAllGithubFiles } from './data/githubBundle';
import {
  type GenderOption,
  type GeneratedNameItem,
  type WordCountOption,
  clampSpeed,
  generateUniqueName,
  normalizeNameKey,
} from './utils/nameGenerator';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('generator');
  const [words, setWords] = useState<string[]>(DEFAULT_WORDS);
  const [sourceName, setSourceName] = useState<string>(DEFAULT_TXT_FILENAME);

  const [surname, setSurname] = useState<string>('');
  const [wordCount, setWordCount] = useState<WordCountOption>(3);
  const [gender, setGender] = useState<GenderOption>('all');
  const [speed, setSpeed] = useState<number>(5);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  const [generated, setGenerated] = useState<GeneratedNameItem[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const usedKeysRef = useRef<Set<string>>(new Set());
  const nextIdRef = useRef<number>(1);
  const latestConfigRef = useRef({ words, wordCount, gender, surname });

  useEffect(() => {
    latestConfigRef.current = { words, wordCount, gender, surname };
  }, [words, wordCount, gender, surname]);

  const stopRunning = useCallback(() => {
    setIsRunning(false);
  }, []);

  const generateOne = useCallback((): boolean => {
    const cfg = latestConfigRef.current;
    const next = generateUniqueName(
      cfg.words,
      {
        wordCount: cfg.wordCount,
        gender: cfg.gender,
        surname: cfg.surname,
      },
      usedKeysRef.current
    );

    if (!next) {
      setIsRunning(false);
      setNotice(
        'Đã hết tổ hợp tên không trùng lặp cho thiết lập hiện tại. Hãy xóa danh sách hoặc thay đổi tùy chọn để tạo tiếp.'
      );
      return false;
    }

    const key = normalizeNameKey(next.fullName);
    usedKeysRef.current.add(key);

    const record: GeneratedNameItem = {
      id: nextIdRef.current++,
      fullName: next.fullName,
      gender: next.gender,
      wordCount: cfg.wordCount,
      createdAt: Date.now(),
    };

    setNotice(null);
    setGenerated((prev) => [record, ...prev]);
    return true;
  }, []);

  const generateBatch = useCallback(
    (count: number) => {
      const cfg = latestConfigRef.current;
      const workingKeys = new Set<string>(usedKeysRef.current);
      const batch: GeneratedNameItem[] = [];
      let exhausted = false;

      for (let i = 0; i < count; i += 1) {
        const next = generateUniqueName(
          cfg.words,
          {
            wordCount: cfg.wordCount,
            gender: cfg.gender,
            surname: cfg.surname,
          },
          workingKeys
        );
        if (!next) {
          exhausted = true;
          break;
        }
        workingKeys.add(normalizeNameKey(next.fullName));
        batch.push({
          id: nextIdRef.current++,
          fullName: next.fullName,
          gender: next.gender,
          wordCount: cfg.wordCount,
          createdAt: Date.now(),
        });
      }

      usedKeysRef.current = workingKeys;

      if (batch.length > 0) {
        // Put newest item at top of list
        setGenerated((prev) => [...batch.reverse(), ...prev]);
      }

      if (exhausted) {
        setIsRunning(false);
        setNotice(
          batch.length > 0
            ? `Đã tạo thêm ${batch.length} tên cuối cùng trước khi hết tổ hợp không trùng lặp.`
            : 'Đã hết tổ hợp tên không trùng lặp cho thiết lập hiện tại.'
        );
      } else {
        setNotice(null);
      }
    },
    []
  );

  // Live streaming timer driven strictly by selected speed (names per second)
  useEffect(() => {
    if (!isRunning) return;
    const intervalMs = Math.max(33, Math.round(1000 / clampSpeed(speed)));
    const timer = window.setInterval(() => {
      generateOne();
    }, intervalMs);

    return () => {
      window.clearInterval(timer);
    };
  }, [isRunning, speed, generateOne]);

  function handleToggleRun() {
    if (isRunning) {
      setIsRunning(false);
      return;
    }
    const created = generateOne();
    if (created) {
      setIsRunning(true);
    }
  }

  function handleClearList() {
    setIsRunning(false);
    usedKeysRef.current = new Set();
    nextIdRef.current = 1;
    setGenerated([]);
    setNotice(null);
  }

  function handleReplaceWords(filename: string, nextWords: string[]) {
    stopRunning();
    setWords(nextWords);
    setSourceName(filename);
    setNotice(`Đã cập nhật kho từ ${filename} (${nextWords.length} chữ).`);
  }

  function handleResetWords() {
    stopRunning();
    setWords(DEFAULT_WORDS);
    setSourceName(DEFAULT_TXT_FILENAME);
    setNotice(null);
  }

  return (
    <div id="top" className="min-h-screen flex flex-col bg-canvas text-ink">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onDownloadAll={downloadAllGithubFiles}
      />

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 sm:px-6 py-8">
        {activeTab === 'generator' && (
          <GeneratorView
            words={words}
            surname={surname}
            wordCount={wordCount}
            gender={gender}
            speed={speed}
            isRunning={isRunning}
            generated={generated}
            notice={notice}
            onSurnameChange={setSurname}
            onWordCountChange={setWordCount}
            onGenderChange={setGender}
            onSpeedChange={(val) => setSpeed(clampSpeed(val))}
            onToggleRun={handleToggleRun}
            onGenerateOne={generateOne}
            onGenerateBatch={generateBatch}
            onClearList={handleClearList}
          />
        )}

        {activeTab === 'words' && (
          <WordBankView
            words={words}
            sourceName={sourceName}
            onReplaceWords={handleReplaceWords}
            onResetWords={handleResetWords}
          />
        )}

        {activeTab === 'github' && <GithubFilesView />}
      </main>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 max-w-[1200px] px-4 sm:px-6 py-5 text-xs text-ink-muted">
          <span>
            Create tên ngẫu nhiên Việt Nam · {words.length} chữ tiếng Việt.
          </span>
          <span>
            3 file độc lập nằm sẵn trong thư mục <span className="font-mono">github-pages/</span>
          </span>
        </div>
      </footer>
    </div>
  );
}
