import { useState, useEffect, useRef } from "react";

const mockFiles = [
  { id: 1, name: "Q4 Report Final.pdf", type: "pdf", size: "2.4 MB", modified: "Today, 2:30 PM", path: "~/Downloads", tags: ["work", "finance"], pinned: true },
  { id: 2, name: "project-wireframes.fig", type: "figma", size: "8.1 MB", modified: "Yesterday, 11:20 AM", path: "~/Desktop", tags: ["design"], pinned: false },
  { id: 3, name: "vacation_hawaii_2024.zip", type: "zip", size: "1.2 GB", modified: "Mar 1", path: "~/Downloads", tags: ["personal"], pinned: false },
  { id: 4, name: "meeting_notes_march.docx", type: "doc", size: "48 KB", modified: "Today, 9:05 AM", path: "~/Documents", tags: ["work"], pinned: true },
  { id: 5, name: "budget_2025.xlsx", type: "sheet", size: "312 KB", modified: "Feb 28", path: "~/Documents/Finance", tags: ["finance", "work"], pinned: false },
  { id: 6, name: "Screenshot 2025-03-04.png", type: "image", size: "1.8 MB", modified: "Yesterday", path: "~/Desktop", tags: [], pinned: false },
  { id: 7, name: "interview_recording.m4a", type: "audio", size: "45 MB", modified: "Feb 27", path: "~/Downloads", tags: ["work"], pinned: false },
  { id: 8, name: "ClaudeSetup.dmg", type: "disk", size: "124 MB", modified: "Feb 25", path: "~/Downloads", tags: [], pinned: false },
  { id: 9, name: "portfolio_draft_v3.pdf", type: "pdf", size: "5.6 MB", modified: "Mar 2", path: "~/Desktop", tags: ["design", "personal"], pinned: false },
  { id: 10, name: "client_contract_signed.pdf", type: "pdf", size: "780 KB", modified: "Feb 20", path: "~/Documents/Legal", tags: ["work", "legal"], pinned: true },
  { id: 11, name: "app_mockup_dark.png", type: "image", size: "3.2 MB", modified: "Today, 1:15 PM", path: "~/Desktop", tags: ["design"], pinned: false },
  { id: 12, name: "taxes_2024_draft.xlsx", type: "sheet", size: "220 KB", modified: "Mar 3", path: "~/Documents/Finance", tags: ["finance", "personal"], pinned: false },
];

const aiResponses = {
  "pdf": { ids: [1, 9, 10], message: "Found 3 PDF files across your folders." },
  "report": { ids: [1, 4], message: "Found files that look like reports — a PDF and a doc from today." },
  "work": { ids: [1, 4, 5, 7, 10], message: "Here are your work-tagged files, sorted by recent activity." },
  "photo": { ids: [6, 11], message: "Found 2 images — a screenshot from yesterday and an app mockup from today." },
  "image": { ids: [6, 11], message: "Found 2 images — a screenshot from yesterday and an app mockup from today." },
  "download": { ids: [3, 7, 8, 1], message: "Showing everything in your Downloads folder." },
  "finance": { ids: [5, 12, 1], message: "Found financial files — budget, taxes, and the Q4 report." },
  "tax": { ids: [12], message: "Found your 2024 tax draft in Documents/Finance." },
  "design": { ids: [2, 9, 11], message: "Found 3 design-related files: a Figma file, a portfolio PDF, and a mockup." },
  "contract": { ids: [10], message: "Found your signed client contract in Documents/Legal." },
  "meeting": { ids: [4], message: "Found today's meeting notes doc." },
  "screenshot": { ids: [6], message: "Found a screenshot from yesterday on your Desktop." },
  "budget": { ids: [5], message: "Found your 2025 budget spreadsheet." },
  "large": { ids: [3, 7, 8], message: "Here are your largest files — a 1.2 GB zip and some media files." },
  "today": { ids: [1, 4, 11], message: "Files modified today: the Q4 report, meeting notes, and an app mockup." },
  "zip": { ids: [3], message: "Found one zip archive — your Hawaii vacation photos." },
  "vacation": { ids: [3], message: "Found your Hawaii vacation zip in Downloads." },
};

