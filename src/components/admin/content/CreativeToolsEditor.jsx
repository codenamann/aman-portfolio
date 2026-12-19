"use client";

import { Check } from "lucide-react";
import { getToolLogo } from "@/lib/logos";

const AVAILABLE_TOOLS = [
  { id: "premiere-pro", name: "Adobe Premiere Pro", category: "Editing", color: "#9999FF" },
  { id: "after-effects", name: "Adobe After Effects", category: "Motion & VFX", color: "#B59CFF" },
  { id: "davinci-resolve", name: "DaVinci Resolve", category: "Color & Post", color: "#4FA8FF" },
  { id: "photoshop", name: "Adobe Photoshop", category: "Design", color: "#31A8FF" },
  { id: "illustrator", name: "Adobe Illustrator", category: "Vector", color: "#FF9A00" },
  { id: "blender", name: "Blender 3D", category: "3D & CGI", color: "#EA7600" },
  { id: "figma", name: "Figma", category: "UI/UX", color: "#F24E1E" },
  { id: "framer", name: "Framer", category: "Interactive", color: "#00AAFF" },
  { id: "canva", name: "Canva", category: "Graphics", color: "#00C4CC" },
  { id: "capcut", name: "CapCut", category: "Fast Edit", color: "#F4F4F5" },
  { id: "notion", name: "Notion", category: "Workflow", color: "#F4F4F5" },
  { id: "chatgpt", name: "ChatGPT / OpenAI", category: "AI & Scripting", color: "#10A37F" },
  { id: "claude", name: "Claude AI", category: "AI & Research", color: "#D97757" },
  { id: "midjourney", name: "Midjourney", category: "Generative AI", color: "#F4F4F5" },
];

/**
 * 4. Creative Tools Editor
 * Strict Zero-Default: enabledTools is an array of selected tool IDs.
 * Real vector SVG logos are rendered from code (/logos/svg/*.svg).
 */
export default function CreativeToolsEditor({ data = {}, onChange }) {
  const content = data || {};
  const enabledTools = Array.isArray(content.enabledTools) ? content.enabledTools : [];

  const handleToggleTool = (toolId) => {
    if (enabledTools.includes(toolId)) {
      onChange({
        ...content,
        enabledTools: enabledTools.filter((id) => id !== toolId),
      });
    } else {
      onChange({
        ...content,
        enabledTools: [...enabledTools, toolId],
      });
    }
  };

  const handleSelectAll = () => {
    onChange({
      ...content,
      enabledTools: AVAILABLE_TOOLS.map((t) => t.id),
    });
  };

  const handleDeselectAll = () => {
    onChange({
      ...content,
      enabledTools: [],
    });
  };

  return (
    <div className="space-y-6">
      <div className="p-4 sm:p-5 rounded-xl bg-[#141416] border border-[#222225] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-white">
              Creative Tools Catalog ({enabledTools.length} / {AVAILABLE_TOOLS.length} Active)
            </h3>
            <p className="text-xs text-white/50">
              Toggle the software and tools displayed in the public Services &ldquo;Tools that I use&rdquo; grid.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSelectAll}
              className="px-2.5 py-1 rounded-md bg-white/5 hover:bg-white/10 text-white/70 hover:text-white text-xs transition"
            >
              Select All
            </button>
            <button
              type="button"
              onClick={handleDeselectAll}
              className="px-2.5 py-1 rounded-md bg-white/5 hover:bg-white/10 text-white/70 hover:text-white text-xs transition"
            >
              Clear All
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 pt-2">
          {AVAILABLE_TOOLS.map((tool) => {
            const isEnabled = enabledTools.includes(tool.id);
            const logoPath = getToolLogo(tool.id);

            return (
              <button
                key={tool.id}
                type="button"
                aria-pressed={isEnabled}
                onClick={() => handleToggleTool(tool.id)}
                className={`inline-flex items-center gap-2.5 pl-2.5 pr-4 py-2 rounded-xl border cursor-pointer select-none text-left transition-all duration-150 active:translate-y-[0.5px] focus:outline-hidden focus-visible:ring-1 focus-visible:ring-white/25 ${
                  isEnabled
                    ? "bg-[#222227] border-[#34343c] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.10),0_3px_10px_-2px_rgba(0,0,0,0.65),0_1px_2px_rgba(0,0,0,0.45)]"
                    : "bg-[#18181b] border-[#25252a] text-white/55 hover:bg-[#1e1e23] hover:border-[#303037] hover:text-white/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]"
                }`}
              >
                {/* Checkbox indicator */}
                <div
                  className={`w-4 h-4 rounded-[5px] flex items-center justify-center shrink-0 transition-all duration-150 ${
                    isEnabled
                      ? "bg-[#e90c47] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_1px_2px_rgba(0,0,0,0.35)]"
                      : "border border-white/20 bg-black/25 shadow-[inset_0_1px_2px_rgba(0,0,0,0.45)]"
                  }`}
                >
                  {isEnabled && <Check size={11} strokeWidth={3} />}
                </div>

                {/* Real SVG Logo Icon via mask-image for crisp brand color on dark */}
                {logoPath ? (
                  <div className="w-5 h-5 shrink-0 flex items-center justify-center">
                    <span
                      className="inline-block w-4 h-4 transition-colors duration-150"
                      style={{
                        backgroundColor: isEnabled
                          ? tool.color
                          : "rgba(244, 244, 245, 0.45)",
                        maskImage: `url(${logoPath})`,
                        WebkitMaskImage: `url(${logoPath})`,
                        maskRepeat: "no-repeat",
                        WebkitMaskRepeat: "no-repeat",
                        maskPosition: "center",
                        WebkitMaskPosition: "center",
                        maskSize: "contain",
                        WebkitMaskSize: "contain",
                      }}
                      aria-hidden="true"
                    />
                  </div>
                ) : (
                  <div className="w-5 h-5 rounded-md bg-white/10 shrink-0" />
                )}

                {/* Tool Name & Category */}
                <div className="min-w-0">
                  <div className="text-xs font-medium whitespace-nowrap leading-tight">
                    {tool.name}
                  </div>
                  <div className="text-[10px] text-white/40 whitespace-nowrap leading-tight mt-0.5">
                    {tool.category}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
