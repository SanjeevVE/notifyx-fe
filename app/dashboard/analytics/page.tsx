'use client';

import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { analyticsApi } from '@/lib/api';

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState(30);

  useEffect(() => {
    loadAnalytics();
  }, [timeRange]);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const [overview, campaignPerformance, topCampaigns, dailyActivity, contactsBreakdown] =
        await Promise.all([
          analyticsApi.getOverview(timeRange),
          analyticsApi.getCampaignPerformance(10),
          analyticsApi.getTopCampaigns('open_rate', 5),
          analyticsApi.getDailyActivity(timeRange),
          analyticsApi.getContactsBreakdown(),
        ]);

      setAnalytics({
        overview,
        campaignPerformance: campaignPerformance?.campaigns || campaignPerformance?.items || [],
        topCampaigns: topCampaigns?.campaigns || topCampaigns?.items || [],
        dailyActivity: dailyActivity?.activity || dailyActivity?.items || [],
        contactsBreakdown: contactsBreakdown?.breakdown || {},
      });
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return new Intl.NumberFormat('en-US').format(num || 0);
  };

  const formatPercentage = (num: number) => {
    return `${(num || 0).toFixed(1)}%`;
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
            <p className="text-gray-600 text-sm">Loading analytics...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!analytics) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Failed to load analytics</h2>
          <p className="text-gray-500 mt-2">Please try again later</p>
        </div>
      </DashboardLayout>
    );
  }

  const { overview, campaignPerformance, topCampaigns, dailyActivity, contactsBreakdown } = analytics;

  return (
    <DashboardLayout>
      <div className="space-y-4 sm:space-y-6">
        {/* Page Header with Time Range Selector */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Analytics</h1>
            <p className="text-sm text-gray-500 mt-1">
              Track your email campaign performance and metrics
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-500">Time range:</span>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(parseInt(e.target.value))}
              className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value={7}>Last 7 days</option>
              <option value={30}>Last 30 days</option>
              <option value={90}>Last 90 days</option>
            </select>
          </div>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <Card>
            <CardBody className="p-4 sm:p-6">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Total Contacts</p>
              <p className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
                {formatNumber(overview?.contacts?.total || 0)}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {formatNumber(overview?.contacts?.active || 0)} active
              </p>
            </CardBody>
          </Card>

          <Card>
            <CardBody className="p-4 sm:p-6">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Emails Sent</p>
              <p className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
                {formatNumber(overview?.emails?.sent_in_period || 0)}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {formatNumber(overview?.emails?.total_sent || 0)} total
              </p>
            </CardBody>
          </Card>

          <Card>
            <CardBody className="p-4 sm:p-6">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Open Rate</p>
              <p className="text-xl sm:text-2xl font-bold text-success-600 mt-1">
                {formatPercentage(overview?.rates?.open_rate || 0)}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {formatNumber(overview?.metrics?.unique_opens || 0)} unique opens
              </p>
            </CardBody>
          </Card>

          <Card>
            <CardBody className="p-4 sm:p-6">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Click Rate</p>
              <p className="text-xl sm:text-2xl font-bold text-primary-600 mt-1">
                {formatPercentage(overview?.rates?.click_rate || 0)}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {formatNumber(overview?.metrics?.unique_clicks || 0)} unique clicks
              </p>
            </CardBody>
          </Card>
        </div>

        {/* Performance Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* Key Metrics */}
          <Card>
            <CardHeader className="pb-4 border-b border-gray-100">
              <h2 className="text-base sm:text-lg font-semibold text-gray-900">Key Metrics</h2>
            </CardHeader>
            <CardBody className="pt-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Delivered</span>
                  <div className="text-right">
                    <span className="text-base sm:text-lg font-semibold text-gray-900">
                      {formatNumber(overview?.metrics?.delivered || 0)}
                    </span>
                    <span className="text-xs text-gray-500 ml-2">
                      ({formatPercentage(overview?.rates?.delivery_rate || 0)})
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Opened</span>
                  <div className="text-right">
                    <span className="text-base sm:text-lg font-semibold text-success-600">
                      {formatNumber(overview?.metrics?.opened || 0)}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Clicked</span>
                  <div className="text-right">
                    <span className="text-base sm:text-lg font-semibold text-primary-600">
                      {formatNumber(overview?.metrics?.clicked || 0)}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Bounced</span>
                  <div className="text-right">
                    <span className="text-base sm:text-lg font-semibold text-danger-600">
                      {formatNumber(overview?.metrics?.bounced || 0)}
                    </span>
                    <span className="text-xs text-gray-500 ml-2">
                      ({formatPercentage(overview?.rates?.bounce_rate || 0)})
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Unsubscribed</span>
                  <div className="text-right">
                    <span className="text-base sm:text-lg font-semibold text-gray-600">
                      {formatNumber(overview?.metrics?.unsubscribed || 0)}
                    </span>
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Contact Status Breakdown */}
          <Card>
            <CardHeader className="pb-4 border-b border-gray-100">
              <h2 className="text-base sm:text-lg font-semibold text-gray-900">Contact Status</h2>
            </CardHeader>
            <CardBody className="pt-4">
              <div className="space-y-3">
                {Object.entries(contactsBreakdown).map(([status, count]: [string, any]) => {
                  const total = Object.values(contactsBreakdown).reduce((a: number, b: any) => a + (b || 0), 0);
                  const percentage = total > 0 ? ((count || 0) / total) * 100 : 0;
                  const colors: Record<string, string> = {
                    subscribed: 'bg-success-500',
                    unsubscribed: 'bg-gray-400',
                    bounced: 'bg-danger-500',
                    complained: 'bg-warning-500',
                  };
                  return (
                    <div key={status}>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="capitalize text-gray-600">{status}</span>
                        <span className="font-medium text-gray-900">{formatNumber(count || 0)}</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${colors[status] || 'bg-gray-400'} rounded-full transition-all`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Top Performing Campaigns */}
        <Card>
          <CardHeader className="border-b border-gray-100">
            <h2 className="text-base sm:text-lg font-semibold text-gray-900">Top Performing Campaigns</h2>
          </CardHeader>
          <CardBody className="p-0 sm:p-6">
            {topCampaigns.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No completed campaigns yet
              </div>
            ) : (
              <div className="divide-y divide-gray-100 sm:divide-y-0 sm:space-y-3">
                {topCampaigns.map((campaign: any, index: number) => (
                  <div
                    key={campaign.id}
                    className="p-4 sm:p-4 sm:bg-gray-50 sm:rounded-lg"
                  >
                    {/* Mobile Layout */}
                    <div className="sm:hidden">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="flex items-center justify-center w-8 h-8 bg-primary-100 text-primary-700 rounded-lg font-bold text-sm flex-shrink-0">
                          #{index + 1}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-gray-900 truncate">{campaign.name}</p>
                          <p className="text-xs text-gray-500">
                            {formatNumber(campaign.sent)} emails sent
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="text-center bg-gray-100 p-2 rounded">
                          <p className="text-lg font-bold text-success-600">
                            {formatPercentage(campaign.open_rate)}
                          </p>
                          <p className="text-xs text-gray-500">Open Rate</p>
                        </div>
                        <div className="text-center bg-gray-100 p-2 rounded">
                          <p className="text-lg font-bold text-primary-600">
                            {formatPercentage(campaign.click_rate)}
                          </p>
                          <p className="text-xs text-gray-500">Click Rate</p>
                        </div>
                      </div>
                    </div>

                    {/* Desktop Layout */}
                    <div className="hidden sm:flex sm:items-center sm:justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center justify-center w-10 h-10 bg-primary-100 text-primary-700 rounded-lg font-bold">
                          #{index + 1}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{campaign.name}</p>
                          <p className="text-xs text-gray-600">
                            {formatNumber(campaign.sent)} emails sent
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-6">
                        <div className="text-center">
                          <p className="text-lg font-semibold text-success-600">
                            {formatPercentage(campaign.open_rate)}
                          </p>
                          <p className="text-xs text-gray-600">Open Rate</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-semibold text-primary-600">
                            {formatPercentage(campaign.click_rate)}
                          </p>
                          <p className="text-xs text-gray-600">Click Rate</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-semibold text-gray-600">
                            {formatPercentage(campaign.delivery_rate)}
                          </p>
                          <p className="text-xs text-gray-600">Delivery</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>

        {/* Email Activity Chart */}
        <Card>
          <CardHeader className="border-b border-gray-100">
            <h2 className="text-base sm:text-lg font-semibold text-gray-900">Email Activity</h2>
          </CardHeader>
          <CardBody>
            {dailyActivity.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No email activity in this period
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  {dailyActivity.slice(-14).map((day: any) => {
                    const maxValue = Math.max(
                      ...dailyActivity.map((d: any) => d.sent || 0)
                    ) || 1;
                    return (
                      <div key={day.date} className="space-y-1.5">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium text-gray-900">{day.date}</span>
                          <div className="flex items-center space-x-3 sm:space-x-4 text-xs text-gray-600">
                            <span className="hidden sm:inline">Sent: {formatNumber(day.sent || 0)}</span>
                            <span className="text-success-600">
                              <span className="sm:hidden">{formatNumber(day.opened || 0)}</span>
                              <span className="hidden sm:inline">Opened: {formatNumber(day.opened || 0)}</span>
                            </span>
                            <span className="text-primary-600">
                              <span className="sm:hidden">{formatNumber(day.clicked || 0)}</span>
                              <span className="hidden sm:inline">Clicked: {formatNumber(day.clicked || 0)}</span>
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-gray-500 h-full rounded-full transition-all"
                              style={{ width: `${((day.sent || 0) / maxValue) * 100}%` }}
                            />
                          </div>
                          <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-success-500 h-full rounded-full transition-all"
                              style={{ width: day.sent > 0 ? `${((day.opened || 0) / (day.sent || 1)) * 100}%` : '0%' }}
                            />
                          </div>
                          <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-primary-500 h-full rounded-full transition-all"
                              style={{ width: day.sent > 0 ? `${((day.clicked || 0) / (day.sent || 1)) * 100}%` : '0%' }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-center space-x-4 sm:space-x-6 mt-6 pt-6 border-t border-gray-200">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-gray-500 rounded-full" />
                    <span className="text-xs text-gray-600">Sent</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-success-500 rounded-full" />
                    <span className="text-xs text-gray-600">Opened</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-primary-500 rounded-full" />
                    <span className="text-xs text-gray-600">Clicked</span>
                  </div>
                </div>
              </>
            )}
          </CardBody>
        </Card>
      </div>
    </DashboardLayout>
  );
}
