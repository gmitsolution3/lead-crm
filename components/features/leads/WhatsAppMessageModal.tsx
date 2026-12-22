"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, MessageCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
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

const whatsappMessageSchema = z
  .object({
    selectedPhone: z.string().min(1),
    customPhone: z.string().trim(),
    message: z.string().trim().min(1, "Please enter a message to send."),
  })
  .superRefine((val, ctx) => {
    const target =
      val.selectedPhone === "__custom__" ? val.customPhone : val.selectedPhone;
    if (!extractWhatsAppDigits(target)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please select or enter a valid phone / WhatsApp number.",
        path: [val.selectedPhone === "__custom__" ? "customPhone" : "selectedPhone"],
      });
    }
  });

type WhatsAppMessageValues = z.infer<typeof whatsappMessageSchema>;

export function WhatsAppMessageModal({
  lead,
  isOpen,
  onClose,
  onSent,
}: WhatsAppMessageModalProps) {
  const [templates, setTemplates] = useState<WhatsAppTemplateItem[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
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

  const form = useForm<WhatsAppMessageValues>({
    resolver: zodResolver(whatsappMessageSchema),
    defaultValues: {
      selectedPhone: "__custom__",
      customPhone: "",
      message: "",
    },
  });

  useEffect(() => {
    if (!isOpen || !lead) return;
    form.reset({
      selectedPhone: phoneOptions[0] || "__custom__",
      customPhone: "",
      message: "",
    });
    setSelectedTemplateId("");
    setErrorMsg(null);

    api
      .get("/whatsapp-templates")
      .then((res) => setTemplates(res.data?.data || []))
      .catch(() => setTemplates([]));
  }, [isOpen, lead?.leadId, phoneOptions, form, lead]);

  if (!lead) return null;

  const selectedPhone = form.watch("selectedPhone");

  const handleAppendTemplate = (tplId: string) => {
    setSelectedTemplateId(tplId);
    const tpl = templates.find((t) => t._id === tplId);
    if (!tpl) return;
    const filled = tpl.content.replace(/\{\{name\}\}/g, lead.name || "there");
    const prev = form.getValues("message") || "";
    form.setValue(
      "message",
      prev.trim() ? `${prev.trimEnd()}\n\n${filled}` : filled,
      { shouldValidate: true },
    );
  };

  const onSubmit = async (values: WhatsAppMessageValues) => {
    setErrorMsg(null);
    const targetPhone =
      values.selectedPhone === "__custom__"
        ? values.customPhone.trim()
        : values.selectedPhone;
    const digits = extractWhatsAppDigits(targetPhone);

    const url = `https://wa.me/${digits}?text=${encodeURIComponent(values.message.trim())}`;
    window.open(url, "_blank", "noopener,noreferrer");

    setSubmitting(true);
    try {
      await api.post(`/leads/${lead.leadId}/notes`, {
        content: `WhatsApp message to ${targetPhone}: "${values.message.trim()}"`,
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

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-5">
            {/* Phone Number Selection */}
            <div className="space-y-2">
              {phoneOptions.length > 0 && (
                <FormField
                  control={form.control}
                  name="selectedPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-medium text-stone-700">
                        WhatsApp / Phone Number
                      </FormLabel>
                      <Select
                        value={field.value}
                        onValueChange={(val) => field.onChange(val || "__custom__")}
                      >
                        <FormControl>
                          <SelectTrigger className="h-9 text-xs bg-white border-stone-200 rounded-lg">
                            <SelectValue placeholder="Choose phone number" />
                          </SelectTrigger>
                        </FormControl>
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
                      <FormMessage className="text-[11px]" />
                    </FormItem>
                  )}
                />
              )}

              {(phoneOptions.length === 0 || selectedPhone === "__custom__") && (
                <FormField
                  control={form.control}
                  name="customPhone"
                  render={({ field }) => (
                    <FormItem>
                      {phoneOptions.length === 0 && (
                        <FormLabel className="text-xs font-medium text-stone-700">
                          WhatsApp / Phone Number
                        </FormLabel>
                      )}
                      <FormControl>
                        <Input
                          {...field}
                          type="tel"
                          placeholder="8801712345678"
                          className="h-9 text-xs bg-white"
                        />
                      </FormControl>
                      <FormMessage className="text-[11px]" />
                    </FormItem>
                  )}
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
            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-medium text-stone-700">
                    Message
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={5}
                      placeholder={`Hi ${lead.name}, ...`}
                      className="text-xs bg-white"
                    />
                  </FormControl>
                  <FormMessage className="text-[11px]" />
                </FormItem>
              )}
            />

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
        </Form>
      </SheetContent>
    </Sheet>
  );
}
