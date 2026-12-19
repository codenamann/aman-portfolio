"use client";

import { useState } from "react";
import { Plus, Trash2, Info, ChevronDown } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";

/**
 * 8. FAQs & Discovery CTA Editor
 * Full-width 2-column layout:
 * - Left (sticky on desktop): Discovery Call CTA editor + live accent card preview
 * - Right (natural scroll): Collapsible FAQ accordion editor (expand one to edit)
 */
export default function FaqsEditor({ data = {}, onChange }) {
  const shouldReduceMotion = useReducedMotion();
  const [openIndex, setOpenIndex] = useState(0);

  const content = data || {};
  const faqs = Array.isArray(content.faqs) ? content.faqs : [];
  const cta = content.cta || {};

  const handleAddFaq = () => {
    const nextIndex = faqs.length;
    onChange({
      ...content,
      faqs: [
        ...faqs,
        {
          id: `faq-${Date.now()}`,
          question: "",
          answer: "",
        },
      ],
    });
    setOpenIndex(nextIndex);
  };

  const handleUpdateFaq = (index, field, value) => {
    const next = [...faqs];
    next[index] = {
      ...next[index],
      [field]: value,
    };
    onChange({
      ...content,
      faqs: next,
    });
  };

  const handleRemoveFaq = (index) => {
    onChange({
      ...content,
      faqs: faqs.filter((_, i) => i !== index),
    });
    if (openIndex === index) {
      setOpenIndex(null);
    } else if (openIndex !== null && openIndex > index) {
      setOpenIndex(openIndex - 1);
    }
  };

  const handleUpdateCta = (field, value) => {
    onChange({
      ...content,
      cta: {
        ...cta,
        [field]: value,
      },
    });
  };

  const ctaDescValue = Array.isArray(cta.description)
    ? cta.description.join("\n\n")
    : typeof cta.description === "string"
    ? cta.description
    : "";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* ── Left Column: Discovery CTA Editor & Live Preview (sticky on desktop) ── */}
      <div className="lg:col-span-5 lg:sticky lg:top-6 self-start space-y-5">
        <div className="p-4 sm:p-5 rounded-xl bg-[#141416] border border-[#222225] space-y-4">
          <h3 className="text-sm font-semibold text-white">
            Discovery Call CTA Card
          </h3>

          {/* Live Accent Card Preview */}
          <div className="p-4 rounded-2xl bg-accent text-white space-y-2 shadow-lg shadow-accent/10">
            <h4 className="font-display font-bold text-base leading-snug whitespace-pre-line">
              {cta.title?.trim() || "Let’s work together."}
            </h4>
            <p className="text-xs leading-relaxed text-white/90 whitespace-pre-line line-clamp-4">
              {ctaDescValue.trim() ||
                "Your Discovery Call value proposition will appear here."}
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-medium text-white/75 mb-1.5">
                Card Headline (supports Enter for new line)
              </label>
              <textarea
                rows={2}
                value={cta.title || ""}
                onChange={(e) => handleUpdateCta("title", e.target.value)}
                placeholder="e.g. Ready to elevate your videos?"
                className="w-full px-3 py-2 rounded-lg bg-[#111113] border border-[#2b2b30] text-white text-xs sm:text-sm focus:outline-none focus:border-[#e90c47] placeholder:text-white/25 transition resize-y leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-white/75 mb-1.5">
                Value Proposition Copy
              </label>
              <textarea
                rows={4}
                value={ctaDescValue}
                onChange={(e) => handleUpdateCta("description", e.target.value)}
                placeholder="Short pitch displayed beneath the headline..."
                className="w-full px-3 py-2 rounded-lg bg-[#111113] border border-[#2b2b30] text-white text-xs sm:text-sm focus:outline-none focus:border-[#e90c47] placeholder:text-white/25 transition resize-y leading-relaxed"
              />
            </div>

            <div className="pt-3 border-t border-[#222225] flex items-start gap-2 text-[11px] text-white/50">
              <Info size={14} className="text-white/40 shrink-0 mt-0.5" />
              <span>
                Avatar &amp; booking link are reused automatically from{" "}
                <strong className="text-white/75 font-medium">
                  Profile &amp; Identity
                </strong>
                .
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Right Column: Collapsible FAQ Accordion ── */}
      <div className="lg:col-span-7">
        <div className="p-4 sm:p-5 rounded-xl bg-[#141416] border border-[#222225] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-white">
              FAQs ({faqs.length})
            </h3>
            <button
              type="button"
              onClick={handleAddFaq}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#e90c47]/15 hover:bg-[#e90c47]/25 border border-[#e90c47]/30 text-[#ff4d7c] text-xs font-semibold transition cursor-pointer"
            >
              <Plus size={13} />
              <span>Add FAQ</span>
            </button>
          </div>

          {faqs.length === 0 ? (
            <div className="py-10 px-4 rounded-xl border border-dashed border-[#2b2b30] text-center">
              <p className="text-xs text-white/45">No FAQs configured yet.</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {faqs.map((faq, idx) => {
                const isOpen = openIndex === idx;

                return (
                  <div
                    key={faq.id || idx}
                    className={`rounded-xl border transition-colors overflow-hidden ${
                      isOpen
                        ? "bg-[#1a1a1f] border-[#32323a]"
                        : "bg-[#0e0e10] border-[#222226] hover:border-[#2e2e35]"
                    }`}
                  >
                    {/* Accordion Header Row */}
                    <div className="flex items-center gap-2 px-3.5 py-3">
                      <button
                        type="button"
                        onClick={() => setOpenIndex(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="flex-1 min-w-0 flex items-center gap-2.5 text-left cursor-pointer"
                      >
                        <span className="px-1.5 py-0.5 rounded bg-[#141416] border border-[#2b2b30] font-mono text-[10px] text-white/50 shrink-0">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="text-xs sm:text-[13px] font-medium text-white truncate">
                          {faq.question?.trim() || "Untitled question"}
                        </span>
                        <ChevronDown
                          size={15}
                          className={`ml-auto text-white/45 shrink-0 transition-transform duration-200 ${
                            isOpen ? "rotate-180 text-white/80" : ""
                          }`}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRemoveFaq(idx)}
                        aria-label={`Delete FAQ ${idx + 1}`}
                        className="p-1.5 rounded-lg text-white/35 hover:text-red-400 hover:bg-[#4c0519]/40 transition cursor-pointer shrink-0"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    {/* Expandable Editor Body */}
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={
                            shouldReduceMotion
                              ? { opacity: 1 }
                              : { height: 0, opacity: 0 }
                          }
                          animate={{ height: "auto", opacity: 1 }}
                          exit={
                            shouldReduceMotion
                              ? { opacity: 0 }
                              : { height: 0, opacity: 0 }
                          }
                          transition={{
                            duration: 0.2,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="overflow-hidden"
                        >
                          <div className="px-3.5 pb-4 pt-2 border-t border-[#26262c] space-y-3">
                            <div>
                              <label className="block text-[11px] font-medium text-white/65 mb-1">
                                Question
                              </label>
                              <input
                                type="text"
                                value={faq.question || ""}
                                onChange={(e) =>
                                  handleUpdateFaq(
                                    idx,
                                    "question",
                                    e.target.value
                                  )
                                }
                                placeholder="e.g. What is your turnaround time?"
                                className="w-full px-3 py-2 rounded-lg bg-[#111113] border border-[#2b2b30] text-white text-xs sm:text-sm focus:outline-none focus:border-[#e90c47] placeholder:text-white/25 transition"
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] font-medium text-white/65 mb-1">
                                Answer
                              </label>
                              <textarea
                                rows={3}
                                value={faq.answer || ""}
                                onChange={(e) =>
                                  handleUpdateFaq(idx, "answer", e.target.value)
                                }
                                placeholder="Write a clear, helpful answer..."
                                className="w-full px-3 py-2 rounded-lg bg-[#111113] border border-[#2b2b30] text-white text-xs sm:text-[13px] focus:outline-none focus:border-[#e90c47] placeholder:text-white/25 transition resize-y leading-relaxed"
                              />
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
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
