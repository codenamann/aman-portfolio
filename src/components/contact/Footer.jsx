"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import RotatingWord from "@/components/animations/RotatingWord";
import ContactRow from "./ContactRow";
import FooterNavigation from "./FooterNavigation";
import FooterSignature from "./FooterSignature";

gsap.registerPlugin(ScrollTrigger);

const FOOTER_STATIC_CONFIG = {
  headline: {
    before: "Let's ",
    after: "incredible work together.",
  },
  menu: [{ label: "Projects", href: "/projects" }],
  copyright: "© 2026 Aman Shrivastava. All rights reserved.",
  closingText: "MR. AMAN",
};

/**
 * Contact & Footer Section
 *
 * Animations:
 * - Single scroll-in animation: Social links slide & fade left from right
 */
export default function Footer({ profile, className = "" }) {
  const footerRef = useRef(null);

  useGSAP(
    () => {
      gsap.fromTo(
        ".footer-social-item",
        {
          x: 25,
          opacity: 0,
        },
        {
          scrollTrigger: {
            trigger: footerRef.current,
            start: "top 85%",
            toggleActions: "play none none none",
            once: true,
          },
          x: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.08,
          ease: "back.out(1.6)",
          clearProps: "transform,opacity",
        },
      );
    },
    { scope: footerRef },
  );
  // Resolve contact channels strictly from canonical profile DB document
  const emailValue =
    typeof profile?.email === "string"
      ? profile.email
      : profile?.email?.value || "";

  const bookingUrl =
    profile?.bookingUrl || profile?.call?.href || "";

  const rawSocial =
    Array.isArray(profile?.socialLinks) && profile.socialLinks.length > 0
      ? profile.socialLinks
      : Array.isArray(profile?.social) && profile.social.length > 0
      ? profile.social
      : [];

  const socialItems = rawSocial
    .map((s) => ({
      platform: s.platform || s.icon || s.label?.toLowerCase() || "",
      label: s.label || s.platform || "Social",
      href: s.url || s.href || "",
    }))
    .filter((s) => Boolean(s.href));

  const contact = {
    email: emailValue
      ? {
          label: "Email",
          value: emailValue,
          href: `mailto:${emailValue}`,
        }
      : null,
    call: bookingUrl
      ? {
          label: "Call Me",
          value: "Book a Call",
          href: bookingUrl,
        }
      : null,
    social: socialItems,
  };

  const hasContactInfo = Boolean(
    contact.email ||
    contact.call ||
    (contact.social && contact.social.length > 0),
  );

  return (
    <footer
      ref={footerRef}
      id="contact"
      className={`w-full bg-background border-t border-border flex justify-center pt-[var(--section-py)] pb-24 sm:pb-32 section-px`}
    >
      <div className={`section-container flex flex-col ${className}`}>
        {/* ── Main Headline with Vertical Rotating Word (Static in code) ── */}
        <h2
          aria-label="Let's build incredible work together."
          className="flex flex-col gap-2 font-display font-bold text-section-heading text-foreground tracking-tight leading-[1.08]"
        >
          <div className="flex gap-5" aria-hidden="true">
            <span>{FOOTER_STATIC_CONFIG.headline.before}</span>
            <RotatingWord interval={1500} />
          </div>
          <span aria-hidden="true">{FOOTER_STATIC_CONFIG.headline.after}</span>
        </h2>

        {/* ── Contact Information Row (Dynamic from DB: Email, Call Me, Social) ── */}
        {hasContactInfo && (
          <ContactRow contact={contact} className="mt-12 pt-0" />
        )}

        {/* ── Horizontal Divider (Static) ─────────────────────────────────── */}
        <hr className="border-muted my-8" />

        {/* ── Lower Footer Row: Menu + Copyright (Static in code) ────────── */}
        <FooterNavigation
          menu={FOOTER_STATIC_CONFIG.menu}
          copyright={FOOTER_STATIC_CONFIG.copyright}
        />

        {/* ── Large Closing Brand Typography: MR. AMAN (Static in code) ──── */}
        <FooterSignature
          text={FOOTER_STATIC_CONFIG.closingText}
          className="mt-12"
        />

        {/* ── Quiet Closing Colophon (Developer Credit) ──────────────────── */}
        <div className="mt-10 pt-5 border-t border-white/[0.07] flex items-center justify-center sm:justify-between gap-3">
          <p className="text-[11px] sm:text-xs text-zinc-500 font-normal text-center sm:text-left tracking-wide">
            Built &amp; engineered by{" "}
            <a
              href="https://codenaman.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-300 font-medium hover:text-accent transition-colors underline decoration-zinc-700 hover:decoration-accent underline-offset-4"
            >
              Naman Tiwari
            </a>
            <span className="mx-1.5 text-zinc-700" aria-hidden="true">
              ·
            </span>
            <a
              href="https://codenaman.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-400 hover:text-accent transition-colors inline-flex items-center gap-1 group"
            >
              <span>codenaman.vercel.app</span>
              <span
                aria-hidden="true"
                className="text-[10px] text-zinc-600 group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
              >
                ↗
              </span>
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
