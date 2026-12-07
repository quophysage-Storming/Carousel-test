import React, { useState } from 'react';
import { FeedView } from './components/FeedView';
import { CarouselView } from './components/CarouselView';
import { RectangleStackIcon, Rotate3DIcon } from './components/SymbolIcon';

type Tab = 'scrollTransition' | 'visualEffect';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('scrollTransition');

  return (
    <div className="flex h-dvh w-full items-center justify-center bg-[#F2F2F7] sm:p-4 dark:bg-zinc-950">
      <main className="relative flex h-full w-full flex-col overflow-hidden bg-white sm:h-[min(860px,94dvh)] sm:max-w-[430px] sm:rounded-[40px] sm:border sm:border-black/10 sm:shadow-[0_24px_60px_rgba(0,0,0,0.14)] dark:bg-black dark:sm:border-white/10">
        {/* Active Tab Content */}
        <div className="min-h-0 flex-1 overflow-hidden">
          {activeTab === 'scrollTransition' ? <FeedView /> : <CarouselView />}
        </div>

        {/* SwiftUI TabView Bottom Tab Bar */}
        <nav
          aria-label="Effect Tabs"
          className="grid shrink-0 grid-cols-2 border-t border-black/10 bg-white/85 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/85"
        >
          <button
            type="button"
            onClick={() => setActiveTab('scrollTransition')}
            aria-current={activeTab === 'scrollTransition' ? 'page' : undefined}
            className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 py-1 transition-colors ${
              activeTab === 'scrollTransition'
                ? 'text-[#007AFF]'
                : 'text-[#8E8E93] hover:text-zinc-700 dark:hover:text-zinc-200'
            }`}
          >
            <RectangleStackIcon
              active={activeTab === 'scrollTransition'}
              className="h-6 w-6"
            />
            <span className="text-[11px] font-medium tracking-tight">
              scrollTransition
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('visualEffect')}
            aria-current={activeTab === 'visualEffect' ? 'page' : undefined}
            className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 py-1 transition-colors ${
              activeTab === 'visualEffect'
                ? 'text-[#007AFF]'
                : 'text-[#8E8E93] hover:text-zinc-700 dark:hover:text-zinc-200'
            }`}
          >
            <Rotate3DIcon
              active={activeTab === 'visualEffect'}
              className="h-6 w-6"
            />
            <span className="text-[11px] font-medium tracking-tight">
              visualEffect
            </span>
          </button>
        </nav>
      </main>
    </div>
  );
};

export default App;
