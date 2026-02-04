'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { emailApi } from '@/lib/api';

interface EmailLog {
  id: number;
  campaign_id: number | null;
  campaign_name: string | null;
  contact_id: number | null;
  recipient_email: string;
  recipient_name: string | null;
  subject: string;
  status: string;
  ses_message_id: string | null;
  error_message: string | null;
  created_at: string;
  queued_at: string | null;
  sent_at: string | null;
  delivered_at: string | null;
  opened_at: string | null;
  clicked_at: string | null;
  bounced_at: string | null;
  open_count: number;
  click_count: number;
  events: Array<{
    id: number;
    event_type: string;
    timestamp: string;
    event_data?: any;
  }>;
}

interface LogsResponse {
  items: EmailLog[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
  total_sent: number;
  total_delivered: number;
  total_opened: number;
  total_clicked: number;
  total_bounced: number;
  total_failed: number;
}

export default function EmailLogsPage() {
  const [logs, setLogs] = useState<EmailLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total_sent: 0,
    total_delivered: 0,
    total_opened: 0,
    total_clicked: 0,
    total_bounced: 0,
    total_failed: 0,
  });
  const [pagination, setPagination] = useState({
    page: 1,
    page_size: 50,
    total: 0,
    total_pages: 0,
  });
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    days: '',
  });
  const [selectedLog, setSelectedLog] = useState<EmailLog | null>(null);

  useEffect(() => {
    loadLogs();
  }, [pagination.page, filters.status, filters.days]);

  const loadLogs = async () => {
    try {
      setLoading(true);
      const params: any = {
        page: pagination.page,
        page_size: pagination.page_size,
      };

      if (filters.search) params.search = filters.search;
      if (filters.status) params.status = filters.status;
      if (filters.days) params.days = parseInt(filters.days);

      const response: LogsResponse = await emailApi.getLogs(params);

      setLogs(response.items || []);
      setPagination({
        page: response.page,
        page_size: response.page_size,
        total: response.total,
        total_pages: response.total_pages,
      });
      setStats({
        total_sent: response.total_sent || 0,
        total_delivered: response.total_delivered || 0,
        total_opened: response.total_opened || 0,
        total_clicked: response.total_clicked || 0,
        total_bounced: response.total_bounced || 0,
        total_failed: response.total_failed || 0,
      });
    } catch (error) {
      console.error('Failed to load logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPagination(prev => ({ ...prev, page: 1 }));
    loadLogs();
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      sent: 'bg-success-100 text-success-800',
      delivered: 'bg-success-100 text-success-800',
      pending: 'bg-warning-100 text-warning-800',
      queued: 'bg-info-100 text-info-800',
      failed: 'bg-danger-100 text-danger-800',
      bounced: 'bg-danger-100 text-danger-800',
      complained: 'bg-danger-100 text-danger-800',
    };
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${styles[status] || 'bg-gray-100 text-gray-800'}`}>
        {status}
      </span>
    );
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString();
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Email Logs</h1>
            <p className="text-sm text-gray-600 mt-1">
              Track all sent emails and their delivery status
            </p>
          </div>
          <Button onClick={loadLogs} variant="secondary">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <Card>
            <CardBody className="p-4 text-center">
              <p className="text-2xl font-bold text-primary-600">{stats.total_sent}</p>
              <p className="text-xs text-gray-500">Sent</p>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="p-4 text-center">
              <p className="text-2xl font-bold text-success-600">{stats.total_delivered}</p>
              <p className="text-xs text-gray-500">Delivered</p>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="p-4 text-center">
              <p className="text-2xl font-bold text-info-600">{stats.total_opened}</p>
              <p className="text-xs text-gray-500">Opened</p>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="p-4 text-center">
              <p className="text-2xl font-bold text-purple-600">{stats.total_clicked}</p>
              <p className="text-xs text-gray-500">Clicked</p>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="p-4 text-center">
              <p className="text-2xl font-bold text-warning-600">{stats.total_bounced}</p>
              <p className="text-xs text-gray-500">Bounced</p>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="p-4 text-center">
              <p className="text-2xl font-bold text-danger-600">{stats.total_failed}</p>
              <p className="text-xs text-gray-500">Failed</p>
            </CardBody>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardBody>
            <form onSubmit={handleSearch} className="flex flex-wrap gap-4 items-end">
              <div className="flex-1 min-w-[200px]">
                <Input
                  placeholder="Search by email or subject..."
                  value={filters.search}
                  onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                />
              </div>
              <div className="w-40">
                <select
                  value={filters.status}
                  onChange={(e) => {
                    setFilters(prev => ({ ...prev, status: e.target.value }));
                    setPagination(prev => ({ ...prev, page: 1 }));
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">All Status</option>
                  <option value="sent">Sent</option>
                  <option value="delivered">Delivered</option>
                  <option value="pending">Pending</option>
                  <option value="queued">Queued</option>
                  <option value="failed">Failed</option>
                  <option value="bounced">Bounced</option>
                </select>
              </div>
              <div className="w-40">
                <select
                  value={filters.days}
                  onChange={(e) => {
                    setFilters(prev => ({ ...prev, days: e.target.value }));
                    setPagination(prev => ({ ...prev, page: 1 }));
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">All Time</option>
                  <option value="1">Last 24 Hours</option>
                  <option value="7">Last 7 Days</option>
                  <option value="30">Last 30 Days</option>
                  <option value="90">Last 90 Days</option>
                </select>
              </div>
              <Button type="submit">Search</Button>
            </form>
          </CardBody>
        </Card>

        {/* Logs Table */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">
                Email Activity ({pagination.total} total)
              </h3>
            </div>
          </CardHeader>
          <CardBody className="p-0">
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
              </div>
            ) : logs.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                <svg className="w-16 h-16 mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <p className="text-lg font-medium">No email logs found</p>
                <p className="text-sm">Sent emails will appear here with their status</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Recipient
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Subject
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Campaign
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Sent At
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {logs.map((log) => (
                      <tr key={log.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <p className="text-sm font-medium text-gray-900">{log.recipient_email}</p>
                            {log.recipient_name && (
                              <p className="text-xs text-gray-500">{log.recipient_name}</p>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm text-gray-900 truncate max-w-[250px]" title={log.subject}>
                            {log.subject}
                          </p>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {log.campaign_name ? (
                            <span className="text-sm text-primary-600">{log.campaign_name}</span>
                          ) : (
                            <span className="text-sm text-gray-400">Single Email</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getStatusBadge(log.status)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatDate(log.sent_at || log.created_at)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <button
                            onClick={() => setSelectedLog(log)}
                            className="text-primary-600 hover:text-primary-900 text-sm font-medium"
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            {pagination.total_pages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
                <p className="text-sm text-gray-500">
                  Page {pagination.page} of {pagination.total_pages}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={pagination.page === 1}
                    onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={pagination.page >= pagination.total_pages}
                    onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </CardBody>
        </Card>

        {/* Details Modal */}
        {selectedLog && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4">
              <div className="fixed inset-0 bg-gray-900/50" onClick={() => setSelectedLog(null)} />
              <div className="relative bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">Email Details</h3>
                  <button
                    onClick={() => setSelectedLog(null)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <div className="p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wider">Recipient</p>
                      <p className="text-sm font-medium">{selectedLog.recipient_email}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wider">Status</p>
                      <div className="mt-1">{getStatusBadge(selectedLog.status)}</div>
                    </div>
                    <div className="col-span-2">
                      <p className="text-xs text-gray-500 uppercase tracking-wider">Subject</p>
                      <p className="text-sm font-medium">{selectedLog.subject}</p>
                    </div>
                    {selectedLog.campaign_name && (
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wider">Campaign</p>
                        <p className="text-sm font-medium text-primary-600">{selectedLog.campaign_name}</p>
                      </div>
                    )}
                    {selectedLog.ses_message_id && (
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wider">SES Message ID</p>
                        <p className="text-xs font-mono text-gray-600 break-all">{selectedLog.ses_message_id}</p>
                      </div>
                    )}
                  </div>

                  <div className="border-t border-gray-200 pt-4">
                    <p className="text-xs text-gray-500 uppercase tracking-wider mb-3">Timeline</p>
                    <div className="space-y-3">
                      {selectedLog.created_at && (
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                          <p className="text-sm"><span className="font-medium">Created:</span> {formatDate(selectedLog.created_at)}</p>
                        </div>
                      )}
                      {selectedLog.queued_at && (
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 bg-info-400 rounded-full"></div>
                          <p className="text-sm"><span className="font-medium">Queued:</span> {formatDate(selectedLog.queued_at)}</p>
                        </div>
                      )}
                      {selectedLog.sent_at && (
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 bg-primary-400 rounded-full"></div>
                          <p className="text-sm"><span className="font-medium">Sent:</span> {formatDate(selectedLog.sent_at)}</p>
                        </div>
                      )}
                      {selectedLog.delivered_at && (
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 bg-success-400 rounded-full"></div>
                          <p className="text-sm"><span className="font-medium">Delivered:</span> {formatDate(selectedLog.delivered_at)}</p>
                        </div>
                      )}
                      {selectedLog.opened_at && (
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                          <p className="text-sm"><span className="font-medium">Opened:</span> {formatDate(selectedLog.opened_at)} ({selectedLog.open_count} times)</p>
                        </div>
                      )}
                      {selectedLog.clicked_at && (
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 bg-indigo-400 rounded-full"></div>
                          <p className="text-sm"><span className="font-medium">Clicked:</span> {formatDate(selectedLog.clicked_at)} ({selectedLog.click_count} times)</p>
                        </div>
                      )}
                      {selectedLog.bounced_at && (
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 bg-danger-400 rounded-full"></div>
                          <p className="text-sm"><span className="font-medium">Bounced:</span> {formatDate(selectedLog.bounced_at)}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {selectedLog.error_message && (
                    <div className="border-t border-gray-200 pt-4">
                      <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Error Message</p>
                      <div className="p-3 bg-danger-50 border border-danger-200 rounded-lg">
                        <p className="text-sm text-danger-800">{selectedLog.error_message}</p>
                      </div>
                    </div>
                  )}

                  {selectedLog.events && selectedLog.events.length > 0 && (
                    <div className="border-t border-gray-200 pt-4">
                      <p className="text-xs text-gray-500 uppercase tracking-wider mb-3">Events</p>
                      <div className="space-y-2">
                        {selectedLog.events.map((event) => (
                          <div key={event.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                            <span className="text-sm font-medium capitalize">{event.event_type}</span>
                            <span className="text-xs text-gray-500">{formatDate(event.timestamp)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-xl">
                  <Button variant="secondary" onClick={() => setSelectedLog(null)}>
                    Close
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
