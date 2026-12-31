"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  filamentLeadBrowserSchema,
  type FilamentLeadInput,
} from "@/lib/filament-guide/lead-schema";
import { submitFilamentLead } from "@/lib/filament-guide/submit-lead";
import type { LandingCopy } from "@/lib/filament-guide/copy";
import { cn } from "@/lib/utils";

type Props = Pick<LandingCopy, "fields" | "submitLabel" | "privacyLine" | "successMessage">;

type Status =
  | { state: "idle" | "loading" }
  | { state: "success"; downloadUrl: string }
  | { state: "error"; message: string };

const inputClasses =
  "w-full rounded-button border border-border bg-background px-4 py-3 text-[15px] text-text placeholder:text-muted/60 transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";

function utmSource() {
  const value = new URLSearchParams(window.location.search).get("utm_source");
  return value && /^[a-z0-9][a-z0-9_.-]{0,63}$/i.test(value) ? value : undefined;
}

export default function LeadForm({ fields, submitLabel, privacyLine, successMessage }: Props) {
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FilamentLeadInput>({ resolver: zodResolver(filamentLeadBrowserSchema) });

  const onSubmit = async (data: FilamentLeadInput) => {
    setStatus({ state: "loading" });
    const result = await submitFilamentLead({ ...data, source: utmSource() });
    setStatus(
      result.ok
        ? { state: "success", downloadUrl: result.downloadUrl }
        : { state: "error", message: result.message },
    );
  };

  if (status.state === "success") {
    return (
      <div role="status" className="rounded-card border border-border bg-surface p-8 text-center shadow-card sm:p-10">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-success-tint">
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="#047857" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m5 12 5 5L20 7" />
          </svg>
        </div>
        <p className="font-display text-xl font-bold text-text">{successMessage}</p>
        <a
          href={status.downloadUrl}
          className="mt-6 inline-flex items-center gap-2 rounded-button bg-primary px-7 py-3.5 font-display text-base font-bold text-white shadow-cta transition-colors hover:bg-primary-hover"
        >
          Download the PDF
          <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 4v12M6 10l6 6 6-6M5 20h14" />
          </svg>
        </a>
        <p className="mt-3 text-xs text-muted">This link expires in 15 minutes.</p>
      </div>
    );
  }

  const field = (
    id: "name" | "email" | "company" | "need",
    copy: { label: string; help: string },
    required: boolean,
  ) => (
    <div>
      <label htmlFor={`lead-${id}`} className="flex items-baseline gap-2 font-display text-[15px] font-bold text-text">
        {copy.label}
        {required ? null : <span className="text-xs font-medium text-muted">Optional</span>}
      </label>
      <p id={`lead-${id}-help`} className="mt-0.5 text-[13px] text-muted">
        {copy.help}
      </p>
      {id === "need" ? (
        <textarea
          id={`lead-${id}`}
          rows={4}
          aria-describedby={`lead-${id}-help`}
          aria-invalid={errors[id] ? true : undefined}
          required
          {...register(id)}
          className={cn(inputClasses, "mt-2 resize-y", errors[id] && "border-red-500")}
        />
      ) : (
        <input
          id={`lead-${id}`}
          type={id === "email" ? "email" : "text"}
          autoComplete={id === "name" ? "name" : id === "email" ? "email" : "organization"}
          aria-describedby={`lead-${id}-help`}
          aria-invalid={errors[id] ? true : undefined}
          required={required}
          {...register(id)}
          className={cn(inputClasses, "mt-2", errors[id] && "border-red-500")}
        />
      )}
      {errors[id] ? <p className="mt-1 text-xs text-red-700">{errors[id]?.message}</p> : null}
    </div>
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <div aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
        <label htmlFor="lead-website">Website</label>
        <input id="lead-website" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>
      {field("name", fields.name, true)}
      {field("email", fields.email, true)}
      {field("company", fields.company, false)}
      {field("need", fields.need, true)}

      {status.state === "error" ? (
        <p role="alert" className="text-sm text-red-700">
          {status.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={status.state === "loading"}
        className="w-full rounded-button bg-primary px-8 py-4 font-display text-base font-bold text-white shadow-cta transition-colors hover:bg-primary-hover disabled:opacity-50"
      >
        {status.state === "loading" ? "Sending..." : submitLabel}
      </button>
      <p className="text-center text-[13px] text-muted">{privacyLine}</p>
    </form>
  );
}
