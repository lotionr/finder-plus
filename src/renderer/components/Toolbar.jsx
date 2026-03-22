// TODO: Implement toolbar with tabs (All Files, Recent, Pinned, Downloads)
// and view toggle (list/grid)
export default function Toolbar({ activeTab, onTabChange, view, onViewChange }) {
  const tabs = ['All Files', 'Recent', 'Pinned', 'Downloads'];
  return (
    <div className="toolbar">
      {tabs.map(tab => (
        <button key={tab} onClick={() => onTabChange?.(tab)}>
          {tab}
        </button>
      ))}
    </div>
  );
}
