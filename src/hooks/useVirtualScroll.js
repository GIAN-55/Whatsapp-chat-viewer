/**
 * useVirtualScroll - Custom hook for virtual scrolling logic
 * Encapsulates virtual scrolling using react-window
 */
import { useMemo, useRef, useCallback } from 'react';
import { VariableSizeList } from 'react-window';

export function useVirtualScroll(items, itemSize, estimatedItemSize = 80) {
  const listRef = useRef(null);
  const itemSizeCache = useRef({});

  const getItemSize = useCallback((index) => {
    if (itemSizeCache.current[index] !== undefined) {
      return itemSizeCache.current[index];
    }
    return estimatedItemSize;
  }, [estimatedItemSize]);

  const setItemSize = useCallback((index, size) => {
    itemSizeCache.current[index] = size;
    if (listRef.current) {
      listRef.current.resetAfterIndex(index);
    }
  }, []);

  const scrollToIndex = useCallback((index) => {
    if (listRef.current) {
      listRef.current.scrollToItem(index);
    }
  }, []);

  const scrollToTop = useCallback(() => {
    if (listRef.current) {
      listRef.current.scrollToItem(0);
    }
  }, []);

  const scrollToBottom = useCallback(() => {
    if (listRef.current) {
      listRef.current.scrollToItem(items.length - 1);
    }
  }, [items.length]);

  const ListComponent = useMemo(() => {
    return ({ children, className, style }) => (
      <VariableSizeList
        ref={listRef}
        itemCount={items.length}
        itemSize={getItemSize}
        height={style?.height || 600}
        width={style?.width || '100%'}
        className={className}
      >
        {children}
      </VariableSizeList>
    );
  }, [items.length, getItemSize]);

  return {
    listRef,
    ListComponent,
    getItemSize,
    setItemSize,
    scrollToIndex,
    scrollToTop,
    scrollToBottom
  };
}

export default useVirtualScroll;