const fileIcons = {
  pdf: { icon: "📄", color: "#FF453A", bg: "#FF453A15" },
  doc: { icon: "📝", color: "#007AFF", bg: "#007AFF15" },
  sheet: { icon: "📊", color: "#34C759", bg: "#34C75915" },
  figma: { icon: "🎨", color: "#A855F7", bg: "#A855F715" },
  image: { icon: "🖼️", color: "#FF9F0A", bg: "#FF9F0A15" },
  zip: { icon: "🗜️", color: "#8E8E93", bg: "#8E8E9315" },
  audio: { icon: "🎙️", color: "#30D158", bg: "#30D15815" },
  disk: { icon: "💿", color: "#636366", bg: "#63636615" },
};

const tagColors = {
  work: { bg: "#007AFF20", text: "#007AFF", border: "#007AFF40" },
  personal: { bg: "#FF9F0A20", text: "#FF9F0A", border: "#FF9F0A40" },
  finance: { bg: "#34C75920", text: "#34C759", border: "#34C75940" },
  design: { bg: "#A855F720", text: "#A855F7", border: "#A855F740" },
  legal: { bg: "#FF453A20", text: "#FF453A", border: "#FF453A40" },
};

function getAIResult(query) {
  const q = query.toLowerCase();
  for (const [key, val] of Object.entries(aiResponses)) {
    if (q.includes(key)) return val;
  }
  // fuzzy fallback
  return { ids: mockFiles.slice(0, 4).map(f => f.id), message: `Searching for "${query}" — showing closest matches.` };
}

