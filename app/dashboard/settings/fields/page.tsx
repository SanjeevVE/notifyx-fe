'use client';

import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHeadCell, TableCell } from '@/components/ui/Table';
import { Modal } from '@/components/ui/Modal';
import { contactFieldsApi } from '@/lib/api';
import type { ContactField, ContactFieldCreate, ContactFieldUpdate, FieldType, FieldOption } from '@/types/contacts';

const FIELD_TYPE_LABELS: Record<FieldType, string> = {
  text: 'Text',
  number: 'Number',
  date: 'Date',
  boolean: 'Yes/No',
  select: 'Single Select',
  multi_select: 'Multi Select',
};

export default function FieldsSettingsPage() {
  const [fields, setFields] = useState<ContactField[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  // Modal state
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedField, setSelectedField] = useState<ContactField | null>(null);

  // Form state
  const [formData, setFormData] = useState<Partial<ContactFieldCreate>>({
    display_name: '',
    field_key: '',
    field_type: 'text',
    description: '',
    is_required: false,
    is_unique: false,
    default_value: '',
    options: [],
  });
  const [optionInput, setOptionInput] = useState({ value: '', label: '' });

  useEffect(() => {
    loadFields();
  }, []);

  const loadFields = async () => {
    try {
      setLoading(true);
      const response = await contactFieldsApi.getAll();
      setFields(response.items || []);
    } catch (error) {
      console.error('Failed to load fields:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      display_name: '',
      field_key: '',
      field_type: 'text',
      description: '',
      is_required: false,
      is_unique: false,
      default_value: '',
      options: [],
    });
    setOptionInput({ value: '', label: '' });
  };

  const handleCreateClick = () => {
    resetForm();
    setCreateModalOpen(true);
  };

  const handleEditClick = (field: ContactField) => {
    setSelectedField(field);
    setFormData({
      display_name: field.display_name,
      description: field.description || '',
      is_required: field.is_required,
      default_value: field.default_value || '',
      options: field.options || [],
    });
    setEditModalOpen(true);
  };

  const handleDeleteClick = (field: ContactField) => {
    setSelectedField(field);
    setDeleteModalOpen(true);
  };

  const handleCreateField = async () => {
    if (!formData.display_name) {
      alert('Display name is required');
      return;
    }

    try {
      setProcessing(true);
      await contactFieldsApi.create(formData as ContactFieldCreate);
      setCreateModalOpen(false);
      resetForm();
      loadFields();
    } catch (error: any) {
      console.error('Failed to create field:', error);
      alert(error.response?.data?.detail || 'Failed to create field');
    } finally {
      setProcessing(false);
    }
  };

  const handleUpdateField = async () => {
    if (!selectedField) return;

    try {
      setProcessing(true);
      const updateData: ContactFieldUpdate = {
        display_name: formData.display_name,
        description: formData.description,
        is_required: formData.is_required,
        default_value: formData.default_value,
        options: formData.options,
      };
      await contactFieldsApi.update(selectedField.id, updateData);
      setEditModalOpen(false);
      setSelectedField(null);
      loadFields();
    } catch (error: any) {
      console.error('Failed to update field:', error);
      alert(error.response?.data?.detail || 'Failed to update field');
    } finally {
      setProcessing(false);
    }
  };

  const handleDeleteField = async () => {
    if (!selectedField) return;

    try {
      setProcessing(true);
      await contactFieldsApi.delete(selectedField.id);
      setDeleteModalOpen(false);
      setSelectedField(null);
      loadFields();
    } catch (error: any) {
      console.error('Failed to delete field:', error);
      alert(error.response?.data?.detail || 'Failed to delete field');
    } finally {
      setProcessing(false);
    }
  };

  const addOption = () => {
    if (!optionInput.value || !optionInput.label) return;

    setFormData((prev) => ({
      ...prev,
      options: [...(prev.options || []), { ...optionInput }],
    }));
    setOptionInput({ value: '', label: '' });
  };

  const removeOption = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      options: (prev.options || []).filter((_, i) => i !== index),
    }));
  };

  const systemFields = fields.filter((f) => f.is_system_field);
  const customFields = fields.filter((f) => !f.is_system_field);

  return (
    <DashboardLayout title="Contact Fields">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Contact Fields</h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage contact fields for your organization. Custom fields are stored in a flexible JSON structure.
            </p>
          </div>
          <Button onClick={handleCreateClick}>Add Custom Field</Button>
        </div>

        {/* System Fields */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-gray-900">System Fields</h2>
            <p className="text-sm text-gray-500">
              Built-in fields that cannot be deleted. These map to dedicated database columns.
            </p>
          </CardHeader>
          <CardBody>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHeadCell>Field Name</TableHeadCell>
                  <TableHeadCell>Key</TableHeadCell>
                  <TableHeadCell>Type</TableHeadCell>
                  <TableHeadCell>Required</TableHeadCell>
                  <TableHeadCell>Actions</TableHeadCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {systemFields.map((field) => (
                  <TableRow key={field.id}>
                    <TableCell className="font-medium">{field.display_name}</TableCell>
                    <TableCell>
                      <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                        {field.field_key}
                      </code>
                    </TableCell>
                    <TableCell>{FIELD_TYPE_LABELS[field.field_type]}</TableCell>
                    <TableCell>
                      {field.is_required ? (
                        <Badge variant="success">Required</Badge>
                      ) : (
                        <Badge variant="gray">Optional</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <button
                        onClick={() => handleEditClick(field)}
                        className="text-blue-600 hover:text-blue-800 text-sm"
                      >
                        Edit
                      </button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardBody>
        </Card>

        {/* Custom Fields */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-gray-900">Custom Fields</h2>
            <p className="text-sm text-gray-500">
              User-defined fields stored in the contact's custom_fields JSON column.
            </p>
          </CardHeader>
          <CardBody>
            {customFields.length === 0 ? (
              <div className="text-center py-8">
                <svg
                  className="mx-auto h-12 w-12 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
                <h3 className="mt-2 text-sm font-medium text-gray-900">No custom fields</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Create a custom field to store additional contact information.
                </p>
                <div className="mt-4">
                  <Button onClick={handleCreateClick} variant="secondary">
                    Add Custom Field
                  </Button>
                </div>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHeadCell>Field Name</TableHeadCell>
                    <TableHeadCell>Key</TableHeadCell>
                    <TableHeadCell>Type</TableHeadCell>
                    <TableHeadCell>Required</TableHeadCell>
                    <TableHeadCell>Usage</TableHeadCell>
                    <TableHeadCell>Actions</TableHeadCell>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customFields.map((field) => (
                    <TableRow key={field.id}>
                      <TableCell className="font-medium">{field.display_name}</TableCell>
                      <TableCell>
                        <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                          {field.field_key}
                        </code>
                      </TableCell>
                      <TableCell>{FIELD_TYPE_LABELS[field.field_type]}</TableCell>
                      <TableCell>
                        {field.is_required ? (
                          <Badge variant="success">Required</Badge>
                        ) : (
                          <Badge variant="gray">Optional</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <span className="text-gray-500">{field.usage_count} contacts</span>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEditClick(field)}
                            className="text-blue-600 hover:text-blue-800 text-sm"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteClick(field)}
                            className={`text-sm ${
                              field.usage_count > 0
                                ? 'text-gray-400 cursor-not-allowed'
                                : 'text-red-600 hover:text-red-800'
                            }`}
                            disabled={field.usage_count > 0}
                            title={
                              field.usage_count > 0
                                ? 'Cannot delete field in use'
                                : 'Delete field'
                            }
                          >
                            Delete
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardBody>
        </Card>

        {/* Create Modal */}
        <Modal
          isOpen={createModalOpen}
          onClose={() => setCreateModalOpen(false)}
          title="Create Custom Field"
          size="md"
        >
          <div className="space-y-4">
            <Input
              label="Display Name"
              value={formData.display_name || ''}
              onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
              placeholder="e.g., Job Title"
              required
            />

            <Input
              label="Field Key (optional)"
              value={formData.field_key || ''}
              onChange={(e) => setFormData({ ...formData, field_key: e.target.value })}
              placeholder="Auto-generated from display name"
              description="Lowercase letters, numbers, and underscores only"
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Field Type
              </label>
              <select
                value={formData.field_type || 'text'}
                onChange={(e) =>
                  setFormData({ ...formData, field_type: e.target.value as FieldType })
                }
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
              >
                {Object.entries(FIELD_TYPE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Description (optional)"
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Help text for this field"
            />

            <div className="flex items-center space-x-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.is_required || false}
                  onChange={(e) => setFormData({ ...formData, is_required: e.target.checked })}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <span className="ml-2 text-sm text-gray-700">Required</span>
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.is_unique || false}
                  onChange={(e) => setFormData({ ...formData, is_unique: e.target.checked })}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <span className="ml-2 text-sm text-gray-700">Unique</span>
              </label>
            </div>

            {/* Options for select/multi_select */}
            {(formData.field_type === 'select' || formData.field_type === 'multi_select') && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Options
                </label>
                <div className="space-y-2 mb-2">
                  {(formData.options || []).map((opt, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded"
                    >
                      <span className="text-sm">
                        {opt.label} ({opt.value})
                      </span>
                      <button
                        onClick={() => removeOption(index)}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex space-x-2">
                  <Input
                    placeholder="Value"
                    value={optionInput.value}
                    onChange={(e) =>
                      setOptionInput({ ...optionInput, value: e.target.value })
                    }
                  />
                  <Input
                    placeholder="Label"
                    value={optionInput.label}
                    onChange={(e) =>
                      setOptionInput({ ...optionInput, label: e.target.value })
                    }
                  />
                  <Button onClick={addOption} variant="secondary">
                    Add
                  </Button>
                </div>
              </div>
            )}

            <div className="flex justify-end space-x-3 pt-4 border-t">
              <Button variant="secondary" onClick={() => setCreateModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateField} loading={processing}>
                Create Field
              </Button>
            </div>
          </div>
        </Modal>

        {/* Edit Modal */}
        <Modal
          isOpen={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          title={`Edit ${selectedField?.display_name || 'Field'}`}
          size="md"
        >
          <div className="space-y-4">
            <Input
              label="Display Name"
              value={formData.display_name || ''}
              onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
              required
            />

            <Input
              label="Description"
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />

            {!selectedField?.is_system_field && (
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.is_required || false}
                  onChange={(e) => setFormData({ ...formData, is_required: e.target.checked })}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <span className="ml-2 text-sm text-gray-700">Required</span>
              </label>
            )}

            {selectedField?.is_system_field && (
              <p className="text-sm text-amber-600 bg-amber-50 p-3 rounded">
                System fields have limited editing options. Only display name and description can be changed.
              </p>
            )}

            <div className="flex justify-end space-x-3 pt-4 border-t">
              <Button variant="secondary" onClick={() => setEditModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleUpdateField} loading={processing}>
                Save Changes
              </Button>
            </div>
          </div>
        </Modal>

        {/* Delete Modal */}
        <Modal
          isOpen={deleteModalOpen}
          onClose={() => setDeleteModalOpen(false)}
          title="Delete Field"
          size="sm"
        >
          <div className="space-y-4">
            <p className="text-gray-600">
              Are you sure you want to delete the field "{selectedField?.display_name}"?
            </p>
            <p className="text-sm text-red-600">
              This action cannot be undone. Any data stored in this field will be lost.
            </p>

            <div className="flex justify-end space-x-3 pt-4 border-t">
              <Button variant="secondary" onClick={() => setDeleteModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={handleDeleteField} loading={processing}>
                Delete Field
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </DashboardLayout>
  );
}
