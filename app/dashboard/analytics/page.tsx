'use client';

import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { analyticsApi } from '@/lib/api';

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const [overview, recentPerformance, campaignsByStatus, topCampaigns, emailActivity] =
        await Promise.all([
          analyticsApi.getOverview(),
          analyticsApi.getRecentPerformance(),
          analyticsApi.getCampaignsByStatus(),
          analyticsApi.getTopCampaigns(5),
          analyticsApi.getEmailActivityChart(7),
        ]);

      setAnalytics({
        overview,
        recentPerformance,
        campaignsByStatus,
        topCampaigns,
        emailActivity,
      });
    } catch (error) {
      console.error('Failed to load analytics:', error);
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
            <p className="text-gray-600">Loading analytics...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!analytics) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900">Failed to load analytics</h2>
        </div>
      </DashboardLayout>
    );
  }

  const { overview, recentPerformance, campaignsByStatus, topCampaigns, emailActivity } = analytics;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
          <p className="text-sm text-gray-600 mt-1">
            Track your email campaign performance and metrics
          </p>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardBody>
              <p className="text-xs font-medium text-gray-600 uppercase">Total Campaigns</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">
                {formatNumber(overview.total_campaigns)}
              </p>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <p className="text-xs font-medium text-gray-600 uppercase">Total Emails Sent</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">
                {formatNumber(overview.total_emails_sent)}
              </p>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <p className="text-xs font-medium text-gray-600 uppercase">Total Recipients</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">
                {formatNumber(overview.total_recipients)}
              </p>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <p className="text-xs font-medium text-gray-600 uppercase">Avg. Open Rate</p>
              <p className="text-2xl font-bold text-success-600 mt-2">
                {formatPercentage(overview.average_open_rate)}
              </p>
            </CardBody>
          </Card>
        </div>

        {/* Performance Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Last 7 Days */}
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold text-gray-900">Last 7 Days</h2>
            </CardHeader>
            <CardBody>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Emails Sent</span>
                  <span className="text-lg font-semibold text-gray-900">
                    {formatNumber(recentPerformance.last_7_days.emails_sent)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Emails Opened</span>
                  <span className="text-lg font-semibold text-success-600">
                    {formatNumber(recentPerformance.last_7_days.emails_opened)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Emails Clicked</span>
                  <span className="text-lg font-semibold text-primary-600">
                    {formatNumber(recentPerformance.last_7_days.emails_clicked)}
                  </span>
                </div>
                <div className="h-px bg-gray-200 my-4" />
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Open Rate</span>
                  <span className="text-lg font-semibold text-success-600">
                    {formatPercentage(recentPerformance.last_7_days.open_rate)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Click Rate</span>
                  <span className="text-lg font-semibold text-primary-600">
                    {formatPercentage(recentPerformance.last_7_days.click_rate)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Bounce Rate</span>
                  <span className="text-lg font-semibold text-danger-600">
                    {formatPercentage(recentPerformance.last_7_days.bounce_rate)}
                  </span>
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Last 30 Days */}
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold text-gray-900">Last 30 Days</h2>
            </CardHeader>
            <CardBody>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Emails Sent</span>
                  <span className="text-lg font-semibold text-gray-900">
                    {formatNumber(recentPerformance.last_30_days.emails_sent)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Emails Opened</span>
                  <span className="text-lg font-semibold text-success-600">
                    {formatNumber(recentPerformance.last_30_days.emails_opened)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Emails Clicked</span>
                  <span className="text-lg font-semibold text-primary-600">
                    {formatNumber(recentPerformance.last_30_days.emails_clicked)}
                  </span>
                </div>
                <div className="h-px bg-gray-200 my-4" />
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Open Rate</span>
                  <span className="text-lg font-semibold text-success-600">
                    {formatPercentage(recentPerformance.last_30_days.open_rate)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Click Rate</span>
                  <span className="text-lg font-semibold text-primary-600">
                    {formatPercentage(recentPerformance.last_30_days.click_rate)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Bounce Rate</span>
                  <span className="text-lg font-semibold text-danger-600">
                    {formatPercentage(recentPerformance.last_30_days.bounce_rate)}
                  </span>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Campaigns by Status */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-gray-900">Campaigns by Status</h2>
          </CardHeader>
          <CardBody>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {Object.entries(campaignsByStatus).map(([status, count]: [string, any]) => (
                <div key={status} className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-900">{count}</p>
                  <p className="text-xs text-gray-600 mt-1 capitalize">{status}</p>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>

        {/* Top Performing Campaigns */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-gray-900">Top Performing Campaigns</h2>
          </CardHeader>
          <CardBody>
            <div className="space-y-4">
              {topCampaigns.map((campaign: any, index: number) => (
                <div
                  key={campaign.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center justify-center w-10 h-10 bg-primary-100 text-primary-700 rounded-lg font-bold">
                      #{index + 1}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{campaign.name}</p>
                      <p className="text-xs text-gray-600">
                        {formatNumber(campaign.emails_sent)} emails sent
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
                  </div>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>

        {/* Email Activity Chart */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-gray-900">Email Activity (Last 7 Days)</h2>
          </CardHeader>
          <CardBody>
            <div className="space-y-3">
              {emailActivity.map((day: any) => {
                const maxValue = Math.max(
                  ...emailActivity.map((d: any) => d.sent)
                );
                return (
                  <div key={day.date} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-gray-900">{day.date}</span>
                      <div className="flex items-center space-x-4 text-xs text-gray-600">
                        <span>Sent: {formatNumber(day.sent)}</span>
                        <span className="text-success-600">Opened: {formatNumber(day.opened)}</span>
                        <span className="text-primary-600">Clicked: {formatNumber(day.clicked)}</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-gray-600 h-full"
                          style={{ width: `${(day.sent / maxValue) * 100}%` }}
                        />
                      </div>
                      <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-success-500 h-full"
                          style={{ width: day.sent > 0 ? `${(day.opened / day.sent) * 100}%` : '0%' }}
                        />
                      </div>
                      <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-primary-500 h-full"
                          style={{ width: day.sent > 0 ? `${(day.clicked / day.sent) * 100}%` : '0%' }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-center space-x-6 mt-6 pt-6 border-t border-gray-200">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-gray-600 rounded-full" />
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
          </CardBody>
        </Card>
      </div>
    </DashboardLayout>
  );
}
