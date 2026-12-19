"use client";

import { useState } from "react";
import {
  Plus,
  Trash2,
  Pencil,
  Video,
  Sparkles,
  Palette,
  Music,
  Film,
  X,
} from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import AdminModal from "@/components/admin/ui/AdminModal";
import AdminConfirmDialog from "@/components/admin/ui/AdminConfirmDialog";
import AdminButton from "@/components/admin/ui/AdminButton";
import { useAdminToast } from "@/components/admin/ui/AdminToastProvider";

const ICON_OPTIONS = [
  { value: "shortform", label: "Video / Short-form", icon: Video },
  { value: "motion", label: "Sparkles / Motion Graphics", icon: Sparkles },
  { value: "color", label: "Palette / Color Grading", icon: Palette },
  { value: "sound", label: "Music / Sound Design", icon: Music },
  { value: "brand", label: "Film / Brand Storytelling", icon: Film },
];

const VARIANT_OPTIONS = [
  { value: "dark", label: "Dark Card (Standard Theme, Positive Tilt)" },
  { value: "accent", label: "Accent Card (Red Theme, Negative Tilt)" },
];

const EMPTY_SERVICE = {
  id: "",
  title: "",
  description: "",
  icon: "shortform",
  tags: [],
  variant: "dark",
};

function ServiceIconPreview({ name, isAccent }) {
  const iconColor = isAccent ? "text-white" : "text-accent";
  const match = ICON_OPTIONS.find((opt) => opt.value === name);
  if (match) {
    const Icon = match.icon;
    return <Icon size={22} className={`shrink-0 ${iconColor}`} />;
  }
  return (
    <div
      className={`w-2.5 h-2.5 rounded-full shrink-0 ${
        isAccent ? "bg-white" : "bg-accent"
      }`}
    />
  );
}

function ServiceTagManager({ tags = [], onChange }) {
  const [inputValue, setInputValue] = useState("");

  const handleAddTag = () => {
    const trimmed = inputValue.trim().replace(/^,+|,+$/g, "");
    if (!trimmed) return;
    if (!tags.includes(trimmed)) {
      onChange([...tags, trimmed]);
    }
    setInputValue("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      handleAddTag();
    } else if (e.key === "Backspace" && !inputValue && tags.length > 0) {
      onChange(tags.slice(0, -1));
    }
  };

  const handleRemoveTag = (indexToRemove) => {
    onChange(tags.filter((_, idx) => idx !== indexToRemove));
  };

  return (
    <div className="space-y-2">
      <label className="block text-[11px] font-medium text-white/75">
        Capability Tags ({tags.length})
      </label>

      <div className="flex flex-wrap gap-1.5 min-h-[38px] p-2 rounded-lg bg-[#111113] border border-[#2b2b30]">
        {tags.map((tag, tagIdx) => (
          <span
            key={`${tag}-${tagIdx}`}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#25252a] text-white/90 text-xs border border-white/10 select-none"
          >
            <span>{tag}</span>
            <button
              type="button"
              onClick={() => handleRemoveTag(tagIdx)}
              className="text-white/40 hover:text-red-400 transition cursor-pointer p-0.5 rounded-full hover:bg-white/10"
              aria-label={`Remove ${tag}`}
            >
              <X size={12} />
            </button>
          </span>
        ))}

        <div className="flex-1 min-w-[120px] flex items-center gap-1.5">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={handleAddTag}
            placeholder="Add a tag..."
            className="w-full bg-transparent text-white text-xs focus:outline-none placeholder:text-white/25 py-1"
          />
        </div>
      </div>
      <p className="text-[10px] text-white/40">
        Press{" "}
        <kbd className="px-1 py-0.5 rounded bg-white/10 font-mono text-[9px]">
          Enter
        </kbd>{" "}
        or{" "}
        <kbd className="px-1 py-0.5 rounded bg-white/10 font-mono text-[9px]">
          ,
        </kbd>{" "}
        to add.
      </p>
    </div>
  );
}

