'use client';

import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHeadCell, TableCell } from '@/components/ui/Table';
import { Modal } from '@/components/ui/Modal';
import { settingsApi, contactFieldsApi } from '@/lib/api';
import type { ContactField, FieldType } from '@/types/contacts';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<'organization' | 'email' | 'team' | 'api' | 'fields'>('organization');
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<any>(null);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [createApiKeyModalOpen, setCreateApiKeyModalOpen] = useState(false);
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberRole, setNewMemberRole] = useState('viewer');
  const [newApiKeyName, setNewApiKeyName] = useState('');
  const [processing, setProcessing] = useState(false);

  // Contact Fields state
  const [fields, setFields] = useState<ContactField[]>([]);
  const [fieldsLoading, setFieldsLoading] = useState(false);
  const [fieldModalOpen, setFieldModalOpen] = useState(false);
  const [editingField, setEditingField] = useState<ContactField | null>(null);
  const [deleteFieldModalOpen, setDeleteFieldModalOpen] = useState(false);
  const [fieldToDelete, setFieldToDelete] = useState<ContactField | null>(null);
  const [fieldForm, setFieldForm] = useState({
    display_name: '',
    field_key: '',
    field_type: 'text' as FieldType,
    description: '',
    is_required: false,
    is_unique: false,
    options: [] as { value: string; label: string }[],
  });
  const [optionInput, setOptionInput] = useState({ value: '', label: '' });

  useEffect(() => {
    loadSettings();
  }, []);

  useEffect(() => {
    if (activeTab === 'fields') {
      loadFields();
    }
  }, [activeTab]);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const [organization, emailSettings, teamMembers, apiKeys] = await Promise.all([
        settingsApi.getOrganization(),
        settingsApi.getEmailSettings(),
        settingsApi.getTeamMembers(),
        settingsApi.getApiKeys(),
      ]);

      setSettings({
        organization,
        emailSettings,
        teamMembers,
        apiKeys,
      });
    } catch (error) {
      console.error('Failed to load settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const FIELD_TYPE_LABELS: Record<FieldType, string> = {
    text: 'Text',
    number: 'Number',
    date: 'Date',
    boolean: 'Yes/No',
    select: 'Single Select',
    multi_select: 'Multi Select',
  };

  const loadFields = async () => {
    try {
      setFieldsLoading(true);
      const response = await contactFieldsApi.getAll();
      setFields(response.items || []);
    } catch (error) {
      console.error('Failed to load fields:', error);
    } finally {
      setFieldsLoading(false);
    }
  };

  const resetFieldForm = () => {
    setFieldForm({
      display_name: '',
      field_key: '',
      field_type: 'text',
      description: '',
      is_required: false,
      is_unique: false,
      options: [],
    });
    setOptionInput({ value: '', label: '' });
    setEditingField(null);
  };

  const handleOpenCreateField = () => {
    resetFieldForm();
    setFieldModalOpen(true);
  };

  const handleOpenEditField = (field: ContactField) => {
    setEditingField(field);
    setFieldForm({
      display_name: field.display_name,
      field_key: field.field_key,
      field_type: field.field_type,
      description: field.description || '',
      is_required: field.is_required,
      is_unique: field.is_unique || false,
      options: field.options || [],
    });
    setFieldModalOpen(true);
  };

  const handleSaveField = async () => {
    if (!fieldForm.display_name) {
      alert('Display name is required');
      return;
    }
    try {
      setProcessing(true);
      if (editingField) {
        const updateData: any = {
          display_name: fieldForm.display_name,
          description: fieldForm.description,
        };
        if (!editingField.is_system_field) {
          updateData.is_required = fieldForm.is_required;
          updateData.options = fieldForm.options;
        }
        await contactFieldsApi.update(editingField.id, updateData);
      } else {
        await contactFieldsApi.create(fieldForm as any);
      }
      setFieldModalOpen(false);
      resetFieldForm();
      loadFields();
    } catch (error: any) {
      console.error('Failed to save field:', error);
      alert(error.response?.data?.detail || 'Failed to save field');
    } finally {
      setProcessing(false);
    }
  };

  const handleDeleteField = async () => {
    if (!fieldToDelete) return;
    try {
      setProcessing(true);
      await contactFieldsApi.delete(fieldToDelete.id);
      setDeleteFieldModalOpen(false);
      setFieldToDelete(null);
      loadFields();
    } catch (error: any) {
      console.error('Failed to delete field:', error);
      alert(error.response?.data?.detail || 'Failed to delete field');
    } finally {
      setProcessing(false);
    }
  };

  const addFieldOption = () => {
    if (!optionInput.value || !optionInput.label) return;
    setFieldForm(prev => ({
      ...prev,
      options: [...prev.options, { ...optionInput }],
    }));
    setOptionInput({ value: '', label: '' });
  };

  const removeFieldOption = (index: number) => {
    setFieldForm(prev => ({
      ...prev,
      options: prev.options.filter((_, i) => i !== index),
    }));
  };

  const systemFields = fields.filter(f => f.is_system_field);
  const customFields = fields.filter(f => !f.is_system_field);

  const handleInviteMember = async () => {
    try {
      setProcessing(true);
      await settingsApi.inviteTeamMember(newMemberEmail, newMemberRole);
      alert('Team member invited successfully!');
      setInviteModalOpen(false);
      setNewMemberEmail('');
      setNewMemberRole('viewer');
      loadSettings();
    } catch (error) {
      console.error('Failed to invite member:', error);
      alert('Failed to invite team member');
    } finally {
      setProcessing(false);
    }
  };

  const handleCreateApiKey = async () => {
    try {
      setProcessing(true);
      const result = await settingsApi.createApiKey(newApiKeyName);
      alert(`API Key created!\n\nKey: ${result.key}\n\nPlease save this key securely. You won't be able to see it again.`);
      setCreateApiKeyModalOpen(false);
      setNewApiKeyName('');
      loadSettings();
    } catch (error) {
      console.error('Failed to create API key:', error);
      alert('Failed to create API key');
    } finally {
      setProcessing(false);
    }
  };

  const handleDeleteApiKey = async (keyId: number) => {
    if (!confirm('Are you sure you want to delete this API key? This action cannot be undone.')) return;

    try {
      await settingsApi.deleteApiKey(keyId);
      loadSettings();
    } catch (error) {
      console.error('Failed to delete API key:', error);
      alert('Failed to delete API key');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-[60vh]">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
              <svg className="animate-spin h-8 w-8 text-primary-600" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            </div>
            <p className="text-gray-600 text-sm">Loading settings...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!settings) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Failed to load settings</h2>
          <p className="text-sm text-gray-500 mt-2">Please try refreshing the page</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-4 sm:space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage your account and application settings
          </p>
        </div>

        {/* Tabs - Scrollable on mobile */}
        <div className="border-b border-gray-200 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto">
          <nav className="flex space-x-4 sm:space-x-6 min-w-max pb-px">
            {[
              { key: 'organization', label: 'Organization', shortLabel: 'Org' },
              { key: 'email', label: 'Email Settings', shortLabel: 'Email' },
              { key: 'fields', label: 'Contact Fields', shortLabel: 'Fields' },
              { key: 'team', label: 'Team', shortLabel: 'Team' },
              { key: 'api', label: 'API Keys', shortLabel: 'API' },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`pb-3 px-1 border-b-2 text-sm font-medium transition-colors whitespace-nowrap ${
                  activeTab === tab.key
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span className="sm:hidden">{tab.shortLabel}</span>
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Organization Tab */}
        {activeTab === 'organization' && (
          <Card>
            <CardHeader>
              <h2 className="text-base sm:text-lg font-semibold text-gray-900">Organization Information</h2>
            </CardHeader>
            <CardBody>
              <div className="space-y-4 sm:space-y-5">
                <Input
                  label="Organization Name"
                  value={settings.organization.name}
                  disabled
                />
                <Input
                  label="Website"
                  value={settings.organization.website || ''}
                  placeholder="https://www.example.com"
                  disabled
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Industry"
                    value={settings.organization.industry || ''}
                    disabled
                  />
                  <Input
                    label="Company Size"
                    value={settings.organization.company_size || ''}
                    disabled
                  />
                </div>
                <Input
                  label="Timezone"
                  value={settings.organization.timezone || ''}
                  disabled
                />
                <div className="pt-4 border-t border-gray-100">
                  <p className="text-xs text-gray-500">
                    Organization created on {formatDate(settings.organization.created_at)}
                  </p>
                </div>
              </div>
            </CardBody>
          </Card>
        )}

        {/* Email Settings Tab */}
        {activeTab === 'email' && (
          <div className="space-y-4 sm:space-y-6">
            <Card>
              <CardHeader>
                <h2 className="text-base sm:text-lg font-semibold text-gray-900">Default Email Settings</h2>
              </CardHeader>
              <CardBody>
                <div className="space-y-4 sm:space-y-5">
                  <Input
                    label="Default From Name"
                    value={settings.emailSettings.default_from_name}
                    disabled
                  />
                  <Input
                    label="Default From Email"
                    value={settings.emailSettings.default_from_email}
                    disabled
                  />
                  <Input
                    label="Default Reply-To Email"
                    value={settings.emailSettings.default_reply_to}
                    disabled
                  />
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="text-base sm:text-lg font-semibold text-gray-900">Verified Domains</h2>
              </CardHeader>
              <CardBody>
                <div className="flex flex-wrap gap-2">
                  {settings.emailSettings.verified_domains.map((domain: string) => (
                    <Badge key={domain} variant="success">
                      {domain}
                    </Badge>
                  ))}
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="text-base sm:text-lg font-semibold text-gray-900">Verified Email Addresses</h2>
              </CardHeader>
              <CardBody>
                <div className="space-y-2">
                  {settings.emailSettings.verified_emails.map((email: string) => (
                    <div key={email} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                      <svg className="w-5 h-5 text-success-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span className="text-sm text-gray-900 break-all">{email}</span>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
          </div>
        )}

        {/* Contact Fields Tab */}
        {activeTab === 'fields' && (
          <div className="space-y-4 sm:space-y-6">
            {fieldsLoading ? (
              <div className="flex justify-center py-12">
                <svg className="animate-spin h-8 w-8 text-primary-600" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              </div>
            ) : (
              <>
                {/* System Fields */}
                <Card>
                  <CardHeader>
                    <h2 className="text-base sm:text-lg font-semibold text-gray-900">System Fields</h2>
                    <p className="text-sm text-gray-500">Built-in fields mapped to dedicated database columns. Cannot be deleted.</p>
                  </CardHeader>
                  <CardBody className="p-0">
                    <div className="divide-y divide-gray-100">
                      {systemFields.map((field) => (
                        <div key={field.id} className="px-4 py-3 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                              <svg className="w-4 h-4 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                              </svg>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">{field.display_name}</p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <code className="text-xs bg-gray-100 px-1.5 py-0.5 rounded text-gray-600">{field.field_key}</code>
                                <span className="text-xs text-gray-400">{FIELD_TYPE_LABELS[field.field_type]}</span>
                                {field.is_required && <Badge variant="success">Required</Badge>}
                              </div>
                            </div>
                          </div>
                          <button
                            onClick={() => handleOpenEditField(field)}
                            className="text-sm text-primary-600 hover:text-primary-800"
                          >
                            Edit
                          </button>
                        </div>
                      ))}
                      {systemFields.length === 0 && (
                        <div className="px-4 py-6 text-center text-sm text-gray-500">
                          No system fields found. They will be created when you sign up.
                        </div>
                      )}
                    </div>
                  </CardBody>
                </Card>

                {/* Custom Fields */}
                <Card>
                  <CardHeader>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div>
                        <h2 className="text-base sm:text-lg font-semibold text-gray-900">Custom Fields</h2>
                        <p className="text-sm text-gray-500">User-defined fields stored in flexible JSON.</p>
                      </div>
                      <Button onClick={handleOpenCreateField} size="sm" className="w-full sm:w-auto">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Add Field
                      </Button>
                    </div>
                  </CardHeader>
                  <CardBody className="p-0">
                    {customFields.length === 0 ? (
                      <div className="text-center py-8 px-4">
                        <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                        <h3 className="mt-2 text-sm font-medium text-gray-900">No custom fields</h3>
                        <p className="mt-1 text-sm text-gray-500">Create custom fields to store additional contact data.</p>
                        <div className="mt-4">
                          <Button onClick={handleOpenCreateField} variant="secondary">Add Custom Field</Button>
                        </div>
                      </div>
                    ) : (
                      <div className="divide-y divide-gray-100">
                        {customFields.map((field) => (
                          <div key={field.id} className="px-4 py-3 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                                <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                                </svg>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-gray-900">{field.display_name}</p>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <code className="text-xs bg-gray-100 px-1.5 py-0.5 rounded text-gray-600">{field.field_key}</code>
                                  <span className="text-xs text-gray-400">{FIELD_TYPE_LABELS[field.field_type]}</span>
                                  {field.is_required && <Badge variant="success">Required</Badge>}
                                  <span className="text-xs text-gray-400">{field.usage_count} contacts</span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleOpenEditField(field)}
                                className="text-sm text-primary-600 hover:text-primary-800"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => { setFieldToDelete(field); setDeleteFieldModalOpen(true); }}
                                className={`text-sm ${field.usage_count > 0 ? 'text-gray-400 cursor-not-allowed' : 'text-danger-600 hover:text-danger-800'}`}
                                disabled={field.usage_count > 0}
                                title={field.usage_count > 0 ? `Used by ${field.usage_count} contacts` : 'Delete field'}
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardBody>
                </Card>
              </>
            )}
          </div>
        )}

        {/* Team Tab */}
        {activeTab === 'team' && (
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <h2 className="text-base sm:text-lg font-semibold text-gray-900">Team Members</h2>
                <Button onClick={() => setInviteModalOpen(true)} size="sm" className="w-full sm:w-auto">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Invite Member
                </Button>
              </div>
            </CardHeader>
            <CardBody className="p-0">
              {/* Mobile Card View */}
              <div className="divide-y divide-gray-100 sm:hidden">
                {settings.teamMembers.map((member: any) => (
                  <div key={member.id} className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1 min-w-0 pr-2">
                        <p className="font-semibold text-gray-900 truncate">{member.full_name}</p>
                        <p className="text-xs text-gray-500 truncate">{member.email}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant="primary" className="text-xs">{member.role}</Badge>
                        {member.is_active ? (
                          <Badge variant="success" className="text-xs">Active</Badge>
                        ) : (
                          <Badge variant="gray" className="text-xs">Inactive</Badge>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs text-gray-500 mt-2">
                      <span>Joined {formatDate(member.created_at)}</span>
                      <span>
                        {member.last_login
                          ? `Last login ${formatDateTime(member.last_login)}`
                          : 'Never logged in'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table View */}
              <div className="hidden sm:block overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHeadCell>Name</TableHeadCell>
                      <TableHeadCell>Email</TableHeadCell>
                      <TableHeadCell>Role</TableHeadCell>
                      <TableHeadCell>Status</TableHeadCell>
                      <TableHeadCell>Last Login</TableHeadCell>
                      <TableHeadCell>Joined</TableHeadCell>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {settings.teamMembers.map((member: any) => (
                      <TableRow key={member.id}>
                        <TableCell>
                          <p className="font-medium text-gray-900">{member.full_name}</p>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm text-gray-900">{member.email}</p>
                        </TableCell>
                        <TableCell>
                          <Badge variant="primary">{member.role}</Badge>
                        </TableCell>
                        <TableCell>
                          {member.is_active ? (
                            <Badge variant="success">Active</Badge>
                          ) : (
                            <Badge variant="gray">Inactive</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          {member.last_login ? (
                            <span className="text-sm text-gray-600">{formatDateTime(member.last_login)}</span>
                          ) : (
                            <span className="text-sm text-gray-400">Never</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-gray-600">{formatDate(member.created_at)}</span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardBody>
          </Card>
        )}

        {/* API Keys Tab */}
        {activeTab === 'api' && (
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h2 className="text-base sm:text-lg font-semibold text-gray-900">API Keys</h2>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1">
                    Use API keys to authenticate requests to the NotifyX API
                  </p>
                </div>
                <Button onClick={() => setCreateApiKeyModalOpen(true)} size="sm" className="w-full sm:w-auto">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Create API Key
                </Button>
              </div>
            </CardHeader>
            <CardBody className="p-0">
              {settings.apiKeys.length === 0 ? (
                <div className="text-center py-12 px-4">
                  <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                  </svg>
                  <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">No API keys yet</h3>
                  <p className="text-sm text-gray-500 mb-4">
                    Create an API key to start using the NotifyX API
                  </p>
                  <Button onClick={() => setCreateApiKeyModalOpen(true)} className="w-full sm:w-auto">
                    Create API Key
                  </Button>
                </div>
              ) : (
                <>
                  {/* Mobile Card View */}
                  <div className="divide-y divide-gray-100 sm:hidden">
                    {settings.apiKeys.map((apiKey: any) => (
                      <div key={apiKey.id} className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1 min-w-0 pr-2">
                            <p className="font-semibold text-gray-900">{apiKey.name}</p>
                            <code className="text-xs bg-gray-100 px-2 py-0.5 rounded mt-1 inline-block break-all">
                              {apiKey.key.substring(0, 16)}...
                            </code>
                          </div>
                          <button
                            onClick={() => handleDeleteApiKey(apiKey.id)}
                            className="p-2 text-gray-400 hover:text-danger-600 hover:bg-danger-50 rounded-lg"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                        <div className="flex items-center justify-between text-xs text-gray-500 mt-2">
                          <span>Created {formatDate(apiKey.created_at)}</span>
                          <span>
                            {apiKey.last_used
                              ? `Last used ${formatDateTime(apiKey.last_used)}`
                              : 'Never used'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Desktop Table View */}
                  <div className="hidden sm:block overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHeadCell>Name</TableHeadCell>
                          <TableHeadCell>Key</TableHeadCell>
                          <TableHeadCell>Created</TableHeadCell>
                          <TableHeadCell>Last Used</TableHeadCell>
                          <TableHeadCell>Actions</TableHeadCell>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {settings.apiKeys.map((apiKey: any) => (
                          <TableRow key={apiKey.id}>
                            <TableCell>
                              <p className="font-medium text-gray-900">{apiKey.name}</p>
                            </TableCell>
                            <TableCell>
                              <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                                {apiKey.key.substring(0, 20)}...
                              </code>
                            </TableCell>
                            <TableCell>
                              <span className="text-sm text-gray-600">{formatDate(apiKey.created_at)}</span>
                            </TableCell>
                            <TableCell>
                              {apiKey.last_used ? (
                                <span className="text-sm text-gray-600">{formatDateTime(apiKey.last_used)}</span>
                              ) : (
                                <span className="text-sm text-gray-400">Never</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <button
                                onClick={() => handleDeleteApiKey(apiKey.id)}
                                className="p-1.5 text-gray-400 hover:text-danger-600 hover:bg-danger-50 rounded transition-colors"
                                title="Delete"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </>
              )}
            </CardBody>
          </Card>
        )}
      </div>

      {/* Invite Member Modal */}
      <Modal
        isOpen={inviteModalOpen}
        onClose={() => setInviteModalOpen(false)}
        title="Invite Team Member"
        footer={
          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 sm:gap-3">
            <Button variant="secondary" onClick={() => setInviteModalOpen(false)} disabled={processing} className="w-full sm:w-auto">
              Cancel
            </Button>
            <Button onClick={handleInviteMember} isLoading={processing} className="w-full sm:w-auto">
              Send Invite
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <Input
            label="Email Address"
            type="email"
            placeholder="colleague@company.com"
            value={newMemberEmail}
            onChange={(e) => setNewMemberEmail(e.target.value)}
            required
          />
          <div>
            <label className="label">Role</label>
            <select
              value={newMemberRole}
              onChange={(e) => setNewMemberRole(e.target.value)}
              className="input"
            >
              <option value="viewer">Viewer - Can view campaigns and reports</option>
              <option value="editor">Editor - Can create and edit campaigns</option>
              <option value="admin">Admin - Full access</option>
            </select>
          </div>
        </div>
      </Modal>

      {/* Create API Key Modal */}
      <Modal
        isOpen={createApiKeyModalOpen}
        onClose={() => setCreateApiKeyModalOpen(false)}
        title="Create API Key"
        footer={
          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 sm:gap-3">
            <Button variant="secondary" onClick={() => setCreateApiKeyModalOpen(false)} disabled={processing} className="w-full sm:w-auto">
              Cancel
            </Button>
            <Button onClick={handleCreateApiKey} isLoading={processing} disabled={!newApiKeyName} className="w-full sm:w-auto">
              Create Key
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <Input
            label="API Key Name"
            placeholder="Production API Key"
            value={newApiKeyName}
            onChange={(e) => setNewApiKeyName(e.target.value)}
            required
            helperText="Give your API key a descriptive name"
          />
          <div className="p-3 sm:p-4 bg-warning-50 border border-warning-200 rounded-lg">
            <div className="flex items-start">
              <svg className="w-5 h-5 text-warning-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <div className="ml-3">
                <h4 className="text-xs font-semibold text-warning-900">Important</h4>
                <p className="text-xs text-warning-700 mt-0.5">
                  Make sure to copy your API key now. You won't be able to see it again!
                </p>
              </div>
            </div>
          </div>
        </div>
      </Modal>
      {/* Create/Edit Field Modal */}
      <Modal
        isOpen={fieldModalOpen}
        onClose={() => { setFieldModalOpen(false); resetFieldForm(); }}
        title={editingField ? `Edit ${editingField.display_name}` : 'Create Custom Field'}
        size="md"
        footer={
          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 sm:gap-3">
            <Button variant="secondary" onClick={() => { setFieldModalOpen(false); resetFieldForm(); }} disabled={processing} className="w-full sm:w-auto">
              Cancel
            </Button>
            <Button onClick={handleSaveField} isLoading={processing} className="w-full sm:w-auto">
              {editingField ? 'Save Changes' : 'Create Field'}
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <Input
            label="Display Name"
            value={fieldForm.display_name}
            onChange={(e) => setFieldForm({ ...fieldForm, display_name: e.target.value })}
            placeholder="e.g., Job Title"
          />

          {!editingField && (
            <>
              <Input
                label="Field Key (optional)"
                value={fieldForm.field_key}
                onChange={(e) => setFieldForm({ ...fieldForm, field_key: e.target.value })}
                placeholder="Auto-generated from display name"
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Field Type</label>
                <select
                  value={fieldForm.field_type}
                  onChange={(e) => setFieldForm({ ...fieldForm, field_type: e.target.value as FieldType })}
                  className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 text-sm"
                >
                  {Object.entries(FIELD_TYPE_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>
            </>
          )}

          <Input
            label="Description (optional)"
            value={fieldForm.description}
            onChange={(e) => setFieldForm({ ...fieldForm, description: e.target.value })}
            placeholder="Help text for this field"
          />

          {editingField?.is_system_field ? (
            <p className="text-sm text-amber-600 bg-amber-50 p-3 rounded-lg">
              System fields: only display name and description can be changed.
            </p>
          ) : (
            <div className="flex items-center space-x-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={fieldForm.is_required}
                  onChange={(e) => setFieldForm({ ...fieldForm, is_required: e.target.checked })}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <span className="ml-2 text-sm text-gray-700">Required</span>
              </label>
              {!editingField && (
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={fieldForm.is_unique}
                    onChange={(e) => setFieldForm({ ...fieldForm, is_unique: e.target.checked })}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-700">Unique</span>
                </label>
              )}
            </div>
          )}

          {(fieldForm.field_type === 'select' || fieldForm.field_type === 'multi_select') && !editingField?.is_system_field && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Options</label>
              <div className="space-y-2 mb-2">
                {fieldForm.options.map((opt, index) => (
                  <div key={index} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded">
                    <span className="text-sm">{opt.label} <span className="text-gray-400">({opt.value})</span></span>
                    <button onClick={() => removeFieldOption(index)} className="text-danger-600 hover:text-danger-800 text-sm">Remove</button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="Value"
                  value={optionInput.value}
                  onChange={(e) => setOptionInput({ ...optionInput, value: e.target.value })}
                />
                <Input
                  placeholder="Label"
                  value={optionInput.label}
                  onChange={(e) => setOptionInput({ ...optionInput, label: e.target.value })}
                />
                <Button onClick={addFieldOption} variant="secondary">Add</Button>
              </div>
            </div>
          )}
        </div>
      </Modal>

      {/* Delete Field Confirmation Modal */}
      <Modal
        isOpen={deleteFieldModalOpen}
        onClose={() => { setDeleteFieldModalOpen(false); setFieldToDelete(null); }}
        title="Delete Field"
        size="sm"
        footer={
          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 sm:gap-3">
            <Button variant="secondary" onClick={() => { setDeleteFieldModalOpen(false); setFieldToDelete(null); }} disabled={processing} className="w-full sm:w-auto">
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDeleteField} isLoading={processing} className="w-full sm:w-auto">
              Delete Field
            </Button>
          </div>
        }
      >
        <div className="space-y-3">
          <p className="text-gray-600">Are you sure you want to delete "{fieldToDelete?.display_name}"?</p>
          <p className="text-sm text-danger-600">This action cannot be undone. Any data stored in this field will be lost.</p>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
