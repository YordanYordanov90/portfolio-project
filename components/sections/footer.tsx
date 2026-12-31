"use client";

import { useState } from "react";
import { SectionWrapper } from "@/components/section-wrapper";
import { Github, Linkedin, Check, Copy, Mail } from "lucide-react";
import Link from "next/link";
import { ContactForm } from "@/components/contact-form";
import { CONTACT_EMAIL, SOCIAL_LINKS } from "@/lib/constants";

export function Footer() {
  const currentYear = new Date().getFullYear();
  const [emailCopied, setEmailCopied] = useState(false);
  const [emailCopyError, setEmailCopyError] = useState(false);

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

          <div className="contact-email-row">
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
                aria-label={`${label} (opens in a new tab)`}
                className="social-link pressable focus-ring inline-flex h-10 w-10 items-center justify-center rounded-sm border border-border bg-card text-muted-foreground"
              >
                <Icon className="h-4 w-4" />
              </Link>
            ))}
          </div>
        </div>

        <div className="glass-panel rounded-sm border border-border p-5 sm:p-6">
          <ContactForm />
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
  { href: SOCIAL_LINKS.x, label: "Yordan Yordanov on X", icon: XIcon },
  { href: SOCIAL_LINKS.linkedin, label: "LinkedIn", icon: Linkedin },
] as const;
