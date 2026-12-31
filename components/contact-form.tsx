"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Loader2, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { z } from "zod";
import { CONTACT_EMAIL } from "@/lib/constants";

const RATE_LIMIT_KEY = "contact_form_last_submit";
const RATE_LIMIT_MINUTES = 5;

function getRateLimitStatus(): { allowed: boolean; remainingMinutes: number } {
  if (typeof window === "undefined") return { allowed: true, remainingMinutes: 0 };

  try {
    const lastSubmit = localStorage.getItem(RATE_LIMIT_KEY);
    if (!lastSubmit) return { allowed: true, remainingMinutes: 0 };

    const lastSubmitTime = Number(lastSubmit);
    const now = Date.now();
    if (!Number.isFinite(lastSubmitTime) || lastSubmitTime <= 0 || lastSubmitTime > now) {
      return { allowed: true, remainingMinutes: 0 };
    }

    const minutesSinceLastSubmit = (now - lastSubmitTime) / (1000 * 60);

    if (minutesSinceLastSubmit < RATE_LIMIT_MINUTES) {
      return {
        allowed: false,
        remainingMinutes: Math.ceil(RATE_LIMIT_MINUTES - minutesSinceLastSubmit),
      };
    }
  } catch {
    // Browser storage is a convenience for the cooldown, not a requirement for sending.
  }

  return { allowed: true, remainingMinutes: 0 };
}

function setRateLimit() {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(RATE_LIMIT_KEY, Date.now().toString());
    } catch {
      // Keep a successful send successful when browser storage is unavailable.
    }
  }
}

export function ContactForm() {
  const formRef = useRef<HTMLFormElement | null>(null);

  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error" | "rate_limited" | "fallback">("idle");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<"name" | "email" | "message", string>>
  >({});

  const focusInvalidOnSubmit = useRef(false);

  useEffect(() => {
    if (!focusInvalidOnSubmit.current) return;
    focusInvalidOnSubmit.current = false;
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [fieldErrors]);

  function handleChange(event: React.FormEvent<HTMLFormElement>) {
    const field = event.target;
    if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) return;
    const { name, value } = field;
    if (name !== "name" && name !== "email" && name !== "message") return;
    if (!fieldErrors[name]) return;

    const result = ContactSchema.shape[name].safeParse(value);
    const error = result.error?.issues[0]?.message;
    if (error === fieldErrors[name]) return;
    const remaining = { ...fieldErrors, [name]: error };
    setFieldErrors(remaining);
    if (!Object.values(remaining).some(Boolean)) {
      setStatus("idle");
      setStatusMessage(null);
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    setStatusMessage(null);
    setFieldErrors({});

    // Check rate limiting
    const rateLimit = getRateLimitStatus();
    if (!rateLimit.allowed) {
      setStatus("rate_limited");
      setStatusMessage(`Please wait ${rateLimit.remainingMinutes} minute${rateLimit.remainingMinutes > 1 ? "s" : ""} before sending another message.`);
      return;
    }

    const form = e.currentTarget;
    const formData = new FormData(form);

    const parsed = ContactSchema.safeParse({
      name: getString(formData, "name"),
      email: getString(formData, "email"),
      message: getString(formData, "message"),
      _gotcha: getString(formData, "_gotcha"),
    });

    if (!parsed.success) {
      focusInvalidOnSubmit.current = true;
      const flattened = parsed.error.flatten().fieldErrors;
      setStatus("error");
      setStatusMessage("Please fix the highlighted fields and try again.");
      setFieldErrors({
        name: flattened.name?.[0],
        email: flattened.email?.[0],
        message: flattened.message?.[0],
      });
      return;
    }

    if (parsed.data._gotcha && parsed.data._gotcha.trim().length > 0) {
      setStatus("error");
      setStatusMessage("Something went wrong. Please try again.");
      return;
    }

    const key = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY;
    if (!key) {
      const subject = encodeURIComponent("Portfolio Message");
      const body = encodeURIComponent(
        `Name: ${parsed.data.name}\nEmail: ${parsed.data.email}\n\n${parsed.data.message}`,
      );
      setStatus("fallback");
      setStatusMessage("Opening your email app with the message ready.");
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
      return;
    }

    formData.set("access_key", key);
    formData.set("subject", "Portfolio message");
    formData.set("from_name", parsed.data.name);

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData,
        headers: {
          Accept: "application/json",
        },
      });

      const json = (await response.json().catch(() => null)) as
        | null
        | { success?: boolean; message?: string };

      if (!response.ok || json?.success === false) {
        setStatus("error");
        setStatusMessage(json?.message || "Something went wrong. Please try again or email me directly.");
        return;
      }

      // Set rate limit on successful submission
      setRateLimit();
      setStatus("success");
      setStatusMessage("Thanks — your message has been sent.");
      formRef.current?.reset();
    } catch {
      setStatus("error");
      setStatusMessage("Something went wrong. Please try again or email me directly.");
    }
  }

  return (
  <form ref={formRef} aria-label="Contact Yordan" onChange={handleChange} onSubmit={handleSubmit} className="space-y-4">
    {/* Honeypot spam protection (leave empty, bots usually fill it) */}
    <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="hidden" />

    <FloatingField
      name="name"
      label="Name"
      autoComplete="name"
      required
      error={fieldErrors.name}
    />

    <FloatingField
      name="email"
      label="Email"
      type="email"
      autoComplete="email"
      required
      error={fieldErrors.email}
    />

    <FloatingField
      name="message"
      label="Message"
      multiline
      required

      error={fieldErrors.message}
      hint="Typically reply within 24–48 hours."
    />

    <div className="flex flex-col gap-3 pt-1">
      <button
        type="submit"
        aria-busy={status === "sending"}
        disabled={status === "sending" || status === "success"}
        className="btn-primary focus-ring relative w-full overflow-hidden disabled:pointer-events-none disabled:opacity-60"
      >
        <span
          data-transitioning={status === "sending"}
          className={`btn-content inline-flex items-center gap-2 ${
            status === "sending" ? "translate-y-1 opacity-0" : "translate-y-0 opacity-100"
          }`}
        >
          {status === "success" ? (
            <>
              <CheckCircle2 className="h-4 w-4" />
              Message Sent
            </>
          ) : status === "fallback" ? (
            "Opening email…"
          ) : (
            "Send message"
          )}
        </span>
        {status === "sending" && (
          <span className="absolute inset-0 flex items-center justify-center">
            <Loader2 className="h-5 w-5 animate-spin" />
          </span>
        )}
      </button>

      <p
        className="text-sm"
        aria-live="polite"
        aria-atomic="true"
      >
        {status === "success" ? (
          <span className="font-medium text-primary">
            {statusMessage ?? "Thanks — your message has been sent."}
          </span>
        ) : status === "error" ? (
          <span className="font-medium text-red-400">
            {statusMessage ?? "Something went wrong. Please try again or email me directly."}
          </span>
        ) : status === "rate_limited" ? (
          <span className="font-medium text-primary/80">{statusMessage}</span>
        ) : status === "fallback" ? (
          <span className="font-medium text-primary">{statusMessage}</span>
        ) : (
          <span className="text-muted-foreground">
            Prefer email?{" "}
            <Link
              href={`mailto:${CONTACT_EMAIL}?subject=Portfolio%20Message`}
              className="link-subtle py-1 underline underline-offset-4"
            >
              Send a direct message
            </Link>
            .
          </span>
        )}
      </p>
    </div>
  </form>
  );
}

const ContactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Please enter your name.")
    .max(80, "Name is too long."),
  email: z
    .string()
    .trim()
    .min(1, "Please enter your email.")
    .email("Please enter a valid email.")
    .max(254, "Email is too long."),
  message: z
    .string()
    .trim()
    .min(1, "Please enter a message.")
    .max(2000, "Message is too long."),
  _gotcha: z.string().optional(),
});

function getString(formData: FormData, key: string) {
  const v = formData.get(key);
  return typeof v === "string" ? v : "";
}

function FloatingField({
  name,
  label,
  type = "text",
  required,
  multiline,
  autoComplete,
  error,
  hint,
}: {
  name: "name" | "email" | "message";
  label: string;
  type?: string;
  required?: boolean;
  multiline?: boolean;
  autoComplete?: string;
  error?: string;
  hint?: string;
}) {
  const reactId = useId();
  const id = `${name}-${reactId}`;
  const describedById = `${id}-desc`;
  const hintOrError = error ?? hint;
  const placeholder =
    name === "email"
      ? "you@example.com"
      : name === "message"
        ? "Project details, timeline, or question"
        : "Your name";

  const base =
    "contact-field w-full rounded-sm border px-4 py-3 text-sm text-foreground outline-none";
  const border = error
    ? "border-red-500/60 focus-visible:ring-red-500/20"
    : "border-border focus-visible:border-primary/50";

  return (
    <div className="contact-field-group">
      <label htmlFor={id} className="contact-field-label">
        {label}
        {required ? <span aria-hidden="true"> *</span> : null}
      </label>

      <div>
        {multiline ? (
          <textarea
            id={id}
            name={name}
            required={required}
            rows={4}
            placeholder={placeholder}
            aria-invalid={error ? true : undefined}
            aria-describedby={hintOrError ? describedById : undefined}
            className={`${base} ${border} resize-y min-h-[140px]`}
          />
        ) : (
          <input
            id={id}
            name={name}
            type={type}
            required={required}
            autoComplete={autoComplete}
            placeholder={placeholder}
            aria-invalid={error ? true : undefined}
            aria-describedby={hintOrError ? describedById : undefined}
            className={`${base} ${border}`}
          />
        )}

      </div>

      <p
        id={hintOrError ? describedById : undefined}
        aria-hidden={hintOrError ? undefined : true}
        className={`contact-field-help ${error ? "contact-field-help--error" : ""}`}
      >
        {hintOrError ?? "\u00a0"}
      </p>
    </div>
  );
}
