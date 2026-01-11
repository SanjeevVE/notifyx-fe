'use client';

import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHeadCell, TableCell } from '@/components/ui/Table';
import { Modal } from '@/components/ui/Modal';
import { settingsApi } from '@/lib/api';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<'organization' | 'email' | 'team' | 'api'>('organization');
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<any>(null);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [createApiKeyModalOpen, setCreateApiKeyModalOpen] = useState(false);
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberRole, setNewMemberRole] = useState('viewer');
  const [newApiKeyName, setNewApiKeyName] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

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
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <div className="spinner w-12 h-12 border-4 mb-4" />
            <p className="text-gray-600">Loading settings...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!settings) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900">Failed to load settings</h2>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-sm text-gray-600 mt-1">
            Manage your account and application settings
          </p>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-6">
            {[
              { key: 'organization', label: 'Organization' },
              { key: 'email', label: 'Email Settings' },
              { key: 'team', label: 'Team' },
              { key: 'api', label: 'API Keys' },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`pb-3 px-1 border-b-2 text-sm font-medium transition-colors ${
                  activeTab === tab.key
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Organization Tab */}
        {activeTab === 'organization' && (
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold text-gray-900">Organization Information</h2>
            </CardHeader>
            <CardBody>
              <div className="space-y-5">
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
                <div className="grid grid-cols-2 gap-4">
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
                <div className="pt-4">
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
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold text-gray-900">Default Email Settings</h2>
              </CardHeader>
              <CardBody>
                <div className="space-y-5">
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
                <h2 className="text-lg font-semibold text-gray-900">Verified Domains</h2>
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
                <h2 className="text-lg font-semibold text-gray-900">Verified Email Addresses</h2>
              </CardHeader>
              <CardBody>
                <div className="space-y-2">
                  {settings.emailSettings.verified_emails.map((email: string) => (
                    <div key={email} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                      <svg className="w-5 h-5 text-success-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span className="text-sm text-gray-900">{email}</span>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
          </div>
        )}

        {/* Team Tab */}
        {activeTab === 'team' && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">Team Members</h2>
                <Button onClick={() => setInviteModalOpen(true)} size="sm">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Invite Member
                </Button>
              </div>
            </CardHeader>
            <CardBody className="p-0">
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
                          <span className="text-sm text-gray-600">{formatDate(member.last_login)}</span>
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
            </CardBody>
          </Card>
        )}

        {/* API Keys Tab */}
        {activeTab === 'api' && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">API Keys</h2>
                  <p className="text-sm text-gray-600 mt-1">
                    Use API keys to authenticate requests to the EmailPro API
                  </p>
                </div>
                <Button onClick={() => setCreateApiKeyModalOpen(true)} size="sm">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Create API Key
                </Button>
              </div>
            </CardHeader>
            <CardBody className="p-0">
              {settings.apiKeys.length === 0 ? (
                <div className="text-center py-12">
                  <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                  </svg>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No API keys yet</h3>
                  <p className="text-sm text-gray-500 mb-4">
                    Create an API key to start using the EmailPro API
                  </p>
                  <Button onClick={() => setCreateApiKeyModalOpen(true)}>
                    Create API Key
                  </Button>
                </div>
              ) : (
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
                            <span className="text-sm text-gray-600">{formatDate(apiKey.last_used)}</span>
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
          <div className="flex items-center justify-end space-x-3">
            <Button variant="secondary" onClick={() => setInviteModalOpen(false)} disabled={processing}>
              Cancel
            </Button>
            <Button onClick={handleInviteMember} isLoading={processing}>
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
          <div className="flex items-center justify-end space-x-3">
            <Button variant="secondary" onClick={() => setCreateApiKeyModalOpen(false)} disabled={processing}>
              Cancel
            </Button>
            <Button onClick={handleCreateApiKey} isLoading={processing} disabled={!newApiKeyName}>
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
          <div className="p-4 bg-warning-50 border border-warning-200 rounded-lg">
            <div className="flex items-start">
              <svg className="w-5 h-5 text-warning-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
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
    </DashboardLayout>
  );
}
