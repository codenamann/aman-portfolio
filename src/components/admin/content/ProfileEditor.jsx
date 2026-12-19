"use client";

import Image from "next/image";
import { Plus, Trash2, Mail, Calendar, ExternalLink } from "lucide-react";
import {
  FaInstagram,
  FaYoutube,
  FaLinkedinIn,
  FaBehance,
  FaDribbble,
  FaXTwitter,
} from "react-icons/fa6";
import AdminImageUpload from "./AdminImageUpload";

const SUPPORTED_PLATFORMS = [
  { value: "instagram", label: "Instagram", icon: FaInstagram, placeholder: "https://instagram.com/..." },
  { value: "youtube", label: "YouTube", icon: FaYoutube, placeholder: "https://youtube.com/@..." },
  { value: "linkedin", label: "LinkedIn", icon: FaLinkedinIn, placeholder: "https://linkedin.com/in/..." },
  { value: "behance", label: "Behance", icon: FaBehance, placeholder: "https://behance.net/..." },
  { value: "dribbble", label: "Dribbble", icon: FaDribbble, placeholder: "https://dribbble.com/..." },
  { value: "x", label: "X (Twitter)", icon: FaXTwitter, placeholder: "https://x.com/..." },
];

function getPlatformMeta(platform) {
  return (
    SUPPORTED_PLATFORMS.find((p) => p.value === platform) ||
    SUPPORTED_PLATFORMS[0]
  );
}

/**
 * 1. Profile & Identity Editor
 * Full-width 2-column desktop layout:
 * - Left: Portrait upload + compact live Navbar pill preview
 * - Right: Identity fields, Direct Contact, and Social Profiles
 */
