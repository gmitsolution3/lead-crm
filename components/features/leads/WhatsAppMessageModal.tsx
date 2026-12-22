"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Loader2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import api from "@/lib/axios";
import type { Lead } from "@/types";

interface WhatsAppTemplateItem {
  _id: string;
  name: string;
  content: string;
}

interface WhatsAppMessageModalProps {
  lead: Lead | null;
  isOpen: boolean;
  onClose: () => void;
  onSent?: () => void;
}

const extractWhatsAppDigits = (raw: string): string => {
  const trimmed = raw.trim();
  const waMatch = trimmed.match(/wa\.me\/(\d+)/i);
  if (waMatch) return waMatch[1];
  return trimmed.replace(/\D/g, "");
};

export function WhatsAppMessageModal({
  lead,
  isOpen,
  onClose,
  onSent,
}: WhatsAppMessageModalProps) {
  const [selectedPhone, setSelectedPhone] = useState("");
  const [customPhone, setCustomPhone] = useState("");
  const [templates, setTemplates] = useState<WhatsAppTemplateItem[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const phoneOptions = useMemo(() => {
    if (!lead) return [];
    const rawList = [
      lead.whatsapp,
      lead.phone,
      ...(lead.additionalPhones || []),
    ]
      .map((p) => p?.trim())
      .filter(Boolean) as string[];
    return Array.from(new Set(rawList));
  }, [lead]);

  useEffect(() => {
    if (!isOpen || !lead) return;
    setSelectedPhone(phoneOptions[0] || "__custom__");
    setCustomPhone("");
    setSelectedTemplateId("");
    setMessage("");
    setErrorMsg(null);

    api
      .get("/whatsapp-templates")
      .then((res) => setTemplates(res.data?.data || []))
      .catch(() => setTemplates([]));
  }, [isOpen, lead?.leadId, phoneOptions]);

  if (!lead) return null;

  const targetPhone =
    selectedPhone === "__custom__" ? customPhone.trim() : selectedPhone;

  const handleAppendTemplate = (tplId: string) => {
    setSelectedTemplateId(tplId);
    const tpl = templates.find((t) => t._id === tplId);
    if (!tpl) return;
    const filled = tpl.content.replace(/\{\{name\}\}/g, lead.name || "there");
    setMessage((prev) =>
      prev.trim() ? `${prev.trimEnd()}\n\n${filled}` : filled,
    );
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const digits = extractWhatsAppDigits(targetPhone);
    if (!digits) {
      setErrorMsg("Please select or enter a valid phone / WhatsApp number.");
      return;
    }
    if (!message.trim()) {
      setErrorMsg("Please enter a message to send.");
      return;
    }

    const url = `https://wa.me/${digits}?text=${encodeURIComponent(message.trim())}`;
    window.open(url, "_blank", "noopener,noreferrer");

    setSubmitting(true);
    try {
      await api.post(`/leads/${lead.leadId}/notes`, {
        content: `WhatsApp message to ${targetPhone}: "${message.trim()}"`,
      });
      onSent?.();
      onClose();
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.message ||
          "WhatsApp opened, but failed to log activity note.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-lg overflow-y-auto bg-[#FCFBF8] border-l border-stone-200/90 p-6 sm:p-8 text-stone-800 shadow-2xl"
      >
        <SheetHeader className="pb-4 border-b border-stone-200 text-left">
          <SheetTitle className="flex items-center gap-2 text-botanical-900">
            <MessageCircle className="h-4 w-4 text-emerald-600" />
            <span>Send WhatsApp Message</span>
          </SheetTitle>
          <SheetDescription className="text-xs text-stone-500">
            Choose a number and message for{" "}
            <strong className="text-stone-700">{lead.name}</strong>. Opens
            WhatsApp pre-filled and logs it in activity.
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSend} className="space-y-4 pt-5">
          {/* Phone Number Selection */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-stone-700">
              WhatsApp / Phone Number
            </label>
            {phoneOptions.length > 0 ? (
              <Select
                value={selectedPhone}
                onValueChange={(val) => setSelectedPhone(val || "__custom__")}
              >
                <SelectTrigger className="h-9 text-xs bg-white border-stone-200 rounded-lg">
                  <SelectValue placeholder="Choose phone number" />
                </SelectTrigger>
                <SelectContent>
                  {phoneOptions.map((ph) => (
                    <SelectItem key={ph} value={ph}>
                      {ph}
                    </SelectItem>
                  ))}
                  <SelectItem value="__custom__">
                    Enter another number...
                  </SelectItem>
                </SelectContent>
              </Select>
            ) : null}

            {(phoneOptions.length === 0 || selectedPhone === "__custom__") && (
              <Input
                type="tel"
                value={customPhone}
                onChange={(e) => setCustomPhone(e.target.value)}
                placeholder="8801712345678"
                className="h-9 text-xs bg-white"
              />
            )}
            <p className="text-[11px] text-stone-400">
              Include country code without + or spaces for best results (e.g.
              8801...).
            </p>
          </div>

          {/* Append Template by Name */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-medium text-stone-700">
                Append Template
              </label>
              <Link
                href="/whatsapp-templates"
                onClick={onClose}
                className="text-[11px] font-medium text-botanical-700 hover:underline"
              >
                Manage templates
              </Link>
            </div>
            <Select
              value={selectedTemplateId}
              onValueChange={(val) => val && handleAppendTemplate(val)}
            >
              <SelectTrigger className="h-9 text-xs bg-white border-stone-200 rounded-lg">
                <SelectValue
                  placeholder={
                    templates.length > 0
                      ? "Select a template to append..."
                      : "No templates saved yet"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {templates.map((tpl) => (
                  <SelectItem key={tpl._id} value={tpl._id}>
                    {tpl.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Message Body */}
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-stone-700">
              Message
            </label>
            <Textarea
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={`Hi ${lead.name}, ...`}
              className="text-xs bg-white"
            />
          </div>

          {errorMsg && <p className="text-xs text-rose-600">{errorMsg}</p>}

          <div className="flex justify-end gap-2.5 pt-4 border-t border-stone-200/70">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              className="rounded-full h-10 px-5 text-sm"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="bg-botanical-800 hover:bg-botanical-900 text-white rounded-full h-10 px-6 text-sm gap-2"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <MessageCircle className="h-4 w-4" />
              )}
              <span>Open WhatsApp &amp; Log</span>
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
