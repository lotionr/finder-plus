// F009/F010 — tabs and view toggle
export default function Toolbar({ activeTab, onTabChange, view, onViewChange, quickFilter, onQuickFilterChange, filterRef }) {
  const tabs = ['All Files', 'Recent', 'Pinned', 'Downloads'];

  return (
    <>
      <div className="toolbar">
        {tabs.map((tab) => (
          <button
            key={tab}
            className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
            onClick={() => onTabChange?.(tab)}
          >
            {tab}
          </button>
        ))}
        <div className="toolbar-spacer" />
        {/* F010 — view toggle */}
        <button
          className={`view-btn ${view === 'list' ? 'active' : ''}`}
          onClick={() => onViewChange('list')}
          title="List view"
        >
          ☰
        </button>
        <button
          className={`view-btn ${view === 'grid' ? 'active' : ''}`}
          onClick={() => onViewChange('grid')}
          title="Grid view"
        >
          ⊞
        </button>
      </div>
      {/* F015 — quick filter */}
      <div className="quick-filter-bar">
        <input
          ref={filterRef}
          className="quick-filter-input"
          type="text"
          value={quickFilter}
          onChange={(e) => onQuickFilterChange(e.target.value)}
          placeholder="Filter by name or tag..."
        />
      </div>
    </>
  );
}
