"use client";

import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Mail, RotateCcw, Search, X } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import api from "@/lib/axios";

const bulkEmailSchema = z.object({
  selectedIds: z
    .array(z.string())
    .min(1, "Select at least one lead."),
  subject: z.string().trim().min(1, "Subject is required."),
  body: z.string().trim().min(1, "Message is required."),
});

type BulkEmailValues = z.infer<typeof bulkEmailSchema>;

interface BulkEmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  groupId: string;
  groupQuery: string;
}

interface LeadOption {
  leadId: string;
  name: string;
  email: string;
  status?: string;
}

interface BatchStatus {
  batchId: string;
  total: number;
  pending: number;
  sent: number;
  failed: number;
}

export function BulkEmailModal({
  isOpen,
  onClose,
  groupId,
  groupQuery,
}: BulkEmailModalProps) {
  const [leads, setLeads] = useState<LeadOption[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [search, setSearch] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<BatchStatus | null>(null);

  const form = useForm<BulkEmailValues>({
    resolver: zodResolver(bulkEmailSchema),
    defaultValues: {
      selectedIds: [],
      subject: "",
      body: "",
    },
  });

  const selectedIds = form.watch("selectedIds");

  useEffect(() => {
    if (!isOpen || !groupId) return;
    let cancelled = false;
    setLoadingLeads(true);
    setError(null);
    api
      .get("/leads", { params: { searchGroupId: groupId, limit: 200 } })
      .then((res) => {
        if (cancelled) return;
        const rows: LeadOption[] = (res.data?.data || [])
          .filter((l: any) => l.email && String(l.email).trim())
          .map((l: any) => ({
            leadId: l.leadId,
            name: l.name || "Unnamed",
            email: String(l.email).trim(),
            status: l.status,
          }));
        setLeads(rows);
        form.setValue(
          "selectedIds",
          rows.map((r) => r.leadId),
          { shouldValidate: false },
        );
      })
      .catch(() => {
        if (!cancelled) setError("Failed to load leads with email.");
      })
      .finally(() => {
        if (!cancelled) setLoadingLeads(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, groupId, form]);

  useEffect(() => {
    if (!status?.batchId || status.pending === 0) return;
    const timer = setInterval(async () => {
      try {
        const res = await api.get(`/email-queue/status/${status.batchId}`);
        if (res.data?.data) setStatus(res.data.data);
      } catch {
        // ignore transient poll errors
      }
    }, 2000);
    return () => clearInterval(timer);
  }, [status?.batchId, status?.pending]);

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return leads;
    return leads.filter(
      (l) => l.name.toLowerCase().includes(q) || l.email.toLowerCase().includes(q),
    );
  }, [leads, search]);

  const toggleId = (id: string) => {
    const current = form.getValues("selectedIds");
    const next = current.includes(id)
      ? current.filter((x) => x !== id)
      : [...current, id];
    form.setValue("selectedIds", next, { shouldValidate: true });
  };

  const onSubmit = async (values: BulkEmailValues) => {
    setError(null);
    setSubmitting(true);
    try {
      const res = await api.post("/email-queue/enqueue", {
        leadIds: values.selectedIds,
        subject: values.subject.trim(),
        body: values.body.trim(),
      });
      const { batchId, queued } = res.data?.data || {};
      if (!batchId || queued === 0) {
        setError("No valid email recipients queued.");
      } else {
        setStatus({ batchId, total: queued, pending: queued, sent: 0, failed: 0 });
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to queue emails.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetry = async () => {
    if (!status?.batchId) return;
    await api.post(`/email-queue/retry/${status.batchId}`);
    const res = await api.get(`/email-queue/status/${status.batchId}`);
    if (res.data?.data) setStatus(res.data.data);
  };

  const handleClose = () => {
    setError(null);
    setStatus(null);
    setSearch("");
    form.reset({ selectedIds: [], subject: "", body: "" });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" onClick={handleClose}>
      <aside
        className="w-full max-w-xl h-full bg-[#FCFBF8] border-l border-stone-200 shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200/80">
          <h2 className="flex items-center gap-2 text-base font-semibold text-botanical-900 truncate">
            <Mail className="h-4 w-4 text-botanical-700 shrink-0" />
            <span className="truncate">Bulk Email — {groupQuery}</span>
          </h2>
          <button
            type="button"
            onClick={handleClose}
            className="text-stone-400 hover:text-stone-700 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {status ? (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3 text-center tabular-nums">
                <div className="rounded-lg bg-oatmeal-100 p-3 border border-stone-200/80">
                  <div className="text-xl font-semibold text-stone-800">{status.pending}</div>
                  <div className="text-xs text-stone-500">Pending</div>
                </div>
                <div className="rounded-lg bg-emerald-50 p-3 border border-emerald-200">
                  <div className="text-xl font-semibold text-emerald-800">{status.sent}</div>
                  <div className="text-xs text-emerald-700">Sent</div>
                </div>
                <div className="rounded-lg bg-rose-50 p-3 border border-rose-200">
                  <div className="text-xl font-semibold text-rose-800">{status.failed}</div>
                  <div className="text-xs text-rose-700">Failed</div>
                </div>
              </div>

              {status.pending > 0 && (
                <p className="flex items-center gap-2 text-xs text-stone-500">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Sending in background queue...</span>
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                {status.failed > 0 && (
                  <Button type="button" variant="outline" size="sm" onClick={handleRetry} className="gap-1.5">
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Retry Failed</span>
                  </Button>
                )}
                <Button type="button" size="sm" onClick={handleClose} className="bg-botanical-800 text-white">
                  Done
                </Button>
              </div>
            </div>
          ) : (
            <Form {...form}>
              <form id="bulk-email-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                {/* Recipient Selection */}
                <FormField
                  control={form.control}
                  name="selectedIds"
                  render={() => (
                    <FormItem className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <Label className="text-xs font-medium text-stone-600 tabular-nums">
                          Recipients ({selectedIds.length} of {leads.length} with email)
                        </Label>
                        <Select
                          value={
                            selectedIds.length === leads.length && leads.length > 0
                              ? "all"
                              : selectedIds.length === 20
                                ? "20"
                                : selectedIds.length === 50
                                  ? "50"
                                  : selectedIds.length === 0
                                    ? "none"
                                    : "custom"
                          }
                          onValueChange={(val) => {
                            if (val === "all")
                              form.setValue("selectedIds", leads.map((l) => l.leadId), { shouldValidate: true });
                            else if (val === "20")
                              form.setValue("selectedIds", leads.slice(0, 20).map((l) => l.leadId), { shouldValidate: true });
                            else if (val === "50")
                              form.setValue("selectedIds", leads.slice(0, 50).map((l) => l.leadId), { shouldValidate: true });
                            else if (val === "none")
                              form.setValue("selectedIds", [], { shouldValidate: true });
                          }}
                        >
                          <SelectTrigger className="h-7 w-32 text-[11px] bg-white border-stone-200 rounded-lg">
                            <SelectValue placeholder="Quick select" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">Select all</SelectItem>
                            <SelectItem value="20">Top 20</SelectItem>
                            <SelectItem value="50">Top 50</SelectItem>
                            <SelectItem value="none">Clear all</SelectItem>
                            <SelectItem value="custom" disabled>Custom ({selectedIds.length})</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="relative">
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-stone-400" />
                        <Input
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                          placeholder="Filter recipients by name or email"
                          className="h-8 pl-8 text-xs bg-white"
                        />
                      </div>

                      <div className="max-h-52 overflow-y-auto rounded-lg border border-stone-200 bg-white divide-y divide-stone-100">
                        {loadingLeads ? (
                          <div className="p-3 space-y-2 animate-pulse">
                            {[0, 1, 2, 3].map((i) => (
                              <div key={i} className="h-7 rounded bg-stone-100" />
                            ))}
                          </div>
                        ) : filteredLeads.length === 0 ? (
                          <p className="p-4 text-center text-xs text-stone-400">
                            No leads with an email address found.
                          </p>
                        ) : (
                          filteredLeads.map((lead) => (
                            <label
                              key={lead.leadId}
                              className="flex items-center gap-2.5 px-3 py-2 text-xs hover:bg-oatmeal-100/60 cursor-pointer"
                            >
                              <Checkbox
                                checked={selectedIds.includes(lead.leadId)}
                                onCheckedChange={() => toggleId(lead.leadId)}
                              />
                              <span className="font-medium text-stone-800 truncate">{lead.name}</span>
                              <span className="text-stone-400 truncate ml-auto">{lead.email}</span>
                            </label>
                          ))
                        )}
                      </div>
                      <FormMessage className="text-[11px]" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="subject"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-medium text-stone-600">
                        Subject (supports {"{{name}}"})
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="Quick question for {{name}}"
                          className="h-9 text-xs bg-white"
                        />
                      </FormControl>
                      <FormMessage className="text-[11px]" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="body"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-medium text-stone-600">
                        Message
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          rows={5}
                          placeholder="Hi {{name}}, ..."
                          className="text-xs bg-white"
                        />
                      </FormControl>
                      <FormMessage className="text-[11px]" />
                    </FormItem>
                  )}
                />

                {error && <p className="text-xs text-rose-600">{error}</p>}
              </form>
            </Form>
          )}
        </div>

        {/* Footer */}
        {!status && (
          <div className="flex justify-end gap-2 px-6 py-4 border-t border-stone-200/80 bg-[#FCFBF8]">
            <Button type="button" variant="ghost" size="sm" onClick={handleClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="bulk-email-form"
              size="sm"
              disabled={submitting || selectedIds.length === 0}
              className="bg-botanical-800 hover:bg-botanical-900 text-white gap-1.5"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Queue &amp; Send ({selectedIds.length})</span>
            </Button>
          </div>
        )}
      </aside>
    </div>
  );
}
