/**
 * SettingsPage Component - Page for app settings
 */
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useSettingsStore from '../store/useSettingsStore';
import useUIStore from '../store/useUIStore';
import ThemeToggle from '../components/settings/ThemeToggle';
import ColorPalettePicker from '../components/settings/ColorPalettePicker';
import AboutSection from '../components/settings/AboutSection';
import BottomNavigation from '../components/shared/BottomNavigation';
import Card from '../components/shared/Card';
import { CardHeader, CardContent } from '../components/shared/Card';
import { TABS } from '../utils/constants';

export default function SettingsPage() {
  const navigate = useNavigate();
  const { theme, chatBackgroundColor, appThemeColor, setChatBackgroundColor, setAppThemeColor, toggleTheme } = useSettingsStore();
  const { currentTab, setTab } = useUIStore();

  useEffect(() => {
    setTab(TABS.SETTINGS);
  }, []);

  const handleThemeToggle = () => {
    toggleTheme();
  };

  const handleChatColorChange = (color) => {
    setChatBackgroundColor(color);
  };

  const handleAppThemeColorChange = (color) => {
    setAppThemeColor(color);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-16">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center space-x-3">
            <img src="/logo.jpg" alt="Logo" className="w-8 h-8 rounded" />
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Settings
            </h1>
          </div>
        </div>
      </div>

      {/* Settings Content */}
      <div className="max-w-4xl mx-auto px-4 py-4 space-y-4">
        {/* Appearance */}
        <Card>
          <CardHeader>
            <h3 className="font-semibold text-gray-900 dark:text-white">
              Appearance
            </h3>
          </CardHeader>
          <CardContent className="space-y-4">
            <ThemeToggle
              isDark={theme === 'dark'}
              onToggle={handleThemeToggle}
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Chat Background Color
              </label>
              <ColorPalettePicker
                currentColor={chatBackgroundColor}
                onChange={handleChatColorChange}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                App Theme Color
              </label>
              <ColorPalettePicker
                currentColor={appThemeColor}
                onChange={handleAppThemeColorChange}
                type="app"
              />
            </div>
          </CardContent>
        </Card>

        {/* About */}
        <AboutSection />
      </div>

      {/* Bottom Navigation */}
      <BottomNavigation
        currentTab={currentTab}
        onTabChange={(tab) => {
          if (tab === TABS.CHATS) {
            navigate('/');
          } else if (tab === TABS.FILES) {
            navigate('/files');
          }
        }}
      />
    </div>
  );
}
