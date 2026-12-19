"use client";

import { useState } from "react";
import { Plus, Trash2, Pencil } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import CommentCard from "@/components/social-proof/CommentCard";
import AdminImageUpload from "./AdminImageUpload";
import RailVisibilityToggle from "./RailVisibilityToggle";
import AdminModal from "@/components/admin/ui/AdminModal";
import AdminConfirmDialog from "@/components/admin/ui/AdminConfirmDialog";
import AdminButton from "@/components/admin/ui/AdminButton";
import { useAdminToast } from "@/components/admin/ui/AdminToastProvider";

const EMPTY_REACTION = {
  id: "",
  username: "",
  comment: "",
  age: "",
  likes: "",
  avatar: "",
};

/**
 * 6. Viewer Reactions Editor
 * Displays landing-page CommentCards with Edit/Delete actions and animated Add/Edit modal.
 * Every action (visibility toggle, add, edit, delete) persists immediately to Firestore.
 */
export default function ViewerReactionsEditor({ data = {}, onChange }) {
  const toast = useAdminToast();
  const shouldReduceMotion = useReducedMotion();

  const [togglingRail, setTogglingRail] = useState(false);
  const [modalState, setModalState] = useState({
    isOpen: false,
    mode: "add", // "add" | "edit"
    index: null,
    draft: EMPTY_REACTION,
  });
  const [savingItem, setSavingItem] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null); // { index, item }
  const [deletingItem, setDeletingItem] = useState(false);

  const content = data || {};
  const reactions = Array.isArray(content.reactions) ? content.reactions : [];
  const showViewerReactions = content.showViewerReactions !== false;

  const persistReactions = async (nextList) => {
    const payload = {
      reactions: nextList,
      ...(typeof content.showViewerReactions === "boolean"
        ? { showViewerReactions: content.showViewerReactions }
        : {}),
    };

    const res = await fetch("/api/admin/content/viewer-reactions", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const result = await res.json().catch(() => ({}));
    if (!res.ok || !result.success) {
      throw new Error(result.error || "Failed to save viewer reactions");
    }

    onChange((prev) => ({
      ...(prev || {}),
      reactions: result.data?.reactions ?? nextList,
    }));
  };

  const handleToggleRail = async () => {
    if (togglingRail) return;
    const prevValue = showViewerReactions;
    const nextValue = !prevValue;

    onChange((prev) => ({
      ...(prev || {}),
      showViewerReactions: nextValue,
    }));

    try {
      setTogglingRail(true);
      const res = await fetch("/api/admin/content/viewer-reactions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ showViewerReactions: nextValue }),
      });

      const result = await res.json().catch(() => ({}));
      if (!res.ok || !result.success) {
        throw new Error(result.error || "Failed to update rail visibility");
      }

      toast.success(
        nextValue
          ? "Viewer reactions rail is now visible."
          : "Viewer reactions rail is now hidden."
      );
    } catch (err) {
      onChange((prev) => ({
        ...(prev || {}),
        showViewerReactions: prevValue,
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
      draft: { ...EMPTY_REACTION },
    });
  };

  const openEditModal = (index, item) => {
    setModalState({
      isOpen: true,
      mode: "edit",
      index,
      draft: {
        id: item.id || "",
        username: item.username || "",
        comment: item.comment || "",
        age: item.age || "",
        likes: item.likes || "",
        avatar: item.avatar || "",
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
      id: modalState.draft.id || `react-${Date.now()}`,
    };
    const nextList = isAdd
      ? [...reactions, entry]
      : reactions.map((item, idx) =>
          idx === modalState.index ? entry : item
        );

    try {
      setSavingItem(true);
      await persistReactions(nextList);
      toast.success(
        isAdd ? "Viewer comment added." : "Viewer comment updated."
      );
      setModalState((prev) => ({ ...prev, isOpen: false }));
    } catch (err) {
      toast.error(err.message || "Failed to save viewer comment.");
    } finally {
      setSavingItem(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deletingItem) return;

    const nextList = reactions.filter((_, idx) => idx !== deleteTarget.index);

    try {
      setDeletingItem(true);
      await persistReactions(nextList);
      toast.success("Viewer comment deleted.");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.message || "Failed to delete viewer comment.");
    } finally {
      setDeletingItem(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* ── Viewer Comments Card Grid ── */}
      <div className="p-4 sm:p-5 rounded-xl bg-[#141416] border border-[#222225] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-white">
            Viewer Comments ({reactions.length})
          </h3>
          <div className="flex flex-wrap items-center gap-2.5">
            <RailVisibilityToggle
              id="viewer-reactions-rail-toggle"
              label="Show Rail"
              tooltip="Shows or hides the rightward-scrolling viewer comments rail on the public site. Saves immediately."
              checked={showViewerReactions}
              loading={togglingRail}
              onChange={handleToggleRail}
            />
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#e90c47]/15 hover:bg-[#e90c47]/25 border border-[#e90c47]/30 text-[#ff4d7c] text-xs font-semibold transition cursor-pointer"
            >
              <Plus size={14} />
              <span>Add Comment</span>
            </button>
          </div>
        </div>

        {reactions.length === 0 ? (
          <div className="py-10 px-4 rounded-xl border border-dashed border-[#2b2b30] text-center space-y-3">
            <p className="text-xs text-white/45">
              No viewer reactions configured yet.
            </p>
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#e90c47]/10 hover:bg-[#e90c47]/20 text-[#e90c47] text-xs font-semibold transition cursor-pointer"
            >
              <Plus size={13} />
              <span>Add your first comment</span>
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
                {reactions.map((item, idx) => (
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
                    <CommentCard
                      comment={item}
                      className="w-full sm:w-full h-full pr-18 sm:pr-18 cursor-default"
                    />

                    {/* Card Actions */}
                    <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(idx, item)}
                        aria-label={`Edit comment from ${item.username || "viewer"}`}
                        title="Edit comment"
                        className="p-1.5 rounded-lg bg-[#111113]/85 hover:bg-[#111113] border border-white/15 text-white/85 hover:text-white backdrop-blur-xs shadow-sm transition cursor-pointer"
                      >
                        <Pencil size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget({ index: idx, item })}
                        aria-label={`Delete comment from ${item.username || "viewer"}`}
                        title="Delete comment"
                        className="p-1.5 rounded-lg bg-[#111113]/85 hover:bg-[#4c0519] border border-white/15 hover:border-[#881337] text-white/80 hover:text-[#fda4af] backdrop-blur-xs shadow-sm transition cursor-pointer"
                      >
                        <Trash2 size={12} />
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
          modalState.mode === "add"
            ? "Add Viewer Comment"
            : "Edit Viewer Comment"
        }
        subtitle="Changes save immediately to Firestore."
        maxWidth="max-w-xl"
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
              {modalState.mode === "add" ? "Add Comment" : "Save Changes"}
            </AdminButton>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-white/75 mb-1.5">
                Username / Handle
              </label>
              <input
                type="text"
                value={modalState.draft.username}
                onChange={(e) => updateDraft("username", e.target.value)}
                placeholder="e.g. shubham.bogar"
                className="w-full px-3 py-2 rounded-lg bg-[#111113] border border-[#2b2b30] text-white text-xs focus:outline-none focus:border-[#e90c47] transition"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-white/75 mb-1.5">
                Timestamp / Age
              </label>
              <input
                type="text"
                value={modalState.draft.age}
                onChange={(e) => updateDraft("age", e.target.value)}
                placeholder="e.g. 3w"
                className="w-full px-3 py-2 rounded-lg bg-[#111113] border border-[#2b2b30] text-white text-xs focus:outline-none focus:border-[#e90c47] transition"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-white/75 mb-1.5">
                Likes Metric
              </label>
              <input
                type="text"
                value={modalState.draft.likes}
                onChange={(e) => updateDraft("likes", e.target.value)}
                placeholder="e.g. 45 likes"
                className="w-full px-3 py-2 rounded-lg bg-[#111113] border border-[#2b2b30] text-white text-xs focus:outline-none focus:border-[#e90c47] transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-white/75 mb-1.5">
              Comment Text
            </label>
            <textarea
              rows={3}
              value={modalState.draft.comment}
              onChange={(e) => updateDraft("comment", e.target.value)}
              placeholder="Write the viewer comment..."
              className="w-full px-3 py-2 rounded-lg bg-[#111113] border border-[#2b2b30] text-white text-xs sm:text-sm focus:outline-none focus:border-[#e90c47] transition resize-y"
            />
          </div>

          <div className="pt-3 border-t border-[#222225]">
            <AdminImageUpload
              value={modalState.draft.avatar}
              onChange={(url) => updateDraft("avatar", url)}
              section="viewer-reactions"
              label="Commenter Avatar (Optional)"
              aspect="square"
            />
          </div>
        </div>
      </AdminModal>

      {/* ── Delete Confirmation Dialog ── */}
      <AdminConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deletingItem}
        title="Delete Viewer Comment"
        confirmLabel="Delete"
        message={
          deleteTarget?.item?.username
            ? `Remove the comment from "${deleteTarget.item.username}"? This will update your live site immediately.`
            : "Remove this viewer comment? This will update your live site immediately."
        }
      />
    </div>
  );
}
