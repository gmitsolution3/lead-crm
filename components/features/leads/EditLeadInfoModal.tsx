"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, X } from "lucide-react";
import { useFieldArray, useForm } from "react-hook-form";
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
import { usePatch } from "@/hooks";
import type { Lead } from "@/types";

const editLeadInfoSchema = z.object({
  name: z.string().trim().min(1, "Business name is required"),
  website: z.string().trim(),
  address: z.string().trim(),
  phone: z.string().trim(),
  additionalPhones: z.array(z.object({ value: z.string().trim() })),
  email: z
    .string()
    .trim()
    .refine((v) => !v || z.string().email().safeParse(v).success, {
      message: "Enter a valid email address",
    }),
  additionalEmails: z.array(
    z.object({
      value: z
        .string()
        .trim()
        .refine((v) => !v || z.string().email().safeParse(v).success, {
          message: "Enter a valid email address",
        }),
    }),
  ),
});

type EditLeadInfoValues = z.infer<typeof editLeadInfoSchema>;

interface EditLeadInfoModalProps {
  lead: Lead | null;
  isOpen: boolean;
  onClose: () => void;
  onLeadUpdated?: (updatedLead: Lead) => void;
}

export function EditLeadInfoModal({
  lead,
  isOpen,
  onClose,
  onLeadUpdated,
}: EditLeadInfoModalProps) {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { mutateAsync: updateLead, isPending: isSaving } = usePatch("/leads", {
    invalidateQueries: [["/leads"], ["/search-groups"]],
  });

  const form = useForm<EditLeadInfoValues>({
    resolver: zodResolver(editLeadInfoSchema),
    defaultValues: {
      name: "",
      website: "",
      address: "",
      phone: "",
      additionalPhones: [],
      email: "",
      additionalEmails: [],
    },
  });

  const phoneArray = useFieldArray({
    control: form.control,
    name: "additionalPhones",
  });

  const emailArray = useFieldArray({
    control: form.control,
    name: "additionalEmails",
  });

  useEffect(() => {
    if (lead && isOpen) {
      form.reset({
        name: lead.name || "",
        website: lead.website || "",
        address: lead.address || "",
        phone: lead.phone || "",
        additionalPhones: (lead.additionalPhones || []).map((v) => ({
          value: v,
        })),
        email: lead.email || "",
        additionalEmails: (lead.additionalEmails || []).map((v) => ({
          value: v,
        })),
      });
      setErrorMsg(null);
    }
  }, [lead, isOpen, form]);

  if (!lead) return null;

  const onSubmit = async (values: EditLeadInfoValues) => {
    setErrorMsg(null);
    const payload = {
      name: values.name.trim() || lead.name,
      phone: values.phone.trim(),
      additionalPhones: values.additionalPhones
        .map((p) => p.value.trim())
        .filter(Boolean),
      email: values.email.trim(),
      additionalEmails: values.additionalEmails
        .map((em) => em.value.trim())
        .filter(Boolean),
      website: values.website.trim(),
      address: values.address.trim(),
    };
    try {
      const res = await updateLead({ id: lead.leadId, data: payload });
      const updated = res?.data || res || { ...lead, ...payload };
      onLeadUpdated?.(updated);
      onClose();
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to update lead info.",
      );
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
            <Pencil className="h-4 w-4 text-botanical-700" />
            <span>Update Lead Info</span>
          </SheetTitle>
          <SheetDescription className="text-xs text-stone-500">
            Edit primary details or add additional phone numbers and emails for{" "}
            <strong className="text-stone-700">{lead.name}</strong>.
          </SheetDescription>
        </SheetHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-5">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-medium text-stone-600">
                    Business Name
                  </FormLabel>
                  <FormControl>
                    <Input {...field} className="h-9 text-xs bg-white" />
                  </FormControl>
                  <FormMessage className="text-[11px]" />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="website"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-medium text-stone-600">
                      Website
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="https://example.com"
                        className="h-9 text-xs bg-white"
                      />
                    </FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-medium text-stone-600">
                      Address
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Street, city"
                        className="h-9 text-xs bg-white"
                      />
                    </FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />
            </div>

            {/* Primary + Additional Phones */}
            <div className="space-y-2 pt-3 border-t border-stone-200/70">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-stone-700">
                  Phone Numbers (Primary &amp; Additional)
                </label>
                <button
                  type="button"
                  onClick={() => phoneArray.append({ value: "" })}
                  className="inline-flex items-center gap-1 text-xs font-medium text-botanical-700 hover:text-botanical-900 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add number</span>
                </button>
              </div>
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Primary phone"
                        className="h-9 text-xs bg-white"
                      />
                    </FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />
              {phoneArray.fields.map((item, idx) => (
                <FormField
                  key={item.id}
                  control={form.control}
                  name={`additionalPhones.${idx}.value`}
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center gap-1.5">
                        <FormControl>
                          <Input
                            {...field}
                            placeholder={`Additional phone #${idx + 1}`}
                            className="h-9 text-xs bg-white"
                          />
                        </FormControl>
                        <button
                          type="button"
                          onClick={() => phoneArray.remove(idx)}
                          className="text-stone-400 hover:text-rose-600 p-1.5 cursor-pointer"
                          title="Remove number"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                      <FormMessage className="text-[11px]" />
                    </FormItem>
                  )}
                />
              ))}
            </div>

            {/* Primary + Additional Emails */}
            <div className="space-y-2 pt-3 border-t border-stone-200/70">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-stone-700">
                  Emails (Primary &amp; Additional)
                </label>
                <button
                  type="button"
                  onClick={() => emailArray.append({ value: "" })}
                  className="inline-flex items-center gap-1 text-xs font-medium text-botanical-700 hover:text-botanical-900 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add email</span>
                </button>
              </div>
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        {...field}
                        type="email"
                        placeholder="Primary email"
                        className="h-9 text-xs bg-white"
                      />
                    </FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />
              {emailArray.fields.map((item, idx) => (
                <FormField
                  key={item.id}
                  control={form.control}
                  name={`additionalEmails.${idx}.value`}
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center gap-1.5">
                        <FormControl>
                          <Input
                            {...field}
                            type="email"
                            placeholder={`Additional email #${idx + 1}`}
                            className="h-9 text-xs bg-white"
                          />
                        </FormControl>
                        <button
                          type="button"
                          onClick={() => emailArray.remove(idx)}
                          className="text-stone-400 hover:text-rose-600 p-1.5 cursor-pointer"
                          title="Remove email"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                      <FormMessage className="text-[11px]" />
                    </FormItem>
                  )}
                />
              ))}
            </div>

            {errorMsg && <p className="text-xs text-rose-600">{errorMsg}</p>}

            <div className="flex justify-end gap-2 pt-4 border-t border-stone-200/70">
              <Button type="button" variant="ghost" size="sm" onClick={onClose}>
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isSaving}
                className="bg-botanical-800 hover:bg-botanical-900 text-white rounded-full px-5"
              >
                {isSaving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
