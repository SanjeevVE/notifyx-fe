'use client';

import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHeadCell, TableCell } from '@/components/ui/Table';
import { campaignApi, emailApi } from '@/lib/api';
import { useRouter } from 'next/navigation';

export default function CampaignDetailsPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [campaign, setCampaign] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'logs'>('overview');

  useEffect(() => {
    loadCampaignData();
  }, [params.id]);

  const loadCampaignData = async () => {
    try {
      setLoading(true);
      const campaignData = await campaignApi.getById(parseInt(params.id));
      setCampaign(campaignData);

      // Load messages/logs for this campaign
      const allMessages = await emailApi.getMessages();
      const campaignMessages = allMessages.filter(
        (msg: any) => msg.campaign_id === parseInt(params.id)
      );
      setMessages(campaignMessages);
    } catch (error) {
      console.error('Failed to load campaign:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatPercentage = (num: number) => {
    return `${num.toFixed(1)}%`;
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <div className="spinner w-12 h-12 border-4 mb-4" />
            <p className="text-gray-600">Loading campaign...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!campaign) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900">Campaign not found</h2>
          <Button onClick={() => router.push('/dashboard/campaigns')} className="mt-4">
            Back to Campaigns
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  const openRate = campaign.sent_count > 0
    ? (campaign.opened_count / campaign.sent_count) * 100
    : 0;
  const clickRate = campaign.sent_count > 0
    ? (campaign.clicked_count / campaign.sent_count) * 100
    : 0;
  const failureRate = campaign.sent_count > 0
    ? (campaign.failed_count / (campaign.sent_count + campaign.failed_count)) * 100
    : 0;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push('/dashboard/campaigns')}
              >
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back
              </Button>
              <StatusBadge status={campaign.status} />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">{campaign.name}</h1>
            <p className="text-sm text-gray-600 mt-1">{campaign.subject}</p>
          </div>
          <div className="flex items-center space-x-3">
            <Button
              variant="secondary"
              onClick={() => router.push(`/dashboard/campaigns/${params.id}/edit`)}
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Edit
            </Button>
            {campaign.status === 'draft' && (
              <Button>
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
                Send Campaign
              </Button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-6">
            <button
              onClick={() => setActiveTab('overview')}
              className={`pb-3 px-1 border-b-2 text-sm font-medium transition-colors ${
                activeTab === 'overview'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('logs')}
              className={`pb-3 px-1 border-b-2 text-sm font-medium transition-colors ${
                activeTab === 'logs'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Email Logs ({messages.length})
            </button>
          </nav>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardBody>
                  <p className="text-xs font-medium text-gray-600 uppercase">Total Recipients</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">
                    {formatNumber(campaign.total_recipients || 0)}
                  </p>
                </CardBody>
              </Card>

              <Card>
                <CardBody>
                  <p className="text-xs font-medium text-gray-600 uppercase">Emails Sent</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">
                    {formatNumber(campaign.sent_count || 0)}
                  </p>
                  {campaign.failed_count > 0 && (
                    <p className="text-xs text-danger-600 mt-1">
                      {campaign.failed_count} failed
                    </p>
                  )}
                </CardBody>
              </Card>

              <Card>
                <CardBody>
                  <p className="text-xs font-medium text-gray-600 uppercase">Open Rate</p>
                  <p className="text-2xl font-bold text-success-600 mt-2">
                    {formatPercentage(openRate)}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {formatNumber(campaign.opened_count || 0)} opened
                  </p>
                </CardBody>
              </Card>

              <Card>
                <CardBody>
                  <p className="text-xs font-medium text-gray-600 uppercase">Click Rate</p>
                  <p className="text-2xl font-bold text-primary-600 mt-2">
                    {formatPercentage(clickRate)}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {formatNumber(campaign.clicked_count || 0)} clicked
                  </p>
                </CardBody>
              </Card>
            </div>

            {/* Campaign Details */}
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold text-gray-900">Campaign Details</h2>
              </CardHeader>
              <CardBody>
                <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <dt className="text-xs font-medium text-gray-600 uppercase">From</dt>
                    <dd className="text-sm text-gray-900 mt-1">
                      {campaign.from_name} &lt;{campaign.from_email}&gt;
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-gray-600 uppercase">Reply To</dt>
                    <dd className="text-sm text-gray-900 mt-1">
                      {campaign.reply_to || '-'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-gray-600 uppercase">Created</dt>
                    <dd className="text-sm text-gray-900 mt-1">
                      {formatDate(campaign.created_at)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-gray-600 uppercase">Updated</dt>
                    <dd className="text-sm text-gray-900 mt-1">
                      {formatDate(campaign.updated_at)}
                    </dd>
                  </div>
                  {campaign.scheduled_at && (
                    <div>
                      <dt className="text-xs font-medium text-gray-600 uppercase">Scheduled For</dt>
                      <dd className="text-sm text-gray-900 mt-1">
                        {formatDate(campaign.scheduled_at)}
                      </dd>
                    </div>
                  )}
                  {campaign.started_at && (
                    <div>
                      <dt className="text-xs font-medium text-gray-600 uppercase">Started</dt>
                      <dd className="text-sm text-gray-900 mt-1">
                        {formatDate(campaign.started_at)}
                      </dd>
                    </div>
                  )}
                  {campaign.completed_at && (
                    <div>
                      <dt className="text-xs font-medium text-gray-600 uppercase">Completed</dt>
                      <dd className="text-sm text-gray-900 mt-1">
                        {formatDate(campaign.completed_at)}
                      </dd>
                    </div>
                  )}
                </dl>
              </CardBody>
            </Card>

            {/* Email Content Preview */}
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold text-gray-900">Email Content</h2>
              </CardHeader>
              <CardBody>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 max-h-96 overflow-auto">
                  <div dangerouslySetInnerHTML={{ __html: campaign.html_content }} />
                </div>
              </CardBody>
            </Card>
          </div>
        )}

        {/* Logs Tab */}
        {activeTab === 'logs' && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">Email Logs</h2>
                <div className="text-sm text-gray-600">
                  {messages.length} {messages.length === 1 ? 'email' : 'emails'}
                </div>
              </div>
            </CardHeader>
            <CardBody className="p-0">
              {messages.length === 0 ? (
                <div className="text-center py-12">
                  <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                  </svg>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No emails sent yet</h3>
                  <p className="text-sm text-gray-500">
                    Emails will appear here once the campaign is sent
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHeadCell>Recipient</TableHeadCell>
                      <TableHeadCell>Subject</TableHeadCell>
                      <TableHeadCell>Status</TableHeadCell>
                      <TableHeadCell>Sent At</TableHeadCell>
                      <TableHeadCell>Opened At</TableHeadCell>
                      <TableHeadCell>Clicked At</TableHeadCell>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {messages.map((message) => (
                      <TableRow key={message.id}>
                        <TableCell>
                          <div>
                            {message.recipient_name && (
                              <p className="font-medium text-gray-900">{message.recipient_name}</p>
                            )}
                            <p className="text-xs text-gray-600">{message.recipient_email}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-gray-900">{message.subject}</span>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={message.status} />
                          {message.error_message && (
                            <p className="text-xs text-danger-600 mt-1">{message.error_message}</p>
                          )}
                        </TableCell>
                        <TableCell>
                          {message.sent_at ? (
                            <span className="text-sm text-gray-600">{formatDate(message.sent_at)}</span>
                          ) : (
                            <span className="text-sm text-gray-400">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {message.opened_at ? (
                            <span className="text-sm text-success-600">{formatDate(message.opened_at)}</span>
                          ) : (
                            <span className="text-sm text-gray-400">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {message.clicked_at ? (
                            <span className="text-sm text-primary-600">{formatDate(message.clicked_at)}</span>
                          ) : (
                            <span className="text-sm text-gray-400">-</span>
                          )}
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
    </DashboardLayout>
  );
}
