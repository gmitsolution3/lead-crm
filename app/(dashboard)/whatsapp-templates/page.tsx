"use client";

import { useState } from "react";
import {
  Loader2,
  MessageSquareText,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DeleteConfirmModal } from "@/components/ui/delete-confirm-modal";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useFetch } from "@/hooks";
import api from "@/lib/axios";

export interface WhatsAppTemplate {
  _id: string;
  name: string;
  content: string;
  updatedAt?: string;
}

export default function WhatsAppTemplatesPage() {
  const {
    data: templatesRes,
    isLoading,
    refetch,
  } = useFetch<{ success: boolean; data: WhatsAppTemplate[] }>(
    "/whatsapp-templates",
  );

  const templates = templatesRes?.data || [];
  const [search, setSearch] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState<WhatsAppTemplate | null>(null);
  const [name, setName] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [templateToDelete, setTemplateToDelete] =
    useState<WhatsAppTemplate | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = templates.filter((t) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      t.name.toLowerCase().includes(q) || t.content.toLowerCase().includes(q)
    );
  });

  const openCreate = () => {
    setEditing(null);
    setName("");
    setContent("");
    setErrorMsg(null);
    setIsFormOpen(true);
  };

  const openEdit = (tpl: WhatsAppTemplate) => {
    setEditing(tpl);
    setName(tpl.name);
    setContent(tpl.content);
    setErrorMsg(null);
    setIsFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!name.trim() || !content.trim()) {
      setErrorMsg("Template name and message content are required.");
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        await api.patch(`/whatsapp-templates/${editing._id}`, {
          name: name.trim(),
          content: content.trim(),
        });
      } else {
        await api.post("/whatsapp-templates", {
          name: name.trim(),
          content: content.trim(),
        });
      }
      setIsFormOpen(false);
      await refetch();
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.message || "Failed to save WhatsApp template.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!templateToDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/whatsapp-templates/${templateToDelete._id}`);
      setTemplateToDelete(null);
      await refetch();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-botanical-950">
            WhatsApp Templates
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Create and manage reusable WhatsApp message templates. Use{" "}
            <code className="px-1 py-0.5 rounded bg-stone-100 text-botanical-800">
              {"{{name}}"}
            </code>{" "}
            to personalize with the lead&apos;s name.
          </p>
        </div>

        <Button
          onClick={openCreate}
          className="bg-botanical-800 hover:bg-botanical-900 text-white rounded-full h-10 px-5 text-xs font-semibold gap-1.5 self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>New Template</span>
        </Button>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-stone-400" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search templates..."
          className="pl-9 h-9 text-xs bg-[#FCFBF8] border-stone-200 rounded-xl"
        />
      </div>

      {/* Templates Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="rounded-2xl border border-stone-200/80 bg-[#FCFBF8] p-5 space-y-3"
            >
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-4 w-1/3" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={MessageSquareText}
          title={search ? "No matching templates" : "No WhatsApp templates yet"}
          description={
            search
              ? "Try a different search term."
              : "Create your first reusable WhatsApp template to speed up outreach."
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((tpl) => (
            <div
              key={tpl._id}
              className="rounded-2xl border border-stone-200/90 bg-[#FCFBF8] p-5 flex flex-col justify-between gap-4 shadow-2xs hover:border-botanical-300/80 transition-colors"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-sm font-bold text-botanical-950 line-clamp-1">
                    {tpl.name}
                  </h2>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEdit(tpl)}
                      title="Edit template"
                      className="p-1.5 rounded-lg text-stone-500 hover:text-botanical-800 hover:bg-stone-100 transition-colors cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setTemplateToDelete(tpl)}
                      title="Delete template"
                      className="p-1.5 rounded-lg text-stone-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-stone-600 whitespace-pre-wrap line-clamp-5 leading-relaxed">
                  {tpl.content}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Sheet open={isFormOpen} onOpenChange={setIsFormOpen}>
        <SheetContent
          side="right"
          className="w-full sm:max-w-lg overflow-y-auto bg-[#FCFBF8] border-l border-stone-200/90 p-6 sm:p-8 text-stone-800 shadow-2xl"
        >
          <SheetHeader className="pb-4 border-b border-stone-200 text-left">
            <SheetTitle className="text-botanical-950">
              {editing ? "Edit WhatsApp Template" : "New WhatsApp Template"}
            </SheetTitle>
            <SheetDescription className="text-xs text-stone-500">
              Use <code className="text-botanical-800">{"{{name}}"}</code> where
              the lead&apos;s name should appear.
            </SheetDescription>
          </SheetHeader>

          <form onSubmit={handleSave} className="space-y-4 pt-5">
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">
                Template Name
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Intro Offer, Follow-up, Meeting Reminder"
                required
                className="h-9 text-xs bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">
                Message Content
              </label>
              <Textarea
                rows={6}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Hi {{name}}, I noticed your business..."
                required
                className="text-xs bg-white"
              />
            </div>

            {errorMsg && <p className="text-xs text-rose-600">{errorMsg}</p>}

            <div className="flex justify-end gap-2.5 pt-4 border-t border-stone-200/70">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setIsFormOpen(false)}
                className="rounded-full h-10 px-5 text-sm"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="bg-botanical-800 hover:bg-botanical-900 text-white rounded-full h-10 px-6 text-sm gap-2"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{editing ? "Save Changes" : "Create Template"}</span>
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      {/* Delete Confirmation */}
      <DeleteConfirmModal
        isOpen={Boolean(templateToDelete)}
        onClose={() => setTemplateToDelete(null)}
        onConfirm={handleDelete}
        isDeleting={deleting}
        title="Delete WhatsApp Template"
        description={`Are you sure you want to delete "${templateToDelete?.name}"?`}
      />
    </div>
  );
}