/**
 * 3. Services Editor
 * Displays static landing-page-styled service cards with Edit/Delete actions and animated Add/Edit modal.
 * Every action (add, edit, delete) persists immediately to Firestore.
 */
export default function ServicesEditor({ data = {}, onChange }) {
  const toast = useAdminToast();
  const shouldReduceMotion = useReducedMotion();

  const [modalState, setModalState] = useState({
    isOpen: false,
    mode: "add", // "add" | "edit"
    index: null,
    draft: EMPTY_SERVICE,
  });
  const [savingItem, setSavingItem] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null); // { index, item }
  const [deletingItem, setDeletingItem] = useState(false);

  const content = data || {};
  const services = Array.isArray(content.services) ? content.services : [];

  const persistServices = async (nextList) => {
    const res = await fetch("/api/admin/content/services", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ services: nextList }),
    });

    const result = await res.json().catch(() => ({}));
    if (!res.ok || !result.success) {
      throw new Error(result.error || "Failed to save services");
    }

    onChange((prev) => ({
      ...(prev || {}),
      services: result.data?.services ?? nextList,
    }));
  };

  const openAddModal = () => {
    setModalState({
      isOpen: true,
      mode: "add",
      index: null,
      draft: { ...EMPTY_SERVICE, tags: [] },
    });
  };

  const openEditModal = (index, svc) => {
    setModalState({
      isOpen: true,
      mode: "edit",
      index,
      draft: {
        id: svc.id || "",
        title: svc.title || "",
        description: svc.description || "",
        icon: svc.icon || "shortform",
        tags: Array.isArray(svc.tags) ? [...svc.tags] : [],
        variant: svc.variant || "dark",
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
      id: modalState.draft.id || `svc-${Date.now()}`,
    };
    const nextList = isAdd
      ? [...services, entry]
      : services.map((item, idx) => (idx === modalState.index ? entry : item));

    try {
      setSavingItem(true);
      await persistServices(nextList);
      toast.success(isAdd ? "Service added." : "Service updated.");
      setModalState((prev) => ({ ...prev, isOpen: false }));
    } catch (err) {
      toast.error(err.message || "Failed to save service.");
    } finally {
      setSavingItem(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deletingItem) return;

    const nextList = services.filter((_, idx) => idx !== deleteTarget.index);

    try {
      setDeletingItem(true);
      await persistServices(nextList);
      toast.success("Service deleted.");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.message || "Failed to delete service.");
    } finally {
      setDeletingItem(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="p-4 sm:p-5 rounded-xl bg-[#141416] border border-[#222225] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-white">
            Service Offerings ({services.length})
          </h3>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#e90c47]/15 hover:bg-[#e90c47]/25 border border-[#e90c47]/30 text-[#ff4d7c] text-xs font-semibold transition cursor-pointer"
          >
            <Plus size={14} />
            <span>Add Service</span>
          </button>
        </div>

        {services.length === 0 ? (
          <div className="py-10 px-4 rounded-xl border border-dashed border-[#2b2b30] text-center space-y-3">
            <p className="text-xs text-white/45">No services configured yet.</p>
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#e90c47]/10 hover:bg-[#e90c47]/20 text-[#e90c47] text-xs font-semibold transition cursor-pointer"
            >
              <Plus size={13} />
              <span>Add your first service</span>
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
                  {services.map((svc, idx) => {
                    const isAccent = svc.variant === "accent";
                    const containerStyles = isAccent
                      ? "bg-accent text-white shadow-xl shadow-accent/10 border border-accent/20"
                      : "bg-card text-foreground border border-border/80 shadow-lg shadow-black/40";
                    const descriptionStyles = isAccent
                      ? "text-white/95"
                      : "text-zinc-300";
                    const tagStyles = isAccent
                      ? "bg-white/20 text-white border border-white/30"
                      : "bg-white/[0.04] text-zinc-300 border border-border/80";

                    return (
                      <motion.div
                        key={svc.id || idx}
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
                        <article
                          className={`w-full h-full min-h-[190px] p-4 sm:p-5 rounded-2xl md:rounded-3xl flex flex-col justify-between transition-colors ${containerStyles}`}
                        >
                          <div>
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-2 min-w-0">
                                <ServiceIconPreview
                                  name={svc.icon}
                                  isAccent={isAccent}
                                />
                                <h4 className="font-display font-bold text-[1.05rem] sm:text-[1.15rem] tracking-tight leading-snug">
                                  {svc.title || "Untitled Service"}
                                </h4>
                              </div>

                              {/* Card Actions */}
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => openEditModal(idx, svc)}
                                  aria-label={`Edit service ${svc.title || idx + 1}`}
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#111113]/85 hover:bg-[#111113] border border-white/15 text-white/85 hover:text-white text-[11px] font-medium backdrop-blur-xs shadow-sm transition cursor-pointer"
                                >
                                  <Pencil size={11} />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDeleteTarget({ index: idx, item: svc })
                                  }
                                  aria-label={`Delete service ${svc.title || idx + 1}`}
                                  className="p-1.5 rounded-lg bg-[#111113]/85 hover:bg-[#4c0519] border border-white/15 hover:border-[#881337] text-white/80 hover:text-[#fda4af] backdrop-blur-xs shadow-sm transition cursor-pointer"
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            </div>

                            {svc.description && (
                              <p
                                className={`text-xs sm:text-[13px] leading-relaxed mt-3 ${descriptionStyles}`}
                              >
                                {svc.description}
                              </p>
                            )}
                          </div>

                          {Array.isArray(svc.tags) && svc.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-4">
                              {svc.tags.map((tag, tagIdx) => (
                                <span
                                  key={`${tag}-${tagIdx}`}
                                  className={`text-[11px] font-medium px-2.5 py-1 rounded-full ${tagStyles}`}
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </article>
                      </motion.div>
                    );
                  })}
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
        title={modalState.mode === "add" ? "Add Service" : "Edit Service"}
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
              loadingText={modalState.mode === "add" ? "Adding..." : "Saving..."}
            >
              {modalState.mode === "add" ? "Add Service" : "Save Changes"}
            </AdminButton>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-medium text-white/75 mb-1.5">
                Service Title
              </label>
              <input
                type="text"
                value={modalState.draft.title}
                onChange={(e) => updateDraft("title", e.target.value)}
                placeholder="e.g. Short-Form Editing"
                className="w-full px-3 py-2 rounded-lg bg-[#111113] border border-[#2b2b30] text-white text-xs sm:text-sm focus:outline-none focus:border-[#e90c47] transition"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-white/75 mb-1.5">
                Lucide Icon
              </label>
              <select
                value={modalState.draft.icon}
                onChange={(e) => updateDraft("icon", e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#111113] border border-[#2b2b30] text-white text-xs sm:text-sm focus:outline-none focus:border-[#e90c47] transition"
              >
                {ICON_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-white/75 mb-1.5">
              Description Copy
            </label>
            <textarea
              rows={3}
              value={modalState.draft.description}
              onChange={(e) => updateDraft("description", e.target.value)}
              placeholder="Describe what this service delivers..."
              className="w-full px-3 py-2 rounded-lg bg-[#111113] border border-[#2b2b30] text-white text-xs sm:text-sm focus:outline-none focus:border-[#e90c47] transition resize-y"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#222225]">
            <ServiceTagManager
              tags={modalState.draft.tags}
              onChange={(newTags) => updateDraft("tags", newTags)}
            />

            <div>
              <label className="block text-[11px] font-medium text-white/75 mb-1.5">
                Visual Variant & Scroll Rotation
              </label>
              <select
                value={modalState.draft.variant}
                onChange={(e) => updateDraft("variant", e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#111113] border border-[#2b2b30] text-white text-xs focus:outline-none focus:border-[#e90c47] transition"
              >
                {VARIANT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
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
        title="Delete Service"
        confirmLabel="Delete"
        message={
          deleteTarget?.item?.title
            ? `Remove "${deleteTarget.item.title}"? This will update your live site immediately.`
            : "Remove this service? This will update your live site immediately."
        }
      />
    </div>
  );
}
