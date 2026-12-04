import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@freenary/ui/components/empty";
import { FluidHoverHighlight } from "@freenary/ui/components/fluid-hover-highlight";
import { useFluidHover } from "@freenary/ui/hooks/use-fluid-hover";
import { RiReceiptLine } from "@remixicon/react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useCallback, useEffect, useMemo, useRef } from "react";
import type { Transaction } from "@/entities/budget";
import { m } from "@/paraglide/messages.js";
import { getLocale } from "@/paraglide/runtime.js";
import { LoadError } from "@/shared/ui/load-error";
import { StaleRegion } from "@/shared/ui/stale-region";
import {
  buildVirtualItems,
  HEADER_HEIGHT,
  ROW_HEIGHT,
} from "../model/transaction-groups";
import type { TransactionGrouping } from "../model/transaction-groups";
import { TransactionGroupHeader } from "./transaction-group-header";
import { TransactionRow } from "./transaction-row";
import { TransactionRowsSkeleton } from "./transaction-rows-skeleton";

const ROWS_BEFORE_END_TO_PREFETCH = 5;
const ROWS_WHILE_EMPTY = 6;

export const TransactionRows = ({
  transactions,
  hasMore,
  onLoadMore,
  isLoading,
  isError,
  isRetrying,
  onRetry,
  isIncoming,
  isStale,
  onTransactionClick,
  grouping,
}: {
  transactions: Transaction[];
  hasMore: boolean;
  onLoadMore: () => void;
  isLoading: boolean;
  isError: boolean;
  isRetrying: boolean;
  onRetry: () => void;
  isIncoming: boolean;
  isStale: boolean;
  onTransactionClick: (tx: Transaction) => void;
  grouping: TransactionGrouping;
  emptyDescription: string;
}) => {
  "use no memo";
  const parentRef = useRef<HTMLDivElement>(null);
  const hover = useFluidHover(parentRef, { gapClick: false, nearest: true });
  const { handlers, registerItem, remeasure } = hover;
  const virtualizer = useVirtualizer({
    count: transactions.length,
    estimateSize: () => ROW_HEIGHT,
    getScrollElement: () => parentRef.current,
    overscan: 5,
  });
  const virtualItems = useMemo(
    () => buildVirtualItems(transactions, grouping),
    [transactions, grouping]
  );
  const visibleItems = virtualizer.getVirtualItems();
  const firstVisible = visibleItems[0]?.index;
  const lastVisible = visibleItems.at(-1)?.index;
  const loadMoreCheck = useCallback(() => {
    if (!hasMore || isLoading || isStale) {
      return;
    }
    const prefetchFromIndex = virtualItems.length - ROWS_BEFORE_END_TO_PREFETCH;
    if (lastVisible !== undefined && lastVisible >= prefetchFromIndex) {
      onLoadMore();
    }
  }, [hasMore, isLoading, isStale, lastVisible, virtualItems.length, onLoadMore]);
  useEffect(() => {
    loadMoreCheck();
  }, [loadMoreCheck]);
  useEffect(() => {
    virtualizer.measure();
  }, [virtualizer, transactions]);
  useEffect(() => {
    remeasure();
  }, [remeasure, virtualItems]);
  if (isLoading) {
    return <TransactionRowsSkeleton rows={ROWS_WHILE_EMPTY} />;
  }
  if (isError) {
    return (
      <LoadError
        onRetry={onRetry}
        retrying={isRetrying}
        title={m.transaction_list_error_title()}
      />
    );
  }
  if (transactions.length === 0) {
    return (
      <Empty className="py-10" data-testid="transactions-empty">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <RiReceiptLine aria-hidden="true" className="size-6" />
          </EmptyMedia>
          <EmptyTitle>{m.transaction_list_empty_title()}</EmptyTitle>
          <EmptyDescription>
            {m.transaction_list_empty_description()}
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }
  return (
    <StaleRegion isStale={isStale}>
      <div className="flex h-full flex-col gap-4">
        <div
          className="flex-1 overflow-y-auto"
          data-testid="transaction-list"
          ref={parentRef}
          {...handlers}
        >
          <FluidHoverHighlight hover={hover} itemClassName="rounded-md">
            <div
              className="relative w-full"
              style={{ height: `${virtualizer.getTotalSize()}px` }}
            >
              {visibleItems.map((virtualItem) => {
                const item = virtualItems[virtualItem.index];
                const y = virtualItem.start;
                const groupRow = item?.type === "group" ? item : undefined;
                return (
                  <div
                    className="absolute top-0 left-0 w-full will-change-transform"
                    data-index={virtualItem.index}
                    key={virtualItem.key}
                    ref={registerItem(virtualItem.index)}
                    style={{ transform: `translateY(${y}px)` }}
                  >
                    {groupRow ? (
                      <TransactionGroupHeader
                        item={groupRow}
                        monthLabel={groupRow.date.toLocaleDateString(
                          getLocale(),
                          { month: "long", year: "numeric" }
                        )}
                      />
                    ) : (
                      <TransactionRow
                        isIncoming={isIncoming}
                        onTransactionClick={onTransactionClick}
                        transaction={item?.transaction}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </FluidHoverHighlight>
        </div>
      </div>
    </StaleRegion>
  );
};
