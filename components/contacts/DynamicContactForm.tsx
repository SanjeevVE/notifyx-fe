'use client';

import React, { useState, useEffect } from 'react';
import { Input } from '../ui/Input';
import { contactFieldsApi } from '../../lib/api';
import type { ContactField, Contact, ContactCreate, ContactUpdate } from '../../types/contacts';

interface DynamicContactFormProps {
  contact?: Contact | null;
  onSubmit: (data: ContactCreate | ContactUpdate) => void;
  isLoading?: boolean;
}

export const DynamicContactForm: React.FC<DynamicContactFormProps> = ({
  contact,
  onSubmit,
  isLoading = false,
}) => {
  const [fields, setFields] = useState<ContactField[]>([]);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loadingFields, setLoadingFields] = useState(true);

  // Load fields on mount
  useEffect(() => {
    loadFields();
  }, []);

  // Populate form data when contact or fields change
  useEffect(() => {
    if (fields.length > 0) {
      const initialData: Record<string, any> = {};

      // Set system field values from contact
      if (contact) {
        fields.forEach((field) => {
          if (field.is_system_field) {
            const value = contact[field.field_key as keyof Contact];
            initialData[field.field_key] = value ?? '';
          }
        });

        // Set custom field values
        if (contact.custom_fields) {
          Object.entries(contact.custom_fields).forEach(([key, value]) => {
            initialData[`custom.${key}`] = value ?? '';
          });
        }
      } else {
        // Set default values for new contact
        fields.forEach((field) => {
          if (field.default_value) {
            const key = field.is_system_field ? field.field_key : `custom.${field.field_key}`;
            initialData[key] = field.default_value;
          }
        });
      }

      setFormData(initialData);
    }
  }, [contact, fields]);

  const loadFields = async () => {
    try {
      const response = await contactFieldsApi.getAll();
      setFields(response.items || []);
    } catch (err) {
      console.error('Failed to load fields:', err);
    } finally {
      setLoadingFields(false);
    }
  };

  const handleChange = (fieldKey: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [fieldKey]: value,
    }));

    // Clear error when field is changed
    if (errors[fieldKey]) {
      setErrors((prev) => {
        const updated = { ...prev };
        delete updated[fieldKey];
        return updated;
      });
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    fields.forEach((field) => {
      const key = field.is_system_field ? field.field_key : `custom.${field.field_key}`;
      const value = formData[key];

      // Required field validation
      if (field.is_required && (!value || (typeof value === 'string' && !value.trim()))) {
        newErrors[key] = `${field.display_name} is required`;
      }

      // Type-specific validation
      if (value) {
        if (field.field_type === 'number' && isNaN(Number(value))) {
          newErrors[key] = `${field.display_name} must be a number`;
        }

        if (field.field_key === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          newErrors[key] = 'Please enter a valid email address';
        }
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    // Separate system fields and custom fields
    const standardFields: Record<string, any> = {};
    const customFields: Record<string, any> = {};

    Object.entries(formData).forEach(([key, value]) => {
      if (value === '' || value === null || value === undefined) {
        return; // Skip empty values
      }

      if (key.startsWith('custom.')) {
        const customKey = key.replace('custom.', '');
        customFields[customKey] = value;
      } else {
        standardFields[key] = value;
      }
    });

    const submitData: ContactCreate | ContactUpdate = {
      ...standardFields,
      custom_fields: Object.keys(customFields).length > 0 ? customFields : undefined,
    };

    onSubmit(submitData);
  };

  const renderField = (field: ContactField) => {
    const key = field.is_system_field ? field.field_key : `custom.${field.field_key}`;
    const value = formData[key] ?? '';
    const error = errors[key];

    switch (field.field_type) {
      case 'text':
        return (
          <div key={key} className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {field.display_name}
              {field.is_required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <Input
              type={field.field_key === 'email' ? 'email' : 'text'}
              value={value}
              onChange={(e) => handleChange(key, e.target.value)}
              placeholder={field.description || `Enter ${field.display_name.toLowerCase()}`}
              error={error}
            />
          </div>
        );

      case 'number':
        return (
          <div key={key} className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {field.display_name}
              {field.is_required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <Input
              type="number"
              value={value}
              onChange={(e) => handleChange(key, e.target.value)}
              placeholder={field.description || `Enter ${field.display_name.toLowerCase()}`}
              error={error}
            />
          </div>
        );

      case 'date':
        return (
          <div key={key} className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {field.display_name}
              {field.is_required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <Input
              type="date"
              value={value ? value.split('T')[0] : ''}
              onChange={(e) => handleChange(key, e.target.value)}
              error={error}
            />
          </div>
        );

      case 'boolean':
        return (
          <div key={key} className="mb-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={value === true || value === 'true'}
                onChange={(e) => handleChange(key, e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">
                {field.display_name}
                {field.is_required && <span className="text-red-500 ml-1">*</span>}
              </span>
            </label>
            {field.description && (
              <p className="mt-1 text-xs text-gray-500">{field.description}</p>
            )}
            {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
          </div>
        );

      case 'select':
        return (
          <div key={key} className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {field.display_name}
              {field.is_required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <select
              value={value}
              onChange={(e) => handleChange(key, e.target.value)}
              className={`block w-full rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm ${
                error ? 'border-red-300' : 'border-gray-300'
              }`}
            >
              <option value="">Select {field.display_name.toLowerCase()}</option>
              {field.options?.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
          </div>
        );

      case 'multi_select':
        const selectedValues = Array.isArray(value)
          ? value
          : typeof value === 'string'
          ? value.split(',').filter(Boolean)
          : [];

        return (
          <div key={key} className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {field.display_name}
              {field.is_required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <div className="space-y-2">
              {field.options?.map((option) => (
                <label key={option.value} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={selectedValues.includes(option.value)}
                    onChange={(e) => {
                      const newValues = e.target.checked
                        ? [...selectedValues, option.value]
                        : selectedValues.filter((v) => v !== option.value);
                      handleChange(key, newValues);
                    }}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-700">{option.label}</span>
                </label>
              ))}
            </div>
            {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
          </div>
        );

      default:
        return null;
    }
  };

  if (loadingFields) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  // Group fields: system fields first, then custom fields
  const systemFields = fields.filter((f) => f.is_system_field).sort((a, b) => a.display_order - b.display_order);
  const customFields = fields.filter((f) => !f.is_system_field).sort((a, b) => a.display_order - b.display_order);

  return (
    <form onSubmit={handleSubmit}>
      {/* System Fields */}
      {systemFields.length > 0 && (
        <div className="mb-6">
          {systemFields.map(renderField)}
        </div>
      )}

      {/* Custom Fields */}
      {customFields.length > 0 && (
        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-900 mb-3 pb-2 border-b">
            Additional Information
          </h4>
          {customFields.map(renderField)}
        </div>
      )}

      {/* Submit Button */}
      <div className="flex justify-end pt-4 border-t">
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <svg
                className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Saving...
            </>
          ) : (
            contact ? 'Update Contact' : 'Create Contact'
          )}
        </button>
      </div>
    </form>
  );
};
