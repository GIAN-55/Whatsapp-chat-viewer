import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import useSettingsStore from './store/useSettingsStore';
import ChatsPage from './pages/ChatsPage';
import ConversationPage from './pages/ConversationPage';
import FilesPage from './pages/FilesPage';
import SettingsPage from './pages/SettingsPage';
import ChatAttachmentsPage from './pages/ChatAttachmentsPage';
import './index.css';

function App() {
  const { theme, appThemeColor } = useSettingsStore();

  // Apply theme to document only when theme changes
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Apply app theme color as CSS variable
  useEffect(() => {
    document.documentElement.style.setProperty('--app-theme-color', appThemeColor);
  }, [appThemeColor]);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<ChatsPage />} />
        <Route path="/conversation/:chatId" element={<ConversationPage />} />
        <Route path="/conversation/:chatId/attachments" element={<ChatAttachmentsPage />} />
        <Route path="/files" element={<FilesPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Routes>
    </Router>
  );
}

export default App;
