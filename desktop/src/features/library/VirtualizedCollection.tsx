import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { CoverSize } from '@/core/models';

interface Size {
  width: number;
  height: number;
}

function useElementSize(ref: { current: HTMLElement | null }) {
  const [size, setSize] = useState<Size>({ width: 0, height: 0 });

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => setSize({ width: element.clientWidth, height: element.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return size;
}

interface VirtualizedCollectionProps<T> {
  items: T[];
  variant: 'desktop' | 'bigpicture';
  view: 'grid' | 'list';
  coverSize: CoverSize;
  label: string;
  renderItem: (item: T) => ReactNode;
}

export function VirtualizedCollection<T>({
  items,
  variant,
  view,
  coverSize,
  label,
  renderItem,
}: VirtualizedCollectionProps<T>) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const size = useElementSize(scrollRef);
  const [scrollTop, setScrollTop] = useState(0);
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    setScrollTop(0);
  }, [items]);
  const gap = variant === 'desktop' ? 24 : 20;
  const minCellWidth =
    variant === 'desktop'
      ? coverSize === 'small'
        ? 120
        : coverSize === 'large'
          ? 210
          : 155
      : coverSize === 'small'
        ? 190
        : coverSize === 'large'
          ? 290
          : 235;
  const columns =
    view === 'list' ? 1 : Math.max(1, Math.floor((size.width + gap) / (minCellWidth + gap)));
  const cellWidth = columns > 0 ? (size.width - gap * (columns - 1)) / columns : size.width;
  const rowHeight =
    view === 'list'
      ? variant === 'desktop'
        ? 112
        : 122
      : cellWidth * (variant === 'desktop' ? 1.5 : 0.5625) +
        (variant === 'desktop' ? 82 : 72);
  const rowCount = Math.ceil(items.length / columns);
  const overscan = 3;
  const firstRow = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
  const lastRow = Math.min(
    rowCount,
    Math.ceil((scrollTop + size.height) / rowHeight) + overscan,
  );
  const rows = useMemo(
    () => Array.from({ length: Math.max(0, lastRow - firstRow) }, (_, offset) => firstRow + offset),
    [firstRow, lastRow],
  );

  return (
    <div
      ref={scrollRef}
      className="thin-scrollbar min-h-0 w-full overflow-auto"
      aria-label={label}
      onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
      style={{
        height: variant === 'desktop' ? 'min(68vh, 760px)' : '100%',
        contain: 'strict',
      }}
    >
      <div
        className="relative"
        style={{ height: rowCount * rowHeight, minWidth: '100%' }}
      >
        {rows.map((row) => {
          const rowItems = items.slice(row * columns, (row + 1) * columns);
          return (
            <div
              key={row}
              className={view === 'grid' && variant === 'desktop' ? 'library-grid' : undefined}
              style={{
                position: 'absolute',
                top: row * rowHeight,
                left: 0,
                right: 0,
                height: rowHeight,
                display: 'grid',
                gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
                columnGap: gap,
                rowGap: 0,
                padding: '4px',
              }}
            >
              {rowItems.map((item) => renderItem(item))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface VirtualizedHorizontalListProps<T> {
  items: T[];
  itemSize: number;
  label: string;
  renderItem: (item: T) => ReactNode;
  className?: string;
}

export function VirtualizedHorizontalList<T>({
  items,
  itemSize,
  label,
  renderItem,
  className = '',
}: VirtualizedHorizontalListProps<T>) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const size = useElementSize(scrollRef);
  const [scrollLeft, setScrollLeft] = useState(0);
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollLeft = 0;
    setScrollLeft(0);
  }, [items]);
  const overscan = 3;
  const firstIndex = Math.max(0, Math.floor(scrollLeft / itemSize) - overscan);
  const lastIndex = Math.min(
    items.length,
    Math.ceil((scrollLeft + size.width) / itemSize) + overscan,
  );

  return (
    <div
      ref={scrollRef}
      className={`no-scrollbar overflow-x-auto overflow-y-hidden ${className}`}
      aria-label={label}
      onScroll={(event) => setScrollLeft(event.currentTarget.scrollLeft)}
    >
      <div className="relative h-full" style={{ width: items.length * itemSize }}>
        {items.slice(firstIndex, lastIndex).map((item, offset) => {
          const index = firstIndex + offset;
          return (
            <div
              key={index}
              style={{
                position: 'absolute',
                insetBlock: 0,
                left: index * itemSize,
                width: itemSize,
              }}
            >
              {renderItem(item)}
            </div>
          );
        })}
      </div>
    </div>
  );
}
