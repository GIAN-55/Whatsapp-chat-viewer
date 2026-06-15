/**
 * AboutSection Component - App version and information
 */
import Card from '../shared/Card';
import { CardHeader, CardContent } from '../shared/Card';
import { Info } from 'lucide-react';
import { APP_VERSION } from '../../utils/constants';

export function AboutSection() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center space-x-2">
          <Info className="w-5 h-5 text-whatsapp-green" />
          <h3 className="font-semibold text-gray-900 dark:text-white">
            About
          </h3>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-300">Version:</span>
            <span className="text-gray-900 dark:text-white font-medium">
              {APP_VERSION}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-300">Build:</span>
            <span className="text-gray-900 dark:text-white font-medium">
              React + Vite
            </span>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
            WhatsApp Viewer - A local application to view WhatsApp chat exports
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export default AboutSection;
