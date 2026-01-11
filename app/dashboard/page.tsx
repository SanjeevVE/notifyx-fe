'use client';

import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/Badge';
import { campaignApi, analyticsApi } from '@/lib/api';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';

export default function DashboardPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
      return;
    }
    loadDashboardData();
  }, [isAuthenticated, router]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [campaignsData, analyticsData] = await Promise.all([
        campaignApi.getAll(0, 5),
        analyticsApi.getOverview(),
      ]);
      setCampaigns(campaignsData);
      setAnalytics(analyticsData);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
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
            <p className="text-gray-600">Loading dashboard...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-sm text-gray-600 mt-1">
              Overview of your email campaigns and performance
            </p>
          </div>
          <Button onClick={() => router.push('/dashboard/campaigns/new')}>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Campaign
          </Button>
        </div>

        {/* Stats Grid */}
        {analytics && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardBody>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-gray-600 uppercase">Total Campaigns</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">
                      {formatNumber(analytics.total_campaigns)}
                    </p>
                  </div>
                  <div className="flex items-center justify-center w-12 h-12 bg-primary-100 rounded-lg">
                    <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-gray-600 uppercase">Emails Sent</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">
                      {formatNumber(analytics.total_emails_sent)}
                    </p>
                  </div>
                  <div className="flex items-center justify-center w-12 h-12 bg-success-100 rounded-lg">
                    <svg className="w-6 h-6 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-gray-600 uppercase">Avg. Open Rate</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">
                      {formatPercentage(analytics.average_open_rate)}
                    </p>
                  </div>
                  <div className="flex items-center justify-center w-12 h-12 bg-info-100 rounded-lg">
                    <svg className="w-6 h-6 text-info-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </div>
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-gray-600 uppercase">Avg. Click Rate</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">
                      {formatPercentage(analytics.average_click_rate)}
                    </p>
                  </div>
                  <div className="flex items-center justify-center w-12 h-12 bg-warning-100 rounded-lg">
                    <svg className="w-6 h-6 text-warning-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
                    </svg>
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>
        )}

        {/* Recent Campaigns */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Recent Campaigns</h2>
              <Link href="/dashboard/campaigns" className="link text-sm">
                View all
              </Link>
            </div>
          </CardHeader>
          <CardBody className="p-0">
            {campaigns.length === 0 ? (
              <div className="text-center py-12">
                <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No campaigns yet</h3>
                <p className="text-sm text-gray-500 mb-4">
                  Get started by creating your first email campaign
                </p>
                <Button onClick={() => router.push('/dashboard/campaigns/new')}>
                  Create Campaign
                </Button>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {campaigns.map((campaign) => (
                  <div
                    key={campaign.id}
                    className="p-6 hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => router.push(`/dashboard/campaigns/${campaign.id}`)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="text-sm font-semibold text-gray-900 truncate">
                            {campaign.name}
                          </h3>
                          <StatusBadge status={campaign.status} />
                        </div>
                        <p className="text-xs text-gray-600 mb-1">
                          Subject: {campaign.subject}
                        </p>
                        <p className="text-xs text-gray-500">
                          From: {campaign.from_name} &lt;{campaign.from_email}&gt;
                        </p>
                      </div>
                      <div className="ml-6 flex items-center space-x-8 text-sm">
                        <div className="text-center">
                          <p className="font-semibold text-gray-900">
                            {formatNumber(campaign.total_recipients || 0)}
                          </p>
                          <p className="text-xs text-gray-500">Recipients</p>
                        </div>
                        {campaign.sent_count > 0 && (
                          <>
                            <div className="text-center">
                              <p className="font-semibold text-gray-900">
                                {formatNumber(campaign.sent_count)}
                              </p>
                              <p className="text-xs text-gray-500">Sent</p>
                            </div>
                            {campaign.opened_count > 0 && (
                              <div className="text-center">
                                <p className="font-semibold text-success-600">
                                  {formatPercentage((campaign.opened_count / campaign.sent_count) * 100)}
                                </p>
                                <p className="text-xs text-gray-500">Opened</p>
                              </div>
                            )}
                            {campaign.clicked_count > 0 && (
                              <div className="text-center">
                                <p className="font-semibold text-primary-600">
                                  {formatPercentage((campaign.clicked_count / campaign.sent_count) * 100)}
                                </p>
                                <p className="text-xs text-gray-500">Clicked</p>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => router.push('/dashboard/campaigns/new')}>
            <CardBody>
              <div className="flex items-center">
                <div className="flex items-center justify-center w-12 h-12 bg-primary-100 rounded-lg">
                  <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <div className="ml-4">
                  <h3 className="text-sm font-semibold text-gray-900">Create Campaign</h3>
                  <p className="text-xs text-gray-600 mt-0.5">Start a new email campaign</p>
                </div>
              </div>
            </CardBody>
          </Card>

          <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => router.push('/dashboard/contacts')}>
            <CardBody>
              <div className="flex items-center">
                <div className="flex items-center justify-center w-12 h-12 bg-success-100 rounded-lg">
                  <svg className="w-6 h-6 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                </div>
                <div className="ml-4">
                  <h3 className="text-sm font-semibold text-gray-900">Import Contacts</h3>
                  <p className="text-xs text-gray-600 mt-0.5">Upload Excel file with recipients</p>
                </div>
              </div>
            </CardBody>
          </Card>

          <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => router.push('/dashboard/analytics')}>
            <CardBody>
              <div className="flex items-center">
                <div className="flex items-center justify-center w-12 h-12 bg-info-100 rounded-lg">
                  <svg className="w-6 h-6 text-info-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <h3 className="text-sm font-semibold text-gray-900">View Analytics</h3>
                  <p className="text-xs text-gray-600 mt-0.5">Check campaign performance</p>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