export default function FinderOverlay() {
  const [query, setQuery] = useState("");
  const [aiQuery, setAiQuery] = useState("");
  const [aiResults, setAiResults] = useState(null);
  const [aiMessage, setAiMessage] = useState("");
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [activeTab, setActiveTab] = useState("all");
  const [sortBy, setSortBy] = useState("modified");
  const [viewMode, setViewMode] = useState("list");
  const [pinnedFiles, setPinnedFiles] = useState(mockFiles.filter(f => f.pinned).map(f => f.id));
  const inputRef = useRef(null);
  const aiInputRef = useRef(null);

  const handleAiSearch = () => {
    if (!aiQuery.trim()) return;
    setIsAiThinking(true);
    setAiResults(null);
    setTimeout(() => {
      const result = getAIResult(aiQuery);
      setAiResults(result.ids);
      setAiMessage(result.message);
      setIsAiThinking(false);
    }, 900);
  };

  const displayFiles = (() => {
    let files = aiResults
      ? mockFiles.filter(f => aiResults.includes(f.id))
      : mockFiles;

    if (query) {
      files = files.filter(f =>
        f.name.toLowerCase().includes(query.toLowerCase()) ||
        f.tags.some(t => t.includes(query.toLowerCase()))
      );
    }

    if (activeTab !== "all") {
      files = files.filter(f => {
        if (activeTab === "recent") return f.modified.startsWith("Today") || f.modified.startsWith("Yesterday");
        if (activeTab === "pinned") return pinnedFiles.includes(f.id);
        if (activeTab === "downloads") return f.path === "~/Downloads";
        return true;
      });
    }

    return files;
  })();

  const togglePin = (id, e) => {
    e.stopPropagation();
    setPinnedFiles(prev => prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]);
  };

  const clearAi = () => {
    setAiResults(null);
    setAiMessage("");
    setAiQuery("");
  };

  return (
    <div style={{
      fontFamily: "'SF Pro Display', -apple-system, BlinkMacSystemFont, sans-serif",
      background: "linear-gradient(135deg, #0f0f14 0%, #13131a 100%)",
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px",
    }}>
      {/* Ambient glow */}
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none",
        background: "radial-gradient(ellipse 60% 40% at 50% 0%, #007AFF18 0%, transparent 70%)",
      }} />

      <div style={{
        width: "100%", maxWidth: "900px",
        background: "rgba(20, 20, 28, 0.92)",
        backdropFilter: "blur(40px)",
        borderRadius: "18px",
        border: "1px solid rgba(255,255,255,0.08)",
        boxShadow: "0 40px 120px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.03) inset",
        overflow: "hidden",
        position: "relative",
      }}>

        {/* Title bar */}
        <div style={{
          display: "flex", alignItems: "center", gap: "8px",
          padding: "14px 18px 12px",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          background: "rgba(255,255,255,0.02)",
        }}>
          <div style={{ display: "flex", gap: "7px", marginRight: "12px" }}>
            {["#FF5F57", "#FEBC2E", "#28C840"].map((c, i) => (
              <div key={i} style={{ width: 12, height: 12, borderRadius: "50%", background: c, opacity: 0.9 }} />
            ))}
          </div>
          <span style={{ fontSize: "13px", fontWeight: 600, color: "rgba(255,255,255,0.7)", letterSpacing: "0.02em" }}>
            Finder+
          </span>
          <span style={{
            marginLeft: "auto", fontSize: "11px", color: "rgba(255,255,255,0.25)",
            fontWeight: 500, letterSpacing: "0.06em", textTransform: "uppercase"
          }}>
            {displayFiles.length} items
          </span>
        </div>

        {/* AI Search */}
        <div style={{
          padding: "16px 18px 14px",
          background: "rgba(0,122,255,0.04)",
          borderBottom: "1px solid rgba(255,255,255,0.05)",
        }}>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <div style={{
              flex: 1, display: "flex", alignItems: "center", gap: "10px",
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(0,122,255,0.3)",
              borderRadius: "10px", padding: "9px 14px",
              boxShadow: "0 0 0 1px rgba(0,122,255,0.1) inset",
            }}>
              <span style={{ fontSize: "15px" }}>✦</span>
              <input
                ref={aiInputRef}
                value={aiQuery}
                onChange={e => setAiQuery(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleAiSearch()}
                placeholder='Ask anything — "find my tax documents" or "photos from last week"'
                style={{
                  flex: 1, background: "none", border: "none", outline: "none",
                  color: "rgba(255,255,255,0.85)", fontSize: "13.5px",
                  fontFamily: "inherit", letterSpacing: "0.01em",
                }}
              />
              {aiQuery && (
                <button onClick={clearAi} style={{
                  background: "none", border: "none", color: "rgba(255,255,255,0.3)",
                  cursor: "pointer", fontSize: "16px", padding: 0, lineHeight: 1,
                }}>×</button>
              )}
            </div>
            <button
              onClick={handleAiSearch}
              disabled={isAiThinking || !aiQuery.trim()}
              style={{
                background: isAiThinking ? "rgba(0,122,255,0.4)" : "rgba(0,122,255,0.9)",
                border: "none", borderRadius: "9px",
                color: "white", fontSize: "12px", fontWeight: 600,
                padding: "9px 16px", cursor: "pointer",
                letterSpacing: "0.03em", transition: "all 0.2s",
                opacity: !aiQuery.trim() ? 0.4 : 1,
              }}
            >
              {isAiThinking ? "..." : "Search"}
            </button>
          </div>

          {aiMessage && !isAiThinking && (
            <div style={{
              marginTop: "10px", display: "flex", alignItems: "center", gap: "8px",
              fontSize: "12px", color: "rgba(0,180,255,0.8)",
            }}>
              <span>✦</span>
              <span>{aiMessage}</span>
              <button onClick={clearAi} style={{
                marginLeft: "auto", background: "none", border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "5px", color: "rgba(255,255,255,0.4)",
                fontSize: "11px", padding: "2px 8px", cursor: "pointer",
              }}>Clear</button>
            </div>
          )}

          {isAiThinking && (
            <div style={{ marginTop: "10px", display: "flex", alignItems: "center", gap: "8px" }}>
              {[0,1,2].map(i => (
                <div key={i} style={{
                  width: 5, height: 5, borderRadius: "50%",
                  background: "rgba(0,122,255,0.7)",
                  animation: `pulse 1s ${i * 0.2}s ease-in-out infinite`,
                }} />
              ))}
              <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.3)" }}>Thinking...</span>
            </div>
          )}
        </div>

        {/* Toolbar */}
        <div style={{
          display: "flex", alignItems: "center", gap: "6px",
          padding: "10px 18px",
          borderBottom: "1px solid rgba(255,255,255,0.05)",
        }}>
          {/* Tabs */}
          <div style={{ display: "flex", gap: "4px", flex: 1 }}>
            {[
              { id: "all", label: "All Files" },
              { id: "recent", label: "Recent" },
              { id: "pinned", label: "Pinned" },
              { id: "downloads", label: "Downloads" },
            ].map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
                background: activeTab === tab.id ? "rgba(255,255,255,0.1)" : "none",
                border: "1px solid " + (activeTab === tab.id ? "rgba(255,255,255,0.15)" : "transparent"),
                borderRadius: "7px", color: activeTab === tab.id ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.4)",
                fontSize: "12px", fontWeight: 500, padding: "5px 11px",
                cursor: "pointer", transition: "all 0.15s",
              }}>{tab.label}</button>
            ))}
          </div>

          {/* Regular search */}
          <div style={{
            display: "flex", alignItems: "center", gap: "7px",
            background: "rgba(255,255,255,0.05)", borderRadius: "8px",
            border: "1px solid rgba(255,255,255,0.08)", padding: "5px 10px",
          }}>
            <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.35)" }}>⌕</span>
            <input
              ref={inputRef}
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Filter..."
              style={{
                background: "none", border: "none", outline: "none",
                color: "rgba(255,255,255,0.7)", fontSize: "12px",
                fontFamily: "inherit", width: "100px",
              }}
            />
          </div>

          {/* View toggle */}
          <div style={{ display: "flex", gap: "2px", background: "rgba(255,255,255,0.05)", borderRadius: "8px", padding: "3px" }}>
            {[["list","☰"],["grid","⊞"]].map(([mode, icon]) => (
              <button key={mode} onClick={() => setViewMode(mode)} style={{
                background: viewMode === mode ? "rgba(255,255,255,0.12)" : "none",
                border: "none", borderRadius: "5px",
                color: viewMode === mode ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.3)",
                fontSize: "13px", padding: "4px 8px", cursor: "pointer",
              }}>{icon}</button>
            ))}
          </div>
        </div>

        {/* File list */}
        <div style={{ display: "flex", height: "420px" }}>
          {/* Main pane */}
          <div style={{ flex: 1, overflowY: "auto", padding: "8px" }}>
            {viewMode === "list" ? (
              <>
                {/* Header */}
                <div style={{
                  display: "grid", gridTemplateColumns: "1fr 80px 80px 110px 36px",
                  padding: "4px 10px 6px", gap: "8px",
                  borderBottom: "1px solid rgba(255,255,255,0.05)",
                  marginBottom: "4px",
                }}>
                  {["Name","Size","Location","Modified",""].map((h, i) => (
                    <span key={i} style={{ fontSize: "11px", color: "rgba(255,255,255,0.25)", fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase" }}>{h}</span>
                  ))}
                </div>

                {displayFiles.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "60px 20px", color: "rgba(255,255,255,0.25)", fontSize: "14px" }}>
                    No files found
                  </div>
                ) : displayFiles.map(file => {
                  const icon = fileIcons[file.type] || fileIcons.doc;
                  const isPinned = pinnedFiles.includes(file.id);
                  const isSelected = selectedFile?.id === file.id;

                  return (
                    <div
                      key={file.id}
                      onClick={() => setSelectedFile(isSelected ? null : file)}
                      style={{
                        display: "grid", gridTemplateColumns: "1fr 80px 80px 110px 36px",
                        alignItems: "center", gap: "8px",
                        padding: "7px 10px", borderRadius: "9px",
                        background: isSelected ? "rgba(0,122,255,0.15)" : "transparent",
                        border: isSelected ? "1px solid rgba(0,122,255,0.25)" : "1px solid transparent",
                        cursor: "pointer", transition: "all 0.12s",
                        marginBottom: "1px",
                      }}
                      onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}
                      onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = "transparent"; }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
                        <div style={{
                          width: 30, height: 30, borderRadius: "8px",
                          background: icon.bg, display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: "14px", flexShrink: 0,
                        }}>{icon.icon}</div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{
                            fontSize: "13px", fontWeight: 500, color: "rgba(255,255,255,0.85)",
                            whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                          }}>{file.name}</div>
                          <div style={{ display: "flex", gap: "4px", marginTop: "2px", flexWrap: "wrap" }}>
                            {file.tags.map(tag => (
                              <span key={tag} style={{
                                fontSize: "10px", fontWeight: 500,
                                padding: "1px 6px", borderRadius: "4px",
                                background: tagColors[tag]?.bg || "rgba(255,255,255,0.08)",
                                color: tagColors[tag]?.text || "rgba(255,255,255,0.5)",
                                border: "1px solid " + (tagColors[tag]?.border || "rgba(255,255,255,0.1)"),
                              }}>{tag}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                      <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.35)" }}>{file.size}</span>
                      <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.25)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{file.path.replace("~/","")}</span>
                      <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)" }}>{file.modified}</span>
                      <button onClick={(e) => togglePin(file.id, e)} style={{
                        background: "none", border: "none", cursor: "pointer",
                        fontSize: "13px", opacity: isPinned ? 1 : 0.2,
                        padding: "2px", transition: "opacity 0.15s",
                        filter: isPinned ? "none" : "grayscale(1)",
                      }} title={isPinned ? "Unpin" : "Pin"}>📌</button>
                    </div>
                  );
                })}
              </>
            ) : (
              /* Grid view */
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: "8px", padding: "4px" }}>
                {displayFiles.map(file => {
                  const icon = fileIcons[file.type] || fileIcons.doc;
                  const isSelected = selectedFile?.id === file.id;
                  return (
                    <div key={file.id} onClick={() => setSelectedFile(isSelected ? null : file)} style={{
                      background: isSelected ? "rgba(0,122,255,0.15)" : "rgba(255,255,255,0.03)",
                      border: "1px solid " + (isSelected ? "rgba(0,122,255,0.3)" : "rgba(255,255,255,0.07)"),
                      borderRadius: "12px", padding: "14px 10px 10px",
                      cursor: "pointer", transition: "all 0.12s", textAlign: "center",
                    }}>
                      <div style={{
                        width: 42, height: 42, borderRadius: "10px", background: icon.bg,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: "20px", margin: "0 auto 8px",
                      }}>{icon.icon}</div>
                      <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.7)", fontWeight: 500, wordBreak: "break-all", lineHeight: 1.3 }}>{file.name}</div>
                      <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.3)", marginTop: "4px" }}>{file.size}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Detail panel */}
          {selectedFile && (() => {
            const icon = fileIcons[selectedFile.type] || fileIcons.doc;
            return (
              <div style={{
                width: "220px", borderLeft: "1px solid rgba(255,255,255,0.06)",
                padding: "20px 16px", display: "flex", flexDirection: "column", gap: "16px",
                background: "rgba(255,255,255,0.01)",
              }}>
                <div style={{ textAlign: "center" }}>
                  <div style={{
                    width: 56, height: 56, borderRadius: "14px", background: icon.bg,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: "26px", margin: "0 auto 12px",
                    boxShadow: `0 0 20px ${icon.color}20`,
                  }}>{icon.icon}</div>
                  <div style={{ fontSize: "13px", fontWeight: 600, color: "rgba(255,255,255,0.85)", lineHeight: 1.3, wordBreak: "break-word" }}>
                    {selectedFile.name}
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {[
                    ["Size", selectedFile.size],
                    ["Location", selectedFile.path],
                    ["Modified", selectedFile.modified],
                  ].map(([label, val]) => (
                    <div key={label}>
                      <div style={{ fontSize: "10px", fontWeight: 600, color: "rgba(255,255,255,0.25)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "2px" }}>{label}</div>
                      <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.6)" }}>{val}</div>
                    </div>
                  ))}

                  {selectedFile.tags.length > 0 && (
                    <div>
                      <div style={{ fontSize: "10px", fontWeight: 600, color: "rgba(255,255,255,0.25)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "5px" }}>Tags</div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                        {selectedFile.tags.map(tag => (
                          <span key={tag} style={{
                            fontSize: "11px", fontWeight: 500, padding: "2px 8px", borderRadius: "5px",
                            background: tagColors[tag]?.bg || "rgba(255,255,255,0.08)",
                            color: tagColors[tag]?.text || "rgba(255,255,255,0.5)",
                            border: "1px solid " + (tagColors[tag]?.border || "rgba(255,255,255,0.1)"),
                          }}>{tag}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "6px" }}>
                  {[
                    { icon: "↗", label: "Open in Finder", color: "#007AFF" },
                    { icon: "⎘", label: "Copy Path", color: "rgba(255,255,255,0.5)" },
                    { icon: "✦", label: "AI Summarize", color: "#A855F7" },
                  ].map(action => (
                    <button key={action.label} style={{
                      display: "flex", alignItems: "center", gap: "8px",
                      background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
                      borderRadius: "8px", color: action.color, fontSize: "12px",
                      fontWeight: 500, padding: "7px 10px", cursor: "pointer",
                      fontFamily: "inherit", transition: "all 0.15s",
                    }}>
                      <span>{action.icon}</span> {action.label}
                    </button>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>

        {/* Status bar */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "8px 18px",
          borderTop: "1px solid rgba(255,255,255,0.05)",
          background: "rgba(0,0,0,0.2)",
        }}>
          <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.2)" }}>
            {aiResults ? `✦ AI filtered · ${displayFiles.length} results` : `${displayFiles.length} files`}
          </span>
          <div style={{ display: "flex", gap: "12px" }}>
            {["⌘K AI Search", "⌘F Filter", "Space Preview"].map(s => (
              <span key={s} style={{ fontSize: "10px", color: "rgba(255,255,255,0.18)" }}>{s}</span>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.3; transform: scale(0.85); }
          50% { opacity: 1; transform: scale(1); }
        }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 3px; }
      `}</style>
    </div>
  );
}
