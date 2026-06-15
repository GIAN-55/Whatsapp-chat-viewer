/**
 * Import Progress Component - Displays import progress with stage indicators
 */
import { Check, Loader2, FileText, Archive, Search, Image, Layers } from 'lucide-react';
import { cn } from '../../utils/cn';

const STAGES = {
  reading: { icon: FileText, label: 'Reading file' },
  analyzing: { icon: Search, label: 'Analyzing content' },
  indexing_messages: { icon: FileText, label: 'Indexing messages' },
  indexing_multimedia: { icon: Image, label: 'Indexing multimedia' },
  generating_views: { icon: Layers, label: 'Generating views' },
  complete: { icon: Check, label: 'Complete' },
  error: { icon: null, label: 'Error' }
};

const STAGE_ORDER = [
  'reading',
  'analyzing',
  'indexing_messages',
  'indexing_multimedia',
  'generating_views',
  'complete'
];

export function ImportProgress({ progress, error }) {
  const { stage, percentage, message, processed, total } = progress;
  
  const getCurrentStageIndex = () => {
    return STAGE_ORDER.indexOf(stage);
  };
  
  const isStageComplete = (stageName) => {
    const currentIndex = getCurrentStageIndex();
    const stageIndex = STAGE_ORDER.indexOf(stageName);
    return stageIndex < currentIndex || (stage === 'complete' && stageIndex <= currentIndex);
  };
  
  const isStageActive = (stageName) => {
    return stage === stageName;
  };
  
  const isStagePending = (stageName) => {
    const currentIndex = getCurrentStageIndex();
    const stageIndex = STAGE_ORDER.indexOf(stageName);
    return stageIndex > currentIndex;
  };

  return (
    <div className="space-y-4">
      {/* Progress Bar */}
      <div className="relative">
        <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className={cn(
              "h-full transition-all duration-300 ease-out",
              stage === 'error' ? "bg-red-500" : "bg-blue-500"
            )}
            style={{ width: `${percentage}%` }}
          />
        </div>
        <div className="mt-2 flex justify-between text-sm">
          <span className="text-gray-600 dark:text-gray-400">
            {message || STAGES[stage]?.label || stage}
          </span>
          <span className="text-gray-900 dark:text-white font-medium">
            {percentage}%
          </span>
        </div>
      </div>

      {/* Processed Count */}
      {processed !== undefined && total !== undefined && (
        <div className="text-sm text-gray-500 dark:text-gray-400 text-center">
          {processed.toLocaleString()} / {total.toLocaleString()} items processed
        </div>
      )}

      {/* Stage Indicators */}
      <div className="space-y-2">
        {STAGE_ORDER.slice(0, -1).map((stageName) => {
          const StageIcon = STAGES[stageName].icon;
          const isComplete = isStageComplete(stageName);
          const isActive = isStageActive(stageName);
          const isPending = isStagePending(stageName);

          return (
            <div
              key={stageName}
              className={cn(
                "flex items-center space-x-3 text-sm",
                isComplete ? "text-green-600 dark:text-green-400" : "",
                isActive ? "text-blue-600 dark:text-blue-400" : "",
                isPending ? "text-gray-400 dark:text-gray-500" : ""
              )}
            >
              <div className="relative">
                {isComplete ? (
                  <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center">
                    <Check className="w-3 h-3 text-white" />
                  </div>
                ) : isActive ? (
                  <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center">
                    <Loader2 className="w-3 h-3 text-white animate-spin" />
                  </div>
                ) : (
                  <div className="w-5 h-5 rounded-full border-2 border-gray-300 dark:border-gray-600" />
                )}
              </div>
              <span className="flex items-center space-x-2">
                {StageIcon && <StageIcon className="w-4 h-4" />}
                <span>{STAGES[stageName].label}</span>
              </span>
            </div>
          );
        })}
      </div>

      {/* Error Display */}
      {error && (
        <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        </div>
      )}

      {/* Complete Message */}
      {stage === 'complete' && !error && (
        <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
          <p className="text-sm text-green-600 dark:text-green-400">
            Import completed successfully!
          </p>
        </div>
      )}
    </div>
  );
}

export default ImportProgress;
