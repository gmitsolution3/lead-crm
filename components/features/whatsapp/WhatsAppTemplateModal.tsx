"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, MessageSquareText } from "lucide-react";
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
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import api from "@/lib/axios";

export interface WhatsAppTemplate {
  _id: string;
  name: string;
  content: string;
  updatedAt?: string;
}

const whatsappTemplateSchema = z.object({
  name: z.string().trim().min(1, "Template name is required."),
  content: z.string().trim().min(1, "Message content is required."),
});

type WhatsAppTemplateFormValues = z.infer<typeof whatsappTemplateSchema>;

interface WhatsAppTemplateModalProps {
  template: WhatsAppTemplate | null;
  isOpen: boolean;
  onClose: () => void;
  onSaved?: () => void;
}

export function WhatsAppTemplateModal({
  template,
  isOpen,
  onClose,
  onSaved,
}: WhatsAppTemplateModalProps) {
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const form = useForm<WhatsAppTemplateFormValues>({
    resolver: zodResolver(whatsappTemplateSchema),
    defaultValues: { name: "", content: "" },
  });

  useEffect(() => {
    if (!isOpen) return;
    form.reset({
      name: template?.name || "",
      content: template?.content || "",
    });
    setErrorMsg(null);
  }, [isOpen, template, form]);

  const handleSave = async (values: WhatsAppTemplateFormValues) => {
    setErrorMsg(null);
    setSaving(true);
    try {
      if (template) {
        await api.patch(`/whatsapp-templates/${template._id}`, {
          name: values.name.trim(),
          content: values.content.trim(),
        });
      } else {
        await api.post("/whatsapp-templates", {
          name: values.name.trim(),
          content: values.content.trim(),
        });
      }
      onSaved?.();
      onClose();
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.message || "Failed to save WhatsApp template.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-lg overflow-y-auto bg-[#FCFBF8] border-l border-stone-200/90 p-6 sm:p-8 text-stone-800 shadow-2xl"
      >
        <SheetHeader className="pb-4 border-b border-stone-200 text-left">
          <SheetTitle className="flex items-center gap-2 text-botanical-950">
            <MessageSquareText className="h-4 w-4 text-botanical-700" />
            <span>
              {template ? "Edit WhatsApp Template" : "New WhatsApp Template"}
            </span>
          </SheetTitle>
          <SheetDescription className="text-xs text-stone-500">
            Use <code className="text-botanical-800">{"{{name}}"}</code> where
            the lead&apos;s name should appear.
          </SheetDescription>
        </SheetHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSave)} className="space-y-4 pt-5">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-medium text-stone-700">
                    Template Name
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="e.g. Intro Offer, Follow-up, Meeting Reminder"
                      className="h-9 text-xs bg-white"
                    />
                  </FormControl>
                  <FormMessage className="text-[11px]" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-medium text-stone-700">
                    Message Content
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={6}
                      placeholder="Hi {{name}}, I noticed your business..."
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
                disabled={saving}
                className="bg-botanical-800 hover:bg-botanical-900 text-white rounded-full h-10 px-6 text-sm gap-2"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{template ? "Save Changes" : "Create Template"}</span>
              </Button>
            </div>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
