/**
 * AddChatButton Component - Floating action button to add new chat
 */
import { Plus } from 'lucide-react';
import Button from '../shared/Button';

export function AddChatButton({ onClick, className }) {
  return (
    <Button
      variant="primary"
      size="icon"
      onClick={onClick}
      className={className}
    >
      <Plus className="w-6 h-6" />
    </Button>
  );
}

export default AddChatButton;
