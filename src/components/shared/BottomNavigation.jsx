/**
 * BottomNavigation Component - Navigation bar for main tabs
 */
import { MessageSquare, FileText, Settings } from 'lucide-react';
import { cn } from '../../utils/cn';
import { TABS } from '../../utils/constants';

export function BottomNavigation({ currentTab, onTabChange }) {
  const tabs = [
    { id: TABS.CHATS, label: 'Chats', icon: MessageSquare },
    { id: TABS.FILES, label: 'Files', icon: FileText },
    { id: TABS.SETTINGS, label: 'Settings', icon: Settings }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 z-40">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex justify-around items-center h-16">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = currentTab === tab.id;
            
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={cn(
                  'flex flex-col items-center justify-center space-y-1 px-4 py-2 rounded-lg transition-colors',
                  'hover:bg-gray-100 dark:hover:bg-gray-700',
                  isActive
                    ? 'text-whatsapp-green'
                    : 'text-gray-500 dark:text-gray-400'
                )}
              >
                <Icon className={cn(
                  'w-6 h-6',
                  isActive ? 'fill-current' : ''
                )} />
                <span className="text-xs font-medium">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

export default BottomNavigation;
