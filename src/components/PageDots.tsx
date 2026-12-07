import React from 'react';

interface PageDotsProps {
  ids: string[];
  currentId: string;
  onSelect: (id: string) => void;
}

export const PageDots: React.FC<PageDotsProps> = ({ ids, currentId, onSelect }) => {
  const activeId = currentId || ids[0];

  return (
    <div
      className="flex items-center justify-center gap-3 pb-4"
      role="tablist"
      aria-label="Carousel pages"
    >
      {ids.map((id, index) => {
        const isActive = id === activeId;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-label={`Card ${index + 1} of ${ids.length}`}
            onClick={() => onSelect(id)}
            className="cursor-pointer py-[17px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]"
          >
            <span
              className={`block h-[10px] rounded-full transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                isActive
                  ? 'w-[30px] bg-zinc-950 dark:bg-white'
                  : 'w-[10px] bg-zinc-500/35 dark:bg-zinc-400/35'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
};
