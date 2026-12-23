import { Download } from 'lucide-react';
import { BrandIcon } from './BrandIcon';

export type AppTab = 'generator' | 'words' | 'github';

interface TopBarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onDownloadAll: () => void;
}

const NAV_ITEMS: Array<{ id: AppTab; label: string }> = [
  { id: 'generator', label: 'Tạo tên' },
  { id: 'words', label: 'Kho từ TXT' },
  { id: 'github', label: 'Mã nguồn GitHub' },
];

export function TopBar({ activeTab, onSelectTab, onDownloadAll }: TopBarProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface">
      <div className="mx-auto flex h-14 sm:h-16 max-w-[1200px] items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectTab('generator');
          }}
          className="inline-flex min-w-0 shrink items-center gap-2.5 text-[15px] sm:text-base font-bold tracking-tight text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 rounded-sm"
        >
          <BrandIcon className="h-8 w-8 shrink-0" />
          <span className="truncate whitespace-nowrap">
            Create tên ngẫu nhiên Việt Nam
          </span>
        </a>

        <nav
          aria-label="Điều hướng chính"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative whitespace-nowrap shrink-0 py-1.5 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 rounded-sm ${
                  isActive
                    ? 'font-semibold text-ink'
                    : 'font-medium text-ink-secondary hover:text-ink'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-accent"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={onDownloadAll}
            className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-accent px-4 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Tải 3 file GitHub</span>
          </button>
        </div>
      </div>

      {/* Mobile navigation strip keeping compact height */}
      <nav
        aria-label="Điều hướng di động"
        className="flex md:hidden items-center gap-1 overflow-x-auto border-t border-line px-4 py-1.5 bg-canvas"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-md px-3 text-sm transition-colors ${
                isActive
                  ? 'bg-surface font-semibold text-ink shadow-xs'
                  : 'font-medium text-ink-secondary hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