export default function ProfileEditor({ data = {}, onChange }) {
  const profile = data || {};
  const socialLinks = Array.isArray(profile.socialLinks)
    ? profile.socialLinks
    : [];

  const handleChange = (field, value) => {
    onChange({
      ...profile,
      [field]: value,
    });
  };

  const handleAddSocialLink = () => {
    onChange({
      ...profile,
      socialLinks: [...socialLinks, { platform: "instagram", url: "" }],
    });
  };

  const handleUpdateSocialLink = (index, field, value) => {
    const next = [...socialLinks];
    next[index] = {
      ...next[index],
      [field]: value,
    };
    onChange({
      ...profile,
      socialLinks: next,
    });
  };

  const handleRemoveSocialLink = (index) => {
    onChange({
      ...profile,
      socialLinks: socialLinks.filter((_, i) => i !== index),
    });
  };

  const displayNamePreview = profile.displayName || profile.name || "Your Name";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* ── Left Column: Sticky Portrait & Live Pill Preview ── */}
      <div className="lg:col-span-4 lg:sticky lg:top-6 self-start space-y-5">
        <div className="p-4 sm:p-5 rounded-xl bg-[#141416] border border-[#222225] space-y-4">
          <h3 className="text-sm font-semibold text-white">Profile Portrait</h3>

          <AdminImageUpload
            value={profile.avatar || ""}
            onChange={(url) => handleChange("avatar", url)}
            section="profile"
            label=""
            description="Reused across Navbar, About card, CTA, and Quote."
            aspect="portrait"
          />

          {/* Compact Live Navbar Identity Preview */}
          <div className="pt-4 border-t border-[#222225] space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-white/40">
              Navbar Preview
            </span>
            <div className="flex items-center justify-between gap-3 px-3 py-2 rounded-full bg-[#0e0e10] border border-[#242429]">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="relative w-7 h-7 rounded-full overflow-hidden bg-[#1e1e22] border border-white/10 shrink-0">
                  {profile.avatar ? (
                    <Image
                      src={profile.avatar}
                      alt=""
                      fill
                      sizes="28px"
                      className="object-cover"
                      unoptimized={profile.avatar.startsWith("http")}
                    />
                  ) : null}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white truncate leading-tight">
                    {displayNamePreview}
                  </div>
                  {profile.role && (
                    <div className="text-[10px] text-white/45 truncate leading-tight">
                      {profile.role}
                    </div>
                  )}
                </div>
              </div>

              {socialLinks.length > 0 && (
                <div className="flex items-center gap-1 shrink-0">
                  {socialLinks.slice(0, 3).map((link, idx) => {
                    const MetaIcon = getPlatformMeta(link.platform).icon;
                    return (
                      <span
                        key={idx}
                        className="w-6 h-6 rounded-full bg-[#1a1a1e] border border-white/10 flex items-center justify-center text-white/65"
                      >
                        <MetaIcon size={11} />
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Right Column: Identity, Contact & Socials (natural page scroll) ── */}
      <div className="lg:col-span-8 space-y-5">
        {/* Core Personal Identity */}
        <div className="p-4 sm:p-5 rounded-xl bg-[#141416] border border-[#222225] space-y-4">
          <h3 className="text-sm font-semibold text-white">Personal Identity</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-medium text-white/75 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={profile.name || ""}
                onChange={(e) => handleChange("name", e.target.value)}
                placeholder="Your full name"
                className="w-full px-3 py-2 rounded-lg bg-[#111113] border border-[#2b2b30] text-white text-xs sm:text-sm focus:outline-none focus:border-[#e90c47] placeholder:text-white/25 transition"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-white/75 mb-1.5">
                Display Name (Navbar)
              </label>
              <input
                type="text"
                value={profile.displayName || ""}
                onChange={(e) => handleChange("displayName", e.target.value)}
                placeholder="Short navbar name"
                className="w-full px-3 py-2 rounded-lg bg-[#111113] border border-[#2b2b30] text-white text-xs sm:text-sm focus:outline-none focus:border-[#e90c47] placeholder:text-white/25 transition"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-white/75 mb-1.5">
                Role / Title
              </label>
              <input
                type="text"
                value={profile.role || ""}
                onChange={(e) => handleChange("role", e.target.value)}
                placeholder="e.g. Video Editor"
                className="w-full px-3 py-2 rounded-lg bg-[#111113] border border-[#2b2b30] text-white text-xs sm:text-sm focus:outline-none focus:border-[#e90c47] placeholder:text-white/25 transition"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-white/75 mb-1.5">
                Hero Tagline
              </label>
              <input
                type="text"
                value={profile.tagline || ""}
                onChange={(e) => handleChange("tagline", e.target.value)}
                placeholder="Short hero statement"
                className="w-full px-3 py-2 rounded-lg bg-[#111113] border border-[#2b2b30] text-white text-xs sm:text-sm focus:outline-none focus:border-[#e90c47] placeholder:text-white/25 transition"
              />
            </div>
          </div>
        </div>

        {/* Direct Contact Channels */}
        <div className="p-4 sm:p-5 rounded-xl bg-[#141416] border border-[#222225] space-y-4">
          <h3 className="text-sm font-semibold text-white">
            Direct Contact Channels
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-[11px] font-medium text-white/75 mb-1.5">
                <Mail size={12} className="text-white/45" />
                <span>Email Address</span>
              </label>
              <input
                type="email"
                value={profile.email || ""}
                onChange={(e) => handleChange("email", e.target.value)}
                placeholder="you@domain.com"
                className="w-full px-3 py-2 rounded-lg bg-[#111113] border border-[#2b2b30] text-white text-xs sm:text-sm focus:outline-none focus:border-[#e90c47] placeholder:text-white/25 transition"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-[11px] font-medium text-white/75 mb-1.5">
                <Calendar size={12} className="text-white/45" />
                <span>Call Booking URL</span>
              </label>
              <div className="relative flex items-center">
                <input
                  type="url"
                  value={profile.bookingUrl || ""}
                  onChange={(e) => handleChange("bookingUrl", e.target.value)}
                  placeholder="https://cal.com/..."
                  className="w-full pl-3 pr-9 py-2 rounded-lg bg-[#111113] border border-[#2b2b30] text-white text-xs sm:text-sm focus:outline-none focus:border-[#e90c47] placeholder:text-white/25 transition"
                />
                {profile.bookingUrl && (
                  <a
                    href={profile.bookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Open booking URL"
                    className="absolute right-2.5 text-white/40 hover:text-white transition"
                  >
                    <ExternalLink size={13} />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Social Profiles */}
        <div className="p-4 sm:p-5 rounded-xl bg-[#141416] border border-[#222225] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-white">
              Social Profiles ({socialLinks.length})
            </h3>
            <button
              type="button"
              onClick={handleAddSocialLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#e90c47]/15 hover:bg-[#e90c47]/25 border border-[#e90c47]/30 text-[#ff4d7c] text-xs font-semibold transition cursor-pointer"
            >
              <Plus size={13} />
              <span>Add Link</span>
            </button>
          </div>

          {socialLinks.length === 0 ? (
            <div className="py-6 px-4 rounded-xl border border-dashed border-[#2b2b30] text-center">
              <p className="text-xs text-white/45">
                No social links configured yet.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {socialLinks.map((link, idx) => {
                const meta = getPlatformMeta(link.platform);
                const PlatformIcon = meta.icon;

                return (
                  <div
                    key={idx}
                    className="flex flex-col sm:flex-row sm:items-center gap-2.5 p-2.5 rounded-xl bg-[#0e0e10] border border-[#222226]"
                  >
                    <div className="flex items-center gap-2 sm:w-40 shrink-0">
                      <span className="w-8 h-8 rounded-lg bg-[#1a1a1e] border border-[#2b2b30] flex items-center justify-center text-white/75 shrink-0">
                        <PlatformIcon size={14} />
                      </span>
                      <select
                        value={link.platform || "instagram"}
                        onChange={(e) =>
                          handleUpdateSocialLink(
                            idx,
                            "platform",
                            e.target.value
                          )
                        }
                        className="flex-1 min-w-0 px-2.5 py-2 rounded-lg bg-[#141416] border border-[#2b2b30] text-white text-xs focus:outline-none focus:border-[#e90c47] transition"
                      >
                        {SUPPORTED_PLATFORMS.map((p) => (
                          <option key={p.value} value={p.value}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <div className="relative flex-1 min-w-0">
                        <input
                          type="url"
                          value={link.url || ""}
                          onChange={(e) =>
                            handleUpdateSocialLink(idx, "url", e.target.value)
                          }
                          placeholder={meta.placeholder}
                          className="w-full pl-3 pr-8 py-2 rounded-lg bg-[#141416] border border-[#2b2b30] text-white text-xs focus:outline-none focus:border-[#e90c47] placeholder:text-white/25 transition"
                        />
                        {link.url && (
                          <a
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${meta.label} link`}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/35 hover:text-white transition"
                          >
                            <ExternalLink size={12} />
                          </a>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveSocialLink(idx)}
                        aria-label={`Delete ${meta.label} link`}
                        className="p-2 rounded-lg text-white/40 hover:text-red-400 hover:bg-[#4c0519]/40 transition cursor-pointer shrink-0"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
