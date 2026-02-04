'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { RichTextEditor } from '@/components/ui/RichTextEditor';
import { campaignApi, templatesApi, contactsApi, campaignExecutionApi } from '@/lib/api';
import { useRouter, useSearchParams } from 'next/navigation';

interface Template {
  id: number;
  name: string;
  subject: string;
  html_content: string;
}

interface ContactList {
  id: number;
  name: string;
  contact_count: number;
}

export default function NewCampaignPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [contactLists, setContactLists] = useState<ContactList[]>([]);
  const [totalContacts, setTotalContacts] = useState(0);
  const [loadingData, setLoadingData] = useState(true);

  const [formData, setFormData] = useState({
    name: '',
    subject: '',
    from_name: 'Novarace',
    from_email: 'support@novarace.in',
    reply_to: 'support@novarace.in',  // Default to same as from_email
    html_content: getDefaultTemplate(),
    text_content: '',
    scheduled_at: '',
  });

  const [recipientSelection, setRecipientSelection] = useState({
    selectAll: false,
    selectedLists: [] as number[],
    filterStatus: 'subscribed' as string,
  });

  const [errors, setErrors] = useState<any>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoadingData(true);

      // Load templates
      const templatesResponse = await templatesApi.getAll(1, 50);
      setTemplates(templatesResponse?.items || templatesResponse || []);

      // Load contact lists
      const listsResponse = await contactsApi.getLists();
      setContactLists(listsResponse?.items || listsResponse || []);

      // Load total contacts count
      const contactsResponse = await contactsApi.getAll(1, 1, undefined, 'subscribed');
      setTotalContacts(contactsResponse?.total || 0);

      // Check if template ID is in URL
      const templateId = searchParams.get('template');
      if (templateId) {
        const template = await templatesApi.getById(parseInt(templateId));
        if (template) {
          setFormData(prev => ({
            ...prev,
            subject: template.subject,
            html_content: template.html_content,
          }));
        }
      }
    } catch (error) {
      console.error('Failed to load initial data:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const updated = { ...prev, [name]: value };
      // Auto-update reply_to when from_email changes (if reply_to matches the old from_email)
      if (name === 'from_email' && (prev.reply_to === prev.from_email || !prev.reply_to)) {
        updated.reply_to = value;
      }
      return updated;
    });
    if (errors[name]) {
      setErrors((prev: any) => ({ ...prev, [name]: '' }));
    }
  };

  const handleTemplateSelect = async (templateId: number) => {
    try {
      const template = await templatesApi.getById(templateId);
      if (template) {
        setFormData(prev => ({
          ...prev,
          subject: template.subject,
          html_content: template.html_content,
        }));
      }
    } catch (error) {
      console.error('Failed to load template:', error);
    }
  };

  const handleListToggle = (listId: number) => {
    setRecipientSelection(prev => ({
      ...prev,
      selectAll: false,
      selectedLists: prev.selectedLists.includes(listId)
        ? prev.selectedLists.filter(id => id !== listId)
        : [...prev.selectedLists, listId],
    }));
  };

  const handleSelectAll = () => {
    setRecipientSelection(prev => ({
      ...prev,
      selectAll: !prev.selectAll,
      selectedLists: [],
    }));
  };

  const validateStep1 = () => {
    const newErrors: any = {};
    if (!formData.name.trim()) newErrors.name = 'Campaign name is required';
    if (!formData.subject.trim()) newErrors.subject = 'Subject is required';
    if (!formData.from_name.trim()) newErrors.from_name = 'From name is required';
    if (!formData.from_email.trim()) newErrors.from_email = 'From email is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors: any = {};
    if (!formData.html_content.trim()) newErrors.html_content = 'Email content is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep3 = () => {
    if (!recipientSelection.selectAll && recipientSelection.selectedLists.length === 0) {
      alert('Please select recipients for your campaign');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      setStep(2);
    } else if (step === 2 && validateStep2()) {
      setStep(3);
    }
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!validateStep3()) return;

    try {
      setLoading(true);

      // Create the campaign - ensure empty strings are converted to undefined for optional email fields
      const campaign = await campaignApi.create({
        name: formData.name,
        subject: formData.subject,
        from_name: formData.from_name,
        from_email: formData.from_email,
        reply_to: formData.reply_to?.trim() || undefined,
        html_content: formData.html_content,
        text_content: formData.text_content || undefined,
        scheduled_at: formData.scheduled_at || undefined,
      });

      // Add recipients
      const recipientResult = await campaignExecutionApi.addRecipients(campaign.id, {
        select_all: recipientSelection.selectAll,
        list_ids: recipientSelection.selectedLists.length > 0 ? recipientSelection.selectedLists : undefined,
        filter_status: recipientSelection.filterStatus,
      });

      // Check if recipients were added
      if (recipientResult?.eligible_contacts === 0 && recipientResult?.total_contacts === 0) {
        setSubmitError('No contacts found. Please add contacts first before creating a campaign.');
        return;
      }

      router.push(`/dashboard/campaigns/${campaign.id}`);
    } catch (error: any) {
      console.error('Failed to create campaign:', error);
      // Parse error message for clearer display
      let errorMessage = 'Failed to create campaign. Please try again.';
      if (error.response?.data?.detail) {
        const detail = error.response.data.detail;
        if (typeof detail === 'string') {
          errorMessage = detail;
        } else if (Array.isArray(detail)) {
          errorMessage = detail.map((d: any) => d.msg || d.message || JSON.stringify(d)).join(', ');
        } else if (typeof detail === 'object') {
          errorMessage = detail.msg || detail.message || JSON.stringify(detail);
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      setSubmitError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getSelectedRecipientCount = () => {
    if (recipientSelection.selectAll) {
      return totalContacts;
    }
    return contactLists
      .filter(list => recipientSelection.selectedLists.includes(list.id))
      .reduce((sum, list) => sum + list.contact_count, 0);
  };

  if (loadingData) {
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
            <p className="text-gray-600 text-sm">Loading...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Create New Campaign</h1>
            <p className="text-sm text-gray-600 mt-1">
              Set up your bulk email campaign
            </p>
          </div>
          <Button variant="ghost" onClick={() => router.push('/dashboard/campaigns')}>
            Cancel
          </Button>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center space-x-4">
          {[
            { num: 1, label: 'Campaign Details' },
            { num: 2, label: 'Email Content' },
            { num: 3, label: 'Recipients' },
          ].map((s, idx) => (
            <React.Fragment key={s.num}>
              <div className="flex items-center">
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-full font-semibold ${
                    step >= s.num
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {s.num}
                </div>
                <span
                  className={`ml-3 text-sm font-medium ${
                    step >= s.num ? 'text-gray-900' : 'text-gray-500'
                  }`}
                >
                  {s.label}
                </span>
              </div>
              {idx < 2 && (
                <div
                  className={`w-16 h-1 ${
                    step > s.num ? 'bg-primary-600' : 'bg-gray-200'
                  }`}
                />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <Card>
            <CardBody>
              {/* Step 1: Campaign Details */}
              {step === 1 && (
                <div className="space-y-5">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Campaign Details</h3>

                  <Input
                    label="Campaign Name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g., Spring Sale 2024"
                    error={errors.name}
                    required
                  />

                  <Input
                    label="Email Subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="e.g., Hello {{first_name}}, check out our Spring Sale!"
                    error={errors.subject}
                    required
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      label="From Name"
                      name="from_name"
                      value={formData.from_name}
                      onChange={handleChange}
                      placeholder="e.g., Acme Marketing"
                      error={errors.from_name}
                      required
                    />

                    <Input
                      label="From Email"
                      type="email"
                      name="from_email"
                      value={formData.from_email}
                      onChange={handleChange}
                      placeholder="e.g., marketing@acme.com"
                      error={errors.from_email}
                      required
                    />
                  </div>

                  <Input
                    label="Reply-To Email"
                    type="email"
                    name="reply_to"
                    value={formData.reply_to}
                    onChange={handleChange}
                    placeholder="e.g., support@acme.com"
                    helperText="Optional"
                  />

                  <Input
                    label="Schedule Send Time"
                    type="datetime-local"
                    name="scheduled_at"
                    value={formData.scheduled_at}
                    onChange={handleChange}
                    helperText="Leave empty to save as draft"
                  />
                </div>
              )}

              {/* Step 2: Email Content */}
              {step === 2 && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Email Content</h3>
                    {templates.length > 0 && (
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-500">Use template:</span>
                        <select
                          className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                          onChange={(e) => handleTemplateSelect(parseInt(e.target.value))}
                          defaultValue=""
                        >
                          <option value="" disabled>Select a template</option>
                          {templates.map((template) => (
                            <option key={template.id} value={template.id}>
                              {template.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  <div className="p-3 bg-info-50 border border-info-200 rounded-lg">
                    <div className="flex items-start">
                      <svg className="w-5 h-5 text-info-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                      </svg>
                      <div className="ml-3">
                        <h4 className="text-xs font-semibold text-info-900">Personalization Variables</h4>
                        <p className="text-xs text-info-700 mt-0.5">
                          Use variables like {'{{first_name}}'}, {'{{company}}'} to personalize emails.
                          An unsubscribe link will be automatically added.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Content <span className="text-danger-500">*</span>
                    </label>
                    <RichTextEditor
                      value={formData.html_content}
                      onChange={(value) => setFormData(prev => ({ ...prev, html_content: value }))}
                      minHeight={350}
                    />
                    {errors.html_content && (
                      <p className="mt-1 text-sm text-danger-600">{errors.html_content}</p>
                    )}
                  </div>

                  <Textarea
                    label="Plain Text Content"
                    name="text_content"
                    value={formData.text_content}
                    onChange={handleChange}
                    rows={4}
                    placeholder="Plain text version for email clients that don't support HTML..."
                    helperText="Optional - Auto-generated from HTML if not provided"
                  />
                </div>
              )}

              {/* Step 3: Recipients */}
              {step === 3 && (
                <div className="space-y-5">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Recipients</h3>

                  <div className="p-4 bg-primary-50 border border-primary-200 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          id="select-all"
                          checked={recipientSelection.selectAll}
                          onChange={handleSelectAll}
                          className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                        />
                        <label htmlFor="select-all" className="text-sm font-medium text-gray-900">
                          Send to all subscribed contacts
                        </label>
                      </div>
                      <span className="text-sm text-gray-600 font-medium">
                        {totalContacts.toLocaleString()} contacts
                      </span>
                    </div>
                  </div>

                  {!recipientSelection.selectAll && (
                    <>
                      <div className="border-t border-gray-200 pt-4">
                        <h4 className="text-sm font-medium text-gray-900 mb-3">Or select specific lists:</h4>
                        {contactLists.length > 0 ? (
                          <div className="space-y-2">
                            {contactLists.map((list) => (
                              <div
                                key={list.id}
                                className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-colors ${
                                  recipientSelection.selectedLists.includes(list.id)
                                    ? 'border-primary-500 bg-primary-50'
                                    : 'border-gray-200 hover:border-gray-300'
                                }`}
                                onClick={() => handleListToggle(list.id)}
                              >
                                <div className="flex items-center space-x-3">
                                  <input
                                    type="checkbox"
                                    checked={recipientSelection.selectedLists.includes(list.id)}
                                    onChange={() => {}}
                                    className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                                  />
                                  <span className="text-sm font-medium text-gray-900">{list.name}</span>
                                </div>
                                <span className="text-sm text-gray-500">
                                  {list.contact_count.toLocaleString()} contacts
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-gray-500 italic">
                            No contact lists found. Create a list or use "Send to all contacts".
                          </p>
                        )}
                      </div>
                    </>
                  )}

                  {/* Summary */}
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg mt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">Selected recipients:</span>
                      <span className="text-lg font-bold text-primary-600">
                        {getSelectedRecipientCount().toLocaleString()} contacts
                      </span>
                    </div>
                  </div>

                  <div className="p-3 bg-warning-50 border border-warning-200 rounded-lg">
                    <div className="flex items-start">
                      <svg className="w-5 h-5 text-warning-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      <div className="ml-3">
                        <h4 className="text-xs font-semibold text-warning-900">CAN-SPAM Compliance</h4>
                        <p className="text-xs text-warning-700 mt-0.5">
                          Only subscribed contacts will receive emails. Unsubscribed, bounced, or complained contacts are automatically excluded.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </CardBody>

            {/* Error Message */}
            {submitError && (
              <div className="px-6 py-4 bg-danger-50 border-t border-danger-200">
                <div className="flex items-start">
                  <svg className="w-5 h-5 text-danger-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <div className="ml-3 flex-1">
                    <h4 className="text-sm font-semibold text-danger-900">Error</h4>
                    <p className="text-sm text-danger-700 mt-1">{submitError}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSubmitError(null)}
                    className="ml-3 text-danger-500 hover:text-danger-700"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              </div>
            )}

            {/* Form Actions */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between rounded-b-lg">
              <div>
                {step > 1 && (
                  <Button variant="ghost" onClick={handleBack} type="button">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Back
                  </Button>
                )}
              </div>
              <div className="flex items-center space-x-3">
                {step < 3 ? (
                  <Button onClick={handleNext} type="button">
                    Next
                    <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Button>
                ) : (
                  <Button type="submit" isLoading={loading}>
                    {loading ? 'Creating...' : 'Create Campaign'}
                  </Button>
                )}
              </div>
            </div>
          </Card>
        </form>
      </div>
    </DashboardLayout>
  );
}

function getDefaultTemplate() {
  return `<h1>Hello {{first_name}},</h1>
<p>Your email content goes here...</p>
<p>Best regards,<br>Your Team</p>`;
}
