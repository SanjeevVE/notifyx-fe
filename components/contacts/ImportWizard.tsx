'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { importApi, contactFieldsApi, contactsApi } from '../../lib/api';
import type {
  ContactField,
  ColumnMapping,
  ImportUploadResponse,
  ImportJob,
  ImportOptions,
  ContactList,
} from '../../types/contacts';

interface ImportWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
}

type WizardStep = 'upload' | 'map' | 'options' | 'import';

export const ImportWizard: React.FC<ImportWizardProps> = ({
  isOpen,
  onClose,
  onComplete,
}) => {
  const [step, setStep] = useState<WizardStep>('upload');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Upload state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadResponse, setUploadResponse] = useState<ImportUploadResponse | null>(null);

  // Fields and mapping state
  const [fields, setFields] = useState<ContactField[]>([]);
  const [mappings, setMappings] = useState<ColumnMapping[]>([]);

  // Options state
  const [options, setOptions] = useState<ImportOptions>({
    skip_duplicates: true,
    update_existing: false,
    list_id: undefined,
  });
  const [contactLists, setContactLists] = useState<ContactList[]>([]);

  // Import state
  const [importJob, setImportJob] = useState<ImportJob | null>(null);
  const [pollingInterval, setPollingInterval] = useState<NodeJS.Timeout | null>(null);

  // Load fields and contact lists
  useEffect(() => {
    if (isOpen) {
      loadFields();
      loadContactLists();
    }
  }, [isOpen]);

  // Reset state when closed
  useEffect(() => {
    if (!isOpen) {
      resetState();
    }
  }, [isOpen]);

  // Clean up polling on unmount
  useEffect(() => {
    return () => {
      if (pollingInterval) {
        clearInterval(pollingInterval);
      }
    };
  }, [pollingInterval]);

  const resetState = () => {
    setStep('upload');
    setSelectedFile(null);
    setUploadResponse(null);
    setMappings([]);
    setImportJob(null);
    setError(null);
    setOptions({
      skip_duplicates: true,
      update_existing: false,
      list_id: undefined,
    });
    if (pollingInterval) {
      clearInterval(pollingInterval);
      setPollingInterval(null);
    }
  };

  const loadFields = async () => {
    try {
      const response = await contactFieldsApi.getAll();
      setFields(response.items || []);
    } catch (err) {
      console.error('Failed to load fields:', err);
    }
  };

  const loadContactLists = async () => {
    try {
      const response = await contactsApi.getLists();
      setContactLists(response.items || response || []);
    } catch (err) {
      console.error('Failed to load contact lists:', err);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const ext = file.name.split('.').pop()?.toLowerCase();
      if (!['xlsx', 'xls', 'csv'].includes(ext || '')) {
        setError('Please select an Excel (.xlsx, .xls) or CSV file');
        return;
      }
      setSelectedFile(file);
      setError(null);
    }
  };

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const ext = file.name.split('.').pop()?.toLowerCase();
      if (!['xlsx', 'xls', 'csv'].includes(ext || '')) {
        setError('Please select an Excel (.xlsx, .xls) or CSV file');
        return;
      }
      setSelectedFile(file);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await importApi.upload(selectedFile);
      setUploadResponse(response);

      // Initialize mappings with suggested mappings
      const initialMappings: ColumnMapping[] = response.columns.map((col) => {
        // Check if there's a suggested mapping
        const suggestedTarget = Object.entries(response.suggested_mappings).find(
          ([, sourceCol]) => sourceCol === col
        )?.[0];

        return {
          source_column: col,
          target_field: suggestedTarget || '',
          create_field: false,
          field_type: 'text',
        };
      });

      setMappings(initialMappings);
      setStep('map');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to upload file');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMappingChange = (index: number, field: string, value: any) => {
    setMappings((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };

      // If selecting "Create new field", set create_field to true
      if (field === 'target_field' && value === '__create_new__') {
        updated[index].create_field = true;
        updated[index].target_field = `custom.${updated[index].source_column.toLowerCase().replace(/\s+/g, '_')}`;
      } else if (field === 'target_field') {
        updated[index].create_field = false;
      }

      return updated;
    });
  };

  const handleStartImport = async () => {
    if (!uploadResponse) return;

    // Validate at least email is mapped
    const emailMapped = mappings.some((m) => m.target_field === 'email');
    if (!emailMapped) {
      setError('Email column must be mapped');
      return;
    }

    // Filter out unmapped columns
    const validMappings = mappings.filter((m) => m.target_field && m.target_field !== '');

    setIsLoading(true);
    setError(null);

    try {
      const response = await importApi.start(
        uploadResponse.import_job_id,
        validMappings,
        options
      );
      setImportJob(response);
      setStep('import');

      // Start polling for status
      const interval = setInterval(async () => {
        try {
          const jobStatus = await importApi.getJob(uploadResponse.import_job_id);
          setImportJob(jobStatus);

          if (['completed', 'failed', 'cancelled'].includes(jobStatus.status)) {
            clearInterval(interval);
            setPollingInterval(null);
          }
        } catch (err) {
          console.error('Failed to poll job status:', err);
        }
      }, 1000);

      setPollingInterval(interval);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to start import');
    } finally {
      setIsLoading(false);
    }
  };

  const handleComplete = () => {
    onComplete();
    onClose();
  };

  const renderStepIndicator = () => {
    const steps = [
      { key: 'upload', label: 'Upload' },
      { key: 'map', label: 'Map Columns' },
      { key: 'options', label: 'Options' },
      { key: 'import', label: 'Import' },
    ];

    const currentIndex = steps.findIndex((s) => s.key === step);

    return (
      <div className="flex items-center justify-center mb-6">
        {steps.map((s, index) => (
          <React.Fragment key={s.key}>
            <div
              className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
                index <= currentIndex
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-600'
              }`}
            >
              {index + 1}
            </div>
            <span
              className={`ml-2 text-sm ${
                index <= currentIndex ? 'text-gray-900' : 'text-gray-400'
              }`}
            >
              {s.label}
            </span>
            {index < steps.length - 1 && (
              <div
                className={`w-12 h-0.5 mx-4 ${
                  index < currentIndex ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              />
            )}
          </React.Fragment>
        ))}
      </div>
    );
  };

  const renderUploadStep = () => (
    <div className="space-y-4">
      <div
        className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-500 transition-colors"
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleFileDrop}
        onClick={() => document.getElementById('file-input')?.click()}
      >
        <input
          id="file-input"
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={handleFileSelect}
          className="hidden"
        />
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
            d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
          />
        </svg>
        <p className="mt-2 text-sm text-gray-600">
          {selectedFile ? (
            <span className="text-blue-600 font-medium">{selectedFile.name}</span>
          ) : (
            <>
              <span className="text-blue-600 font-medium">Click to upload</span> or
              drag and drop
            </>
          )}
        </p>
        <p className="mt-1 text-xs text-gray-500">
          Supported formats: .xlsx, .xls, .csv
        </p>
      </div>

      <div className="flex justify-between items-center pt-4">
        <button
          onClick={() => importApi.downloadSampleExcel()}
          className="text-sm text-blue-600 hover:text-blue-700"
        >
          Download sample file
        </button>
        <Button
          onClick={handleUpload}
          disabled={!selectedFile || isLoading}
          loading={isLoading}
        >
          Upload & Continue
        </Button>
      </div>
    </div>
  );

  const renderMapStep = () => (
    <div className="space-y-4">
      {uploadResponse && (
        <p className="text-sm text-gray-600">
          Found {uploadResponse.total_rows} rows in {uploadResponse.file_name}
        </p>
      )}

      <div className="max-h-96 overflow-y-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50 sticky top-0">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                File Column
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Map To
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Preview
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {mappings.map((mapping, index) => (
              <tr key={mapping.source_column}>
                <td className="px-4 py-3 text-sm font-medium text-gray-900">
                  {mapping.source_column}
                </td>
                <td className="px-4 py-3">
                  <select
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
                    value={mapping.target_field}
                    onChange={(e) =>
                      handleMappingChange(index, 'target_field', e.target.value)
                    }
                  >
                    <option value="">Skip this column</option>
                    <optgroup label="System Fields">
                      {fields
                        .filter((f) => f.is_system_field)
                        .map((f) => (
                          <option key={f.field_key} value={f.field_key}>
                            {f.display_name}
                            {f.is_required ? ' *' : ''}
                          </option>
                        ))}
                    </optgroup>
                    {fields.some((f) => !f.is_system_field) && (
                      <optgroup label="Custom Fields">
                        {fields
                          .filter((f) => !f.is_system_field)
                          .map((f) => (
                            <option key={f.field_key} value={`custom.${f.field_key}`}>
                              {f.display_name}
                            </option>
                          ))}
                      </optgroup>
                    )}
                    <optgroup label="Actions">
                      <option value="__create_new__">+ Create new field</option>
                    </optgroup>
                  </select>
                  {mapping.create_field && (
                    <p className="mt-1 text-xs text-green-600">
                      Will create: {mapping.target_field.replace('custom.', '')}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3 text-sm text-gray-500 max-w-xs truncate">
                  {uploadResponse?.preview_rows[0]?.[mapping.source_column] || '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-between pt-4">
        <Button variant="secondary" onClick={() => setStep('upload')}>
          Back
        </Button>
        <Button onClick={() => setStep('options')}>Continue</Button>
      </div>
    </div>
  );

  const renderOptionsStep = () => (
    <div className="space-y-6">
      <div>
        <h4 className="text-sm font-medium text-gray-900 mb-3">Duplicate Handling</h4>
        <div className="space-y-2">
          <label className="flex items-center">
            <input
              type="radio"
              name="duplicates"
              checked={options.skip_duplicates && !options.update_existing}
              onChange={() =>
                setOptions({ ...options, skip_duplicates: true, update_existing: false })
              }
              className="h-4 w-4 text-blue-600 focus:ring-blue-500"
            />
            <span className="ml-2 text-sm text-gray-700">
              Skip duplicate emails (keep existing contacts)
            </span>
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              name="duplicates"
              checked={options.update_existing}
              onChange={() =>
                setOptions({ ...options, skip_duplicates: false, update_existing: true })
              }
              className="h-4 w-4 text-blue-600 focus:ring-blue-500"
            />
            <span className="ml-2 text-sm text-gray-700">
              Update existing contacts with new data
            </span>
          </label>
        </div>
      </div>

      <div>
        <h4 className="text-sm font-medium text-gray-900 mb-3">Add to List (Optional)</h4>
        <select
          className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
          value={options.list_id || ''}
          onChange={(e) =>
            setOptions({
              ...options,
              list_id: e.target.value ? parseInt(e.target.value) : undefined,
            })
          }
        >
          <option value="">Don't add to any list</option>
          {contactLists.map((list) => (
            <option key={list.id} value={list.id}>
              {list.name} ({list.contact_count} contacts)
            </option>
          ))}
        </select>
      </div>

      <div className="flex justify-between pt-4">
        <Button variant="secondary" onClick={() => setStep('map')}>
          Back
        </Button>
        <Button onClick={handleStartImport} loading={isLoading}>
          Start Import
        </Button>
      </div>
    </div>
  );

  const renderImportStep = () => (
    <div className="space-y-6">
      {importJob && (
        <>
          <div className="text-center">
            {importJob.status === 'processing' ? (
              <>
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4" />
                <p className="text-lg font-medium text-gray-900">Importing contacts...</p>
              </>
            ) : importJob.status === 'completed' ? (
              <>
                <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg
                    className="h-6 w-6 text-green-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
                <p className="text-lg font-medium text-gray-900">Import Complete!</p>
              </>
            ) : importJob.status === 'failed' ? (
              <>
                <div className="h-12 w-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg
                    className="h-6 w-6 text-red-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </div>
                <p className="text-lg font-medium text-gray-900">Import Failed</p>
                {importJob.error_message && (
                  <p className="text-sm text-red-600 mt-2">{importJob.error_message}</p>
                )}
              </>
            ) : null}
          </div>

          {/* Progress bar */}
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div
              className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
              style={{ width: `${importJob.progress_percentage}%` }}
            />
          </div>
          <p className="text-center text-sm text-gray-600">
            {importJob.processed_rows} / {importJob.total_rows} rows processed
          </p>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-4 text-center">
            <div className="bg-green-50 p-3 rounded-lg">
              <p className="text-2xl font-bold text-green-600">{importJob.imported_count}</p>
              <p className="text-xs text-gray-600">Imported</p>
            </div>
            <div className="bg-blue-50 p-3 rounded-lg">
              <p className="text-2xl font-bold text-blue-600">{importJob.updated_count}</p>
              <p className="text-xs text-gray-600">Updated</p>
            </div>
            <div className="bg-yellow-50 p-3 rounded-lg">
              <p className="text-2xl font-bold text-yellow-600">{importJob.skipped_count}</p>
              <p className="text-xs text-gray-600">Skipped</p>
            </div>
            <div className="bg-red-50 p-3 rounded-lg">
              <p className="text-2xl font-bold text-red-600">{importJob.failed_count}</p>
              <p className="text-xs text-gray-600">Failed</p>
            </div>
          </div>

          {/* Errors */}
          {importJob.errors && importJob.errors.length > 0 && (
            <div className="mt-4">
              <h4 className="text-sm font-medium text-gray-900 mb-2">
                Errors ({importJob.errors.length})
              </h4>
              <div className="max-h-32 overflow-y-auto bg-gray-50 rounded-lg p-3">
                {importJob.errors.map((err, index) => (
                  <p key={index} className="text-xs text-red-600">
                    Row {err.row}: {err.error}
                    {err.email && ` (${err.email})`}
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          {['completed', 'failed', 'cancelled'].includes(importJob.status) && (
            <div className="flex justify-center pt-4">
              <Button onClick={handleComplete}>Done</Button>
            </div>
          )}
        </>
      )}
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Import Contacts"
      size="lg"
    >
      {renderStepIndicator()}

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {step === 'upload' && renderUploadStep()}
      {step === 'map' && renderMapStep()}
      {step === 'options' && renderOptionsStep()}
      {step === 'import' && renderImportStep()}
    </Modal>
  );
};
