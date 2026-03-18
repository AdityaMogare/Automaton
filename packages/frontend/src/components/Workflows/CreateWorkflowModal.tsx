import React, { useState, useEffect } from 'react';
import { Modal } from '../UI/Modal';
import { Button } from '../UI/Button';
import { Input } from '../UI/Input';

interface CreateWorkflowModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: { name: string; description?: string }) => void;
  loading?: boolean;
}

export function CreateWorkflowModal({
  open,
  onClose,
  onSubmit,
  loading = false,
}: CreateWorkflowModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (!open) {
      setName('');
      setDescription('');
    }
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ name: name || 'New Workflow', description: description || '' });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New workflow"
      description="Create a workflow to automate your processes."
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          label="Name"
          placeholder="e.g. Onboarding sequence"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoFocus
        />
        <Input
          label="Description (optional)"
          placeholder="What does this workflow do?"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={loading}>
            Create workflow
          </Button>
        </div>
      </form>
    </Modal>
  );
}
