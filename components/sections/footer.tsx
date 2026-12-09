"use client";

import { useId, useRef, useState } from "react";
import { SectionWrapper } from "@/components/section-wrapper";
import { Loader2, CheckCircle2, Github, Linkedin, Check, Copy, Mail } from "lucide-react";
import Link from "next/link";
import { z } from "zod";
import { CONTACT_EMAIL, SOCIAL_LINKS } from "@/lib/constants";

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

export function Footer() {
  const currentYear = new Date().getFullYear();
  const formRef = useRef<HTMLFormElement | null>(null);

  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error" | "rate_limited" | "fallback">("idle");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [emailCopied, setEmailCopied] = useState(false);
  const [emailCopyError, setEmailCopyError] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<"name" | "email" | "message", string>>
  >({});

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

  async function copyEmail() {
    try {
      let copied = false;

      if (navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(CONTACT_EMAIL);
          copied = true;
        } catch {
          copied = false;
        }
      }

      if (!copied) {
        const textarea = document.createElement("textarea");
        textarea.value = CONTACT_EMAIL;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        copied = document.execCommand("copy");
        textarea.remove();
      }

      if (!copied) throw new Error("Copy was not available.");

      setEmailCopied(true);
      setEmailCopyError(false);
      window.setTimeout(() => setEmailCopied(false), 2200);
    } catch {
      setEmailCopied(false);
      setEmailCopyError(true);
      window.setTimeout(() => setEmailCopyError(false), 3600);
    }
  }

  return (
    <footer className="site-footer">
      <div className="grain-line mx-auto max-w-6xl px-6" aria-hidden />
      <SectionWrapper id="contact" className="mx-auto max-w-6xl px-6 py-16 md:py-20">
      <div className="grid items-start gap-10 md:grid-cols-2 md:gap-16">
        <div className="flex flex-col gap-3 text-center md:text-left">
          <h2 className="text-4xl font-semibold tracking-tight md:text-5xl">Let&apos;s talk about the work.</h2>
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
            Open to conversations about AI integration, web security, or Next.js
            architecture.
          </p>

          <div className="contact-email-row" aria-label="Email address">
            <Mail className="h-4 w-4" aria-hidden="true" />
            <div className="contact-email-group">
              <input
                className="contact-email-field"
                aria-label="Email address, select to copy manually"
                value={CONTACT_EMAIL}
                readOnly
                onFocus={(event) => event.currentTarget.select()}
              />
              <a href={`mailto:${CONTACT_EMAIL}`} className="contact-email-link focus-ring">Open email app ↗</a>
            </div>
            <button type="button" onClick={copyEmail} className="contact-copy focus-ring" aria-label={emailCopied ? "Email copied" : emailCopyError ? "Copy email failed" : "Copy email address"}>
              {emailCopied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
              <span>{emailCopied ? "Copied" : emailCopyError ? "Try again" : "Copy"}</span>
            </button>
          </div>
          {emailCopyError ? <p className="contact-copy-status" role="status">Copy unavailable — select the email address above.</p> : null}
          <p className="contact-next-step">Send the context you have. I will reply with a few focused questions and a sensible next step within 24–48 hours.</p>

          <div className="mt-6 flex items-center justify-center gap-3 md:justify-start">
            {socialLinks.map(({ href, label, icon: Icon }) => (
              <Link
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="social-link pressable focus-ring inline-flex h-10 w-10 items-center justify-center rounded-sm border border-border bg-card text-muted-foreground"
              >
                <Icon className="h-4 w-4" />
              </Link>
            ))}
          </div>
        </div>

        <div className="glass-panel rounded-sm border border-border p-5 sm:p-6">
          <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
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
                      className="link-subtle underline underline-offset-4"
                    >
                      Send a direct message
                    </Link>
                    .
                  </span>
                )}
              </p>
            </div>
          </form>
        </div>
      </div>

      {/* Copyright */}
      <div className="mt-16 border-t border-border pt-8 text-center font-mono text-xs text-muted-foreground">
        © {currentYear} Yordan Yordanov. All rights reserved.
      </div>
    </SectionWrapper>
    </footer>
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

function XIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="currentColor"
      aria-hidden
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

const socialLinks = [
  { href: SOCIAL_LINKS.github, label: "GitHub", icon: Github },
  { href: SOCIAL_LINKS.x, label: "X", icon: XIcon },
  { href: SOCIAL_LINKS.linkedin, label: "LinkedIn", icon: Linkedin },
] as const;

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
            aria-required={required}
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
            aria-required={required}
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
