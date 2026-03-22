// TODO: Implement status bar showing file count and AI filter state
export default function StatusBar({ fileCount = 0, aiActive = false }) {
  return (
    <div className="status-bar">
      {aiActive ? `✦ AI filtered · ${fileCount} results` : `${fileCount} files`}
    </div>
  );
}
