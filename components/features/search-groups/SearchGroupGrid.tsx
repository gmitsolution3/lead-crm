"use client";

import { motion } from "framer-motion";
import { FilterX, FolderKanban, RotateCcw } from "lucide-react";
import { SearchGroupCard } from "@/components/features/search-groups/SearchGroupCard";
import { SearchGroupSkeletonGrid } from "@/components/features/search-groups/SearchGroupSkeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import type { SearchGroup } from "@/types";

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" as const } },
};

interface SearchGroupGridProps {
  groups: SearchGroup[];
  isLoading: boolean;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  onSelectGroup: (queryOrId: string) => void;
  onAddLead: (group: SearchGroup) => void;
  onDeleteGroup: (group: SearchGroup) => void;
  meta: { page: number; limit: number; total: number; totalPages: number };
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
}

export function SearchGroupGrid({
  groups,
  isLoading,
  hasActiveFilters,
  onResetFilters,
  onSelectGroup,
  onAddLead,
  onDeleteGroup,
  meta,
  limit,
  onPageChange,
  onLimitChange,
}: SearchGroupGridProps) {
  return (
    <>
      {isLoading && groups.length === 0 ? (
        <SearchGroupSkeletonGrid count={limit > 6 ? 6 : limit} />
      ) : groups.length === 0 ? (
        <EmptyState
          icon={hasActiveFilters ? FilterX : FolderKanban}
          title={
            hasActiveFilters
              ? "No Search Groups Match Your Filters"
              : "No Search Groups Found"
          }
          description={
            hasActiveFilters
              ? "We couldn't find any search query groups matching the selected criteria. Try adjusting or clearing your filters."
              : "Search groups are automatically created as the GM Lead Generator browser extension captures leads."
          }
          action={
            hasActiveFilters
              ? { label: "Reset All Filters", onClick: onResetFilters, icon: RotateCcw }
              : undefined
          }
        />
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {groups.map((group) => {
            const count =
              group.leadCount ??
              (Array.isArray(group.leads) ? group.leads.length : 0);
            const potentialCount =
              group.potentialCount ??
              (Array.isArray(group.leads)
                ? group.leads.filter((l) => !l.website).length
                : 0);

            return (
              <motion.div key={group.groupId} variants={itemVariants}>
                <SearchGroupCard
                  group={group}
                  leadCount={count}
                  potentialCount={potentialCount}
                  onFilterByGroup={onSelectGroup}
                  onAddLead={onAddLead}
                  onDelete={onDeleteGroup}
                />
              </motion.div>
            );
          })}
        </motion.div>
      )}

      <Pagination
        page={meta.page}
        totalPages={meta.totalPages}
        total={meta.total}
        limit={limit}
        pageSizeOptions={[6, 12, 24, 48]}
        onPageChange={onPageChange}
        onLimitChange={onLimitChange}
        isLoading={isLoading}
        itemLabel="groups"
        variant="range"
        hideOnSinglePage={true}
      />
    </>
  );
}
