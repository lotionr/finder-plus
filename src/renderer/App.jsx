import { useState } from 'react';
import TitleBar from './components/TitleBar';
import AISearchBar from './components/AISearchBar';
import Toolbar from './components/Toolbar';
import FileList from './components/FileList';
import DetailPanel from './components/DetailPanel';
import StatusBar from './components/StatusBar';

// TODO: Replace with real file data from IPC
const MOCK_FILES = [];

export default function App() {
  const [activeTab, setActiveTab] = useState('All Files');
  const [view, setView] = useState('list');
  const [selectedFile, setSelectedFile] = useState(null);

  return (
    <div style={{ fontFamily: 'system-ui', padding: '1rem', color: '#fff', background: '#1c1c1e', minHeight: '100vh' }}>
      <TitleBar />
      <h1 style={{ fontSize: '1.2rem', margin: '0.5rem 0' }}>Finder+ <span style={{ opacity: 0.4, fontSize: '0.8rem' }}>loading...</span></h1>
      <AISearchBar />
      <Toolbar activeTab={activeTab} onTabChange={setActiveTab} view={view} onViewChange={setView} />
      <FileList files={MOCK_FILES} onFileClick={setSelectedFile} />
      {selectedFile && <DetailPanel file={selectedFile} onClose={() => setSelectedFile(null)} />}
      <StatusBar fileCount={MOCK_FILES.length} />
    </div>
  );
}
