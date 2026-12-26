"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SearchGroupHeader } from "@/components/features/search-groups/SearchGroupHeader";
import { SearchGroupFilters } from "@/components/features/search-groups/SearchGroupFilters";
import { SearchGroupGrid } from "@/components/features/search-groups/SearchGroupGrid";
import { LeadFormModal } from "@/components/features/leads/LeadFormModal";
import { UploadLeadsModal } from "@/components/features/leads/UploadLeadsModal";
import { DeleteConfirmModal } from "@/components/ui/delete-confirm-modal";
import { useDelete, useFetch } from "@/hooks";
import type { SearchGroup, User } from "@/types";

interface LeadsGroupDashboardProps {
  user?: User | null;
}

export default function LeadsGroupDashboard({ user: _user }: LeadsGroupDashboardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [searchQuery, setSearchQuery] = useState(searchParams?.get("search") || "");
  const [debouncedSearch, setDebouncedSearch] = useState(searchParams?.get("search") || "");
  const [page, setPage] = useState(Math.max(1, Number(searchParams?.get("page")) || 1));
  const [limit, setLimit] = useState(Math.max(1, Number(searchParams?.get("limit")) || 12));
  const [potentialFilter, setPotentialFilter] = useState(searchParams?.get("potential") || "all");
  const [sizeFilter, setSizeFilter] = useState(searchParams?.get("size") || "all");
  const [dateRange, setDateRange] = useState(searchParams?.get("dateRange") || "all");
  const [sortBy, setSortBy] = useState(searchParams?.get("sortBy") || "newest");

  const [groupForAddLead, setGroupForAddLead] = useState<SearchGroup | null>(null);
  const [isGlobalAddLeadOpen, setIsGlobalAddLeadOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [groupToDelete, setGroupToDelete] = useState<SearchGroup | null>(null);
  const [isDeleteGroupModalOpen, setIsDeleteGroupModalOpen] = useState(false);

  const { mutateAsync: deleteGroupMutation, isPending: isDeletingGroup } = useDelete(
    "/search-groups",
    { invalidateQueries: [["/search-groups"], ["/leads"]] }
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
      setPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedSearch) params.set("search", debouncedSearch);
    if (potentialFilter !== "all") params.set("potential", potentialFilter);
    if (sizeFilter !== "all") params.set("size", sizeFilter);
    if (dateRange !== "all") params.set("dateRange", dateRange);
    if (sortBy !== "newest") params.set("sortBy", sortBy);
    if (page > 1) params.set("page", String(page));
    if (limit !== 12) params.set("limit", String(limit));

    const qs = params.toString();
    window.history.replaceState(null, "", qs ? `${pathname}?${qs}` : pathname);
  }, [debouncedSearch, potentialFilter, sizeFilter, dateRange, sortBy, page, limit, pathname]);

  const queryParams = useMemo(
    () => ({
      page,
      limit,
      search: debouncedSearch || undefined,
      potentialFilter: potentialFilter !== "all" ? potentialFilter : undefined,
      sizeFilter: sizeFilter !== "all" ? sizeFilter : undefined,
      dateRange: dateRange !== "all" ? dateRange : undefined,
      sortBy: sortBy !== "newest" ? sortBy : undefined,
    }),
    [page, limit, debouncedSearch, potentialFilter, sizeFilter, dateRange, sortBy]
  );

  const { data: resData, isLoading, isFetching, refetch } = useFetch<any>(
    "/search-groups",
    queryParams
  );

  const groups: SearchGroup[] = useMemo(() => {
    const raw = resData?.data || resData;
    return Array.isArray(raw) ? raw : [];
  }, [resData]);

  const meta = useMemo(
    () =>
      resData?.meta ?? {
        page,
        limit,
        total: groups.length,
        totalPages: Math.max(1, Math.ceil(groups.length / limit)),
      },
    [resData, page, limit, groups.length]
  );

  const potentialClientsCount = useMemo(
    () => groups.reduce((acc, g) => acc + (g.potentialCount ?? 0), 0),
    [groups]
  );

  const hasActiveFilters = Boolean(
    debouncedSearch ||
      searchQuery ||
      potentialFilter !== "all" ||
      sizeFilter !== "all" ||
      dateRange !== "all" ||
      sortBy !== "newest"
  );

  const handleResetFilters = () => {
    setSearchQuery("");
    setDebouncedSearch("");
    setPotentialFilter("all");
    setSizeFilter("all");
    setDateRange("all");
    setSortBy("newest");
    setPage(1);
  };

  const handleConfirmDeleteGroup = async () => {
    if (!groupToDelete) return;
    try {
      await deleteGroupMutation(groupToDelete.groupId);
      setIsDeleteGroupModalOpen(false);
      setGroupToDelete(null);
      refetch();
    } catch (err) {
      console.error("Failed to delete search group:", err);
    }
  };

  const isDataLoading = isLoading || isFetching;

  return (
    <div className="space-y-6">
      <SearchGroupHeader
        totalGroups={meta.total}
        potentialClientsCount={potentialClientsCount}
        onAddLead={() => setIsGlobalAddLeadOpen(true)}
        onUploadLeads={() => setIsUploadModalOpen(true)}
      />

      <SearchGroupFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        potentialFilter={potentialFilter}
        onPotentialChange={(val) => {
          setPotentialFilter(val);
          setPage(1);
        }}
        sizeFilter={sizeFilter}
        onSizeChange={(val) => {
          setSizeFilter(val);
          setPage(1);
        }}
        dateRange={dateRange}
        onDateRangeChange={(val) => {
          setDateRange(val);
          setPage(1);
        }}
        sortBy={sortBy}
        onSortByChange={(val) => {
          setSortBy(val);
          setPage(1);
        }}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
        isLoading={isDataLoading}
        meta={meta}
      />

      <SearchGroupGrid
        groups={groups}
        isLoading={isDataLoading}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
        onSelectGroup={(id) => router.push(`/leads/${encodeURIComponent(id)}`)}
        onAddLead={setGroupForAddLead}
        onDeleteGroup={(grp) => {
          setGroupToDelete(grp);
          setIsDeleteGroupModalOpen(true);
        }}
        meta={meta}
        limit={limit}
        onPageChange={setPage}
        onLimitChange={(newLimit) => {
          setLimit(newLimit);
          setPage(1);
        }}
      />

      <LeadFormModal
        isOpen={isGlobalAddLeadOpen || !!groupForAddLead}
        onClose={() => {
          setIsGlobalAddLeadOpen(false);
          setGroupForAddLead(null);
        }}
        targetGroup={groupForAddLead}
        searchGroups={groups}
        onSuccess={() => refetch()}
      />

      <UploadLeadsModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onImported={() => refetch()}
      />

      <DeleteConfirmModal
        isOpen={isDeleteGroupModalOpen}
        onClose={() => {
          if (!isDeletingGroup) {
            setIsDeleteGroupModalOpen(false);
            setGroupToDelete(null);
          }
        }}
        onConfirm={handleConfirmDeleteGroup}
        title="Delete Search Group"
        description="Are you sure you want to delete this search group? This will permanently remove the group and all captured leads contained within it."
        itemName={groupToDelete?.query}
        warningNote="Deleting this search group will permanently delete all leads collected under it."
        requireConfirmationWord="CONFIRM"
        isDeleting={isDeletingGroup}
      />
    </div>
  );
}
