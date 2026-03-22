// F032 — status bar
export default function StatusBar({ fileCount = 0, aiActive = false }) {
  return (
    <div className="status-bar">
      {aiActive
        ? <><span style={{ color: 'rgba(100,160,255,0.7)' }}>✦ AI filtered</span><span>·</span><span>{fileCount} results</span></>
        : <span>{fileCount} files</span>
      }
    </div>
  );
}
