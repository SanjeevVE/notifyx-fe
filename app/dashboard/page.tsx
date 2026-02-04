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
        campaignApi.getAll(1, 5),
        analyticsApi.getOverview(),
      ]);
      setCampaigns(campaignsData?.items || campaignsData || []);
      setAnalytics(analyticsData);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatNumber = (num: number | undefined | null) => {
    if (num == null) return '0';
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return new Intl.NumberFormat('en-US').format(num);
  };

  const formatPercentage = (num: number | undefined | null) => {
    if (num == null) return '0%';
    return `${num.toFixed(1)}%`;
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
            <p className="text-gray-600 text-sm">Loading dashboard...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-sm text-gray-500 mt-1">
              Overview of your email campaigns and performance
            </p>
          </div>
          <Button onClick={() => router.push('/dashboard/campaigns/new')} className="w-full sm:w-auto">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Campaign
          </Button>
        </div>

        {/* Stats Grid */}
        {analytics && (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
            <Card className="overflow-hidden">
              <CardBody className="p-4 sm:p-6">
                <div className="flex items-center justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide truncate">
                      Subscribers
                    </p>
                    <p className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
                      {formatNumber(analytics.contacts?.active || analytics.contacts?.total || analytics.active_contacts || analytics.total_contacts || 0)}
                    </p>
                    <p className="text-xs text-gray-500 mt-1 hidden sm:block">
                      Active contacts
                    </p>
                  </div>
                  <div className="flex-shrink-0 hidden sm:flex items-center justify-center w-12 h-12 bg-purple-50 rounded-xl">
                    <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                </div>
              </CardBody>
            </Card>

            <Card className="overflow-hidden">
              <CardBody className="p-4 sm:p-6">
                <div className="flex items-center justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide truncate">
                      Campaigns
                    </p>
                    <p className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
                      {formatNumber(analytics.campaigns?.total || analytics.total_campaigns || 0)}
                    </p>
                    <p className="text-xs text-gray-500 mt-1 hidden sm:block">
                      Total created
                    </p>
                  </div>
                  <div className="flex-shrink-0 hidden sm:flex items-center justify-center w-12 h-12 bg-primary-50 rounded-xl">
                    <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                </div>
              </CardBody>
            </Card>

            <Card className="overflow-hidden">
              <CardBody className="p-4 sm:p-6">
                <div className="flex items-center justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide truncate">
                      Emails Sent
                    </p>
                    <p className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
                      {formatNumber(analytics.emails?.total_sent || analytics.total_emails_sent || 0)}
                    </p>
                    <p className="text-xs text-gray-500 mt-1 hidden sm:block">
                      Campaign emails
                    </p>
                  </div>
                  <div className="flex-shrink-0 hidden sm:flex items-center justify-center w-12 h-12 bg-success-50 rounded-xl">
                    <svg className="w-6 h-6 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
              </CardBody>
            </Card>

            <Card className="overflow-hidden">
              <CardBody className="p-4 sm:p-6">
                <div className="flex items-center justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide truncate">
                      Open Rate
                    </p>
                    <p className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
                      {formatPercentage(analytics.rates?.open_rate || analytics.average_open_rate || 0)}
                    </p>
                    <p className="text-xs text-gray-500 mt-1 hidden sm:block">
                      Avg. opens
                    </p>
                  </div>
                  <div className="flex-shrink-0 hidden sm:flex items-center justify-center w-12 h-12 bg-info-50 rounded-xl">
                    <svg className="w-6 h-6 text-info-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </div>
                </div>
              </CardBody>
            </Card>

            <Card className="overflow-hidden">
              <CardBody className="p-4 sm:p-6">
                <div className="flex items-center justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide truncate">
                      Click Rate
                    </p>
                    <p className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
                      {formatPercentage(analytics.rates?.click_rate || analytics.average_click_rate || 0)}
                    </p>
                    <p className="text-xs text-gray-500 mt-1 hidden sm:block">
                      Avg. clicks
                    </p>
                  </div>
                  <div className="flex-shrink-0 hidden sm:flex items-center justify-center w-12 h-12 bg-warning-50 rounded-xl">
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
          <CardHeader className="border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h2 className="text-base sm:text-lg font-semibold text-gray-900">Recent Campaigns</h2>
              <Link href="/dashboard/campaigns" className="text-sm font-medium text-primary-600 hover:text-primary-700">
                View all
              </Link>
            </div>
          </CardHeader>
          <CardBody className="p-0">
            {campaigns.length === 0 ? (
              <div className="text-center py-12 px-4">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <h3 className="text-base font-semibold text-gray-900 mb-2">No campaigns yet</h3>
                <p className="text-sm text-gray-500 mb-4 max-w-sm mx-auto">
                  Get started by creating your first email campaign to engage your audience
                </p>
                <Button onClick={() => router.push('/dashboard/campaigns/new')}>
                  Create Campaign
                </Button>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {campaigns.map((campaign) => (
                  <div
                    key={campaign.id}
                    className="p-4 sm:p-6 hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => router.push(`/dashboard/campaigns/${campaign.id}`)}
                  >
                    {/* Mobile layout */}
                    <div className="sm:hidden">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-sm font-semibold text-gray-900 line-clamp-1">
                          {campaign.name}
                        </h3>
                        <StatusBadge status={campaign.status} />
                      </div>
                      <p className="text-xs text-gray-500 line-clamp-1 mb-3">
                        {campaign.subject}
                      </p>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-500">
                          {formatNumber(campaign.total_recipients || 0)} recipients
                        </span>
                        {campaign.sent_count > 0 && campaign.opened_count > 0 && (
                          <span className="text-success-600 font-medium">
                            {formatPercentage((campaign.opened_count / campaign.sent_count) * 100)} opened
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Desktop layout */}
                    <div className="hidden sm:flex sm:items-center sm:justify-between">
                      <div className="flex-1 min-w-0 pr-4">
                        <div className="flex items-center space-x-3 mb-1.5">
                          <h3 className="text-sm font-semibold text-gray-900 truncate">
                            {campaign.name}
                          </h3>
                          <StatusBadge status={campaign.status} />
                        </div>
                        <p className="text-xs text-gray-500 truncate">
                          Subject: {campaign.subject}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          From: {campaign.from_name} &lt;{campaign.from_email}&gt;
                        </p>
                      </div>
                      <div className="flex items-center space-x-8 text-sm flex-shrink-0">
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
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <div
            className="group cursor-pointer"
            onClick={() => router.push('/dashboard/campaigns/new')}
          >
            <Card className="h-full transition-all duration-200 group-hover:shadow-md group-hover:border-primary-200">
              <CardBody className="p-4 sm:p-6">
                <div className="flex items-center">
                  <div className="flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 bg-primary-50 rounded-xl group-hover:bg-primary-100 transition-colors">
                    <svg className="w-5 h-5 sm:w-6 sm:h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-sm font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                      Create Campaign
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">Start a new email campaign</p>
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>

          <div
            className="group cursor-pointer"
            onClick={() => router.push('/dashboard/contacts')}
          >
            <Card className="h-full transition-all duration-200 group-hover:shadow-md group-hover:border-success-200">
              <CardBody className="p-4 sm:p-6">
                <div className="flex items-center">
                  <div className="flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 bg-success-50 rounded-xl group-hover:bg-success-100 transition-colors">
                    <svg className="w-5 h-5 sm:w-6 sm:h-6 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-sm font-semibold text-gray-900 group-hover:text-success-600 transition-colors">
                      Import Contacts
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">Upload your recipient list</p>
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>

          <div
            className="group cursor-pointer"
            onClick={() => router.push('/dashboard/analytics')}
          >
            <Card className="h-full transition-all duration-200 group-hover:shadow-md group-hover:border-info-200">
              <CardBody className="p-4 sm:p-6">
                <div className="flex items-center">
                  <div className="flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 bg-info-50 rounded-xl group-hover:bg-info-100 transition-colors">
                    <svg className="w-5 h-5 sm:w-6 sm:h-6 text-info-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-sm font-semibold text-gray-900 group-hover:text-info-600 transition-colors">
                      View Analytics
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">Check campaign performance</p>
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
