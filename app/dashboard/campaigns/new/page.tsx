'use client';

import React, { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { campaignApi } from '@/lib/api';
import { useRouter } from 'next/navigation';

export default function NewCampaignPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    subject: '',
    from_name: '',
    from_email: '',
    reply_to: '',
    html_content: '',
    text_content: '',
    scheduled_at: '',
  });
  const [recipientsFile, setRecipientsFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<any>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev: any) => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setRecipientsFile(e.target.files[0]);
    }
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

    if (!validateStep2()) return;

    try {
      setLoading(true);
      const campaign = await campaignApi.create({
        ...formData,
        scheduled_at: formData.scheduled_at || undefined,
      });

      // In a real app, you would upload the recipients file here
      // For now, we just show success and redirect
      router.push(`/dashboard/campaigns/${campaign.id}`);
    } catch (error: any) {
      console.error('Failed to create campaign:', error);
      alert(error.response?.data?.detail || 'Failed to create campaign');
    } finally {
      setLoading(false);
    }
  };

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
                    placeholder="e.g., 🌸 Spring Sale - Up to 50% Off!"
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
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Email Content</h3>

                  <div className="p-4 bg-info-50 border border-info-200 rounded-lg">
                    <div className="flex items-start">
                      <svg className="w-5 h-5 text-info-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                      </svg>
                      <div className="ml-3">
                        <h4 className="text-xs font-semibold text-info-900">HTML Email Content</h4>
                        <p className="text-xs text-info-700 mt-0.5">
                          Write your email content in HTML format. Use variables like {'{'}name{'}'} for personalization.
                        </p>
                      </div>
                    </div>
                  </div>

                  <Textarea
                    label="HTML Content"
                    name="html_content"
                    value={formData.html_content}
                    onChange={handleChange}
                    rows={12}
                    placeholder="<html><body><h1>Hello {name}!</h1><p>Check out our amazing offers...</p></body></html>"
                    error={errors.html_content}
                    required
                  />

                  <Textarea
                    label="Plain Text Content"
                    name="text_content"
                    value={formData.text_content}
                    onChange={handleChange}
                    rows={6}
                    placeholder="Hello {name}! Check out our amazing offers..."
                    helperText="Optional - Fallback for email clients that don't support HTML"
                  />
                </div>
              )}

              {/* Step 3: Recipients */}
              {step === 3 && (
                <div className="space-y-5">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Upload Recipients</h3>

                  <div className="p-4 bg-success-50 border border-success-200 rounded-lg">
                    <div className="flex items-start">
                      <svg className="w-5 h-5 text-success-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                      </svg>
                      <div className="ml-3">
                        <h4 className="text-xs font-semibold text-success-900">Excel File Format</h4>
                        <p className="text-xs text-success-700 mt-0.5">
                          Upload an Excel (.xlsx) or CSV file with columns: email, name (optional)
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary-500 transition-colors">
                    <input
                      type="file"
                      id="file-upload"
                      accept=".xlsx,.xls,.csv"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <label
                      htmlFor="file-upload"
                      className="cursor-pointer"
                    >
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
                      <p className="mt-3 text-sm text-gray-600">
                        <span className="font-medium text-primary-600 hover:text-primary-700">
                          Click to upload
                        </span>{' '}
                        or drag and drop
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Excel (.xlsx, .xls) or CSV files
                      </p>
                    </label>
                  </div>

                  {recipientsFile && (
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="flex items-center justify-center w-10 h-10 bg-primary-100 rounded-lg">
                          <svg className="w-5 h-5 text-primary-600" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{recipientsFile.name}</p>
                          <p className="text-xs text-gray-500">
                            {(recipientsFile.size / 1024).toFixed(2)} KB
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setRecipientsFile(null)}
                        className="text-gray-400 hover:text-danger-600"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  )}

                  <div className="p-4 bg-warning-50 border border-warning-200 rounded-lg">
                    <div className="flex items-start">
                      <svg className="w-5 h-5 text-warning-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      <div className="ml-3">
                        <h4 className="text-xs font-semibold text-warning-900">Note</h4>
                        <p className="text-xs text-warning-700 mt-0.5">
                          Recipients upload will be available after you create the campaign. You can upload the Excel file in the campaign details page.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </CardBody>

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
