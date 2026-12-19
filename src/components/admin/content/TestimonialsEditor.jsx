"use client";

import { useState } from "react";
import { Plus, Trash2, Pencil, Star } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import TestimonialCard from "@/components/social-proof/TestimonialCard";
import AdminImageUpload from "./AdminImageUpload";
import RailVisibilityToggle from "./RailVisibilityToggle";
import AdminModal from "@/components/admin/ui/AdminModal";
import AdminConfirmDialog from "@/components/admin/ui/AdminConfirmDialog";
import AdminButton from "@/components/admin/ui/AdminButton";
import { useAdminToast } from "@/components/admin/ui/AdminToastProvider";

const EMPTY_TESTIMONIAL = {
  id: "",
  quote: "",
  author: "",
  role: "",
  company: "",
  avatar: "",
  rating: undefined,
};

/**
 * 5. Client Testimonials Editor
 * Displays landing-page TestimonialCards with Edit/Delete actions and animated Add/Edit modal.
 * Every action (visibility toggle, add, edit, delete) persists immediately to Firestore.
 */
export default function TestimonialsEditor({ data = {}, onChange }) {
  const toast = useAdminToast();
  const shouldReduceMotion = useReducedMotion();

  const [togglingRail, setTogglingRail] = useState(false);
  const [modalState, setModalState] = useState({
    isOpen: false,
    mode: "add", // "add" | "edit"
    index: null,
    draft: EMPTY_TESTIMONIAL,
  });
  const [savingItem, setSavingItem] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null); // { index, item }
  const [deletingItem, setDeletingItem] = useState(false);

  const content = data || {};
  const testimonials = Array.isArray(content.testimonials)
    ? content.testimonials
    : [];
  const showTestimonials = content.showTestimonials !== false;

  const persistTestimonials = async (nextList) => {
    const payload = {
      testimonials: nextList,
      ...(typeof content.showTestimonials === "boolean"
        ? { showTestimonials: content.showTestimonials }
        : {}),
    };

    const res = await fetch("/api/admin/content/testimonials", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const result = await res.json().catch(() => ({}));
    if (!res.ok || !result.success) {
      throw new Error(result.error || "Failed to save testimonials");
    }

    onChange((prev) => ({
      ...(prev || {}),
      testimonials: result.data?.testimonials ?? nextList,
    }));
  };

  const handleToggleRail = async () => {
    if (togglingRail) return;
    const prevValue = showTestimonials;
    const nextValue = !prevValue;

    onChange((prev) => ({
      ...(prev || {}),
      showTestimonials: nextValue,
    }));

    try {
      setTogglingRail(true);
      const res = await fetch("/api/admin/content/testimonials", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ showTestimonials: nextValue }),
      });

      const result = await res.json().catch(() => ({}));
      if (!res.ok || !result.success) {
        throw new Error(result.error || "Failed to update rail visibility");
      }

      toast.success(
        nextValue
          ? "Testimonials rail is now visible."
          : "Testimonials rail is now hidden.",
      );
    } catch (err) {
      onChange((prev) => ({
        ...(prev || {}),
        showTestimonials: prevValue,
      }));
      toast.error(err.message || "Failed to update rail visibility.");
    } finally {
      setTogglingRail(false);
    }
  };

  const openAddModal = () => {
    setModalState({
      isOpen: true,
      mode: "add",
      index: null,
      draft: { ...EMPTY_TESTIMONIAL },
    });
  };

  const openEditModal = (index, item) => {
    setModalState({
      isOpen: true,
      mode: "edit",
      index,
      draft: {
        id: item.id || "",
        quote: item.quote || "",
        author: item.author || "",
        role: item.role || "",
        company: item.company || "",
        avatar: item.avatar || "",
        rating: item.rating,
      },
    });
  };

  const closeModal = () => {
    if (savingItem) return;
    setModalState((prev) => ({ ...prev, isOpen: false }));
  };

  const updateDraft = (field, value) => {
    setModalState((prev) => ({
      ...prev,
      draft: {
        ...prev.draft,
        [field]: value,
      },
    }));
  };

  const handleSaveModal = async () => {
    if (savingItem) return;

    const isAdd = modalState.mode === "add";
    const entry = {
      ...modalState.draft,
      id: modalState.draft.id || `test-${Date.now()}`,
    };
    const nextList = isAdd
      ? [...testimonials, entry]
      : testimonials.map((item, idx) =>
          idx === modalState.index ? entry : item,
        );

    try {
      setSavingItem(true);
      await persistTestimonials(nextList);
      toast.success(isAdd ? "Testimonial added." : "Testimonial updated.");
      setModalState((prev) => ({ ...prev, isOpen: false }));
    } catch (err) {
      toast.error(err.message || "Failed to save testimonial.");
    } finally {
      setSavingItem(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deletingItem) return;

    const nextList = testimonials.filter(
      (_, idx) => idx !== deleteTarget.index,
    );

    try {
      setDeletingItem(true);
      await persistTestimonials(nextList);
      toast.success("Testimonial deleted.");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.message || "Failed to delete testimonial.");
    } finally {
      setDeletingItem(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* ── Testimonials Card Grid ── */}
      <div className="p-4 sm:p-5 rounded-xl bg-[#141416] border border-[#222225] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-white">
            Client Testimonials ({testimonials.length})
          </h3>
          <div className="flex flex-wrap items-center gap-2.5">
            <RailVisibilityToggle
              id="testimonials-rail-toggle"
              label="Show Rail"
              tooltip="Shows or hides the leftward-scrolling client testimonials rail on the public site. Saves immediately."
              checked={showTestimonials}
              loading={togglingRail}
              onChange={handleToggleRail}
            />
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#e90c47]/15 hover:bg-[#e90c47]/25 border border-[#e90c47]/30 text-[#ff4d7c] text-xs font-semibold transition cursor-pointer"
            >
              <Plus size={14} />
              <span>Add Testimonial</span>
            </button>
          </div>
        </div>

        {testimonials.length === 0 ? (
          <div className="py-10 px-4 rounded-xl border border-dashed border-[#2b2b30] text-center space-y-3">
            <p className="text-xs text-white/45">
              No testimonials configured yet.
            </p>
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#e90c47]/10 hover:bg-[#e90c47]/20 text-[#e90c47] text-xs font-semibold transition cursor-pointer"
            >
              <Plus size={13} />
              <span>Add your first testimonial</span>
            </button>
          </div>
        ) : (
          <div className="rounded-3xl bg-[#0e0e10] border border-[#222226] overflow-hidden">
            <div
              data-lenis-prevent
              className="max-h-[60vh] md:max-h-[58vh] lg:max-h-[58vh] overflow-y-auto overflow-x-hidden overscroll-contain p-2 sm:p-2"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
              <AnimatePresence mode="popLayout">
                {testimonials.map((item, idx) => (
                  <motion.div
                    key={item.id || idx}
                    layout={!shouldReduceMotion}
                    initial={
                      shouldReduceMotion
                        ? { opacity: 1 }
                        : { opacity: 0, scale: 0.96, y: 10 }
                    }
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.95, y: -6 }
                    }
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="relative"
                  >
                    <TestimonialCard
                      testimonial={item}
                      className="w-full sm:w-full md:w-full h-full min-h-[220px] lg:min-h-[235px] cursor-default"
                    />

                    {/* Card Actions */}
                    <div className="absolute top-3.5 right-3.5 z-10 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(idx, item)}
                        aria-label={`Edit testimonial from ${item.author || "client"}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#111113]/85 hover:bg-[#111113] border border-white/15 text-white/85 hover:text-white text-[11px] font-medium backdrop-blur-xs shadow-sm transition cursor-pointer"
                      >
                        <Pencil size={12} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget({ index: idx, item })}
                        aria-label={`Delete testimonial from ${item.author || "client"}`}
                        className="p-1.5 rounded-lg bg-[#111113]/85 hover:bg-[#4c0519] border border-white/15 hover:border-[#881337] text-white/80 hover:text-[#fda4af] backdrop-blur-xs shadow-sm transition cursor-pointer"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── Add / Edit Modal ── */}
      <AdminModal
        isOpen={modalState.isOpen}
        onClose={closeModal}
        title={
          modalState.mode === "add" ? "Add Testimonial" : "Edit Testimonial"
        }
        subtitle="Changes save immediately to Firestore."
        maxWidth="max-w-2xl"
        footer={
          <div className="flex items-center justify-end gap-2.5 w-full">
            <AdminButton
              variant="ghost"
              size="sm"
              onClick={closeModal}
              disabled={savingItem}
            >
              Cancel
            </AdminButton>
            <AdminButton
              variant="primary"
              size="sm"
              onClick={handleSaveModal}
              loading={savingItem}
              loadingText={
                modalState.mode === "add" ? "Adding..." : "Saving..."
              }
            >
              {modalState.mode === "add" ? "Add Testimonial" : "Save Changes"}
            </AdminButton>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-[11px] font-medium text-white/75 mb-1.5">
              Client Quote
            </label>
            <textarea
              rows={3}
              value={modalState.draft.quote}
              onChange={(e) => updateDraft("quote", e.target.value)}
              placeholder="Write what the client said..."
              className="w-full px-3 py-2 rounded-lg bg-[#111113] border border-[#2b2b30] text-white text-xs sm:text-sm focus:outline-none focus:border-[#e90c47] transition resize-y"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-white/75 mb-1.5">
                Author Name
              </label>
              <input
                type="text"
                value={modalState.draft.author}
                onChange={(e) => updateDraft("author", e.target.value)}
                placeholder="e.g. Natalie Rivera"
                className="w-full px-3 py-2 rounded-lg bg-[#111113] border border-[#2b2b30] text-white text-xs focus:outline-none focus:border-[#e90c47] transition"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-white/75 mb-1.5">
                Role / Title
              </label>
              <input
                type="text"
                value={modalState.draft.role}
                onChange={(e) => updateDraft("role", e.target.value)}
                placeholder="e.g. Founder & Creator"
                className="w-full px-3 py-2 rounded-lg bg-[#111113] border border-[#2b2b30] text-white text-xs focus:outline-none focus:border-[#e90c47] transition"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-white/75 mb-1.5">
                Company
              </label>
              <input
                type="text"
                value={modalState.draft.company}
                onChange={(e) => updateDraft("company", e.target.value)}
                placeholder="Optional"
                className="w-full px-3 py-2 rounded-lg bg-[#111113] border border-[#2b2b30] text-white text-xs focus:outline-none focus:border-[#e90c47] transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#222225]">
            <div>
              <label className="block text-[11px] font-medium text-white/75 mb-2">
                Star Rating (1 - 5)
              </label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() =>
                      updateDraft(
                        "rating",
                        modalState.draft.rating === star ? undefined : star,
                      )
                    }
                    className={`p-1.5 rounded-md transition cursor-pointer ${
                      modalState.draft.rating && modalState.draft.rating >= star
                        ? "text-amber-400 bg-amber-400/10"
                        : "text-white/20 hover:text-white/40"
                    }`}
                  >
                    <Star
                      size={16}
                      fill={
                        modalState.draft.rating &&
                        modalState.draft.rating >= star
                          ? "currentColor"
                          : "none"
                      }
                    />
                  </button>
                ))}
                <span className="text-xs text-white/50 ml-2">
                  {modalState.draft.rating
                    ? `${modalState.draft.rating} Stars`
                    : "No rating"}
                </span>
              </div>
            </div>

            <div>
              <AdminImageUpload
                value={modalState.draft.avatar}
                onChange={(url) => updateDraft("avatar", url)}
                section="testimonials"
                label="Client Avatar (Optional)"
                aspect="square"
              />
            </div>
          </div>
        </div>
      </AdminModal>

      {/* ── Delete Confirmation Dialog ── */}
      <AdminConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deletingItem}
        title="Delete Testimonial"
        confirmLabel="Delete"
        message={
          deleteTarget?.item?.author
            ? `Remove the testimonial from "${deleteTarget.item.author}"? This will update your live site immediately.`
            : "Remove this testimonial? This will update your live site immediately."
        }
      />
    </div>
  );
}
