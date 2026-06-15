/**
 * DateSearchModal Component - Modal for searching messages by date
 */
import { useState, useEffect } from 'react';
import Modal from '../shared/Modal';
import Button from '../shared/Button';
import Input from '../shared/Input';
import { cn } from '../../utils/cn';

export function DateSearchModal({ isOpen, onClose, onSearch, minDate, maxDate, className }) {
  const [selectedDate, setSelectedDate] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSelectedDate(minDate || '');
    }
  }, [isOpen, minDate]);

  const handleSearch = (e) => {
    e.preventDefault();
    onSearch({ date: selectedDate });
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Search by Date" className={className}>
      <form onSubmit={handleSearch} className="space-y-4">
        {/* Reference text */}
        <div className="text-sm text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 p-3 rounded-lg">
          <p>Chat date range:</p>
          <p className="font-medium">
            {formatDate(minDate)} - {formatDate(maxDate)}
          </p>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Select Date
          </label>
          <Input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            min={minDate}
            max={maxDate}
            className="w-full"
          />
        </div>
        
        <div className="flex justify-end pt-4">
          <Button type="submit">
            Go to Date
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default DateSearchModal;
