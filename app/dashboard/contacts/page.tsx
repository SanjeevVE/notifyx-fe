'use client';

import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHeadCell, TableCell } from '@/components/ui/Table';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { contactsApi, emailApi } from '@/lib/api';

interface ContactList {
  id: number;
  name: string;
  description?: string;
  contact_count: number;
  is_active: boolean;
  created_at: string;
}

export default function ContactsPage() {
  const [activeTab, setActiveTab] = useState<'contacts' | 'lists'>('contacts');
  const [contacts, setContacts] = useState<any[]>([]);
  const [contactLists, setContactLists] = useState<ContactList[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [selectedListForUpload, setSelectedListForUpload] = useState<number | null>(null);

  // Add Contact Modal
  const [addContactModalOpen, setAddContactModalOpen] = useState(false);
  const [newContact, setNewContact] = useState({
    email: '',
    full_name: '',
    company: '',
    phone: '',
  });
  const [addingContact, setAddingContact] = useState(false);

  // Test Email Modal
  const [testEmailModalOpen, setTestEmailModalOpen] = useState(false);
  const [selectedContact, setSelectedContact] = useState<any>(null);
  const [testEmail, setTestEmail] = useState({
    subject: 'Test Email from NotifyX',
    html_content: '<h1>Hello!</h1><p>This is a test email from NotifyX.</p>',
  });
  const [sendingTestEmail, setSendingTestEmail] = useState(false);

  // Contact List Modal
  const [listModalOpen, setListModalOpen] = useState(false);
  const [editingList, setEditingList] = useState<ContactList | null>(null);
  const [listFormData, setListFormData] = useState({ name: '', description: '' });
  const [savingList, setSavingList] = useState(false);

  // Manage Lists Modal (for a contact)
  const [manageListsModalOpen, setManageListsModalOpen] = useState(false);
  const [contactForLists, setContactForLists] = useState<any>(null);
  const [selectedListIds, setSelectedListIds] = useState<number[]>([]);
  const [currentListIds, setCurrentListIds] = useState<number[]>([]);
  const [savingListMembership, setSavingListMembership] = useState(false);
  const [loadingContactLists, setLoadingContactLists] = useState(false);

  // View List Contacts Modal
  const [viewListModalOpen, setViewListModalOpen] = useState(false);
  const [viewingList, setViewingList] = useState<ContactList | null>(null);
  const [listContacts, setListContacts] = useState<any[]>([]);
  const [loadingListContacts, setLoadingListContacts] = useState(false);

  useEffect(() => {
    if (activeTab === 'contacts') {
      loadContacts();
    } else {
      loadContactLists();
    }
  }, [search, filterStatus, activeTab]);

  const loadContacts = async () => {
    try {
      setLoading(true);
      const status = filterStatus === 'all' ? undefined : filterStatus;
      const response = await contactsApi.getAll(1, 100, search, status);
      setContacts(response?.items || response || []);
    } catch (error) {
      console.error('Failed to load contacts:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadContactLists = async () => {
    try {
      setLoading(true);
      const response = await contactsApi.getLists();
      setContactLists(response?.items || response || []);
    } catch (error) {
      console.error('Failed to load contact lists:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!uploadFile) return;

    try {
      setUploading(true);
      const result = await contactsApi.importContacts(uploadFile, selectedListForUpload || undefined);
      alert(`Import successful!\nImported: ${result.imported}\nFailed: ${result.failed}\nSkipped: ${result.skipped || 0}`);
      setUploadModalOpen(false);
      setUploadFile(null);
      setSelectedListForUpload(null);
      loadContacts();
      loadContactLists();
    } catch (error: any) {
      console.error('Failed to upload contacts:', error);
      alert(error.response?.data?.detail || 'Failed to upload contacts');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteContact = async (contactId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this contact?')) return;

    try {
      await contactsApi.delete(contactId);
      setContacts(contacts.filter(c => c.id !== contactId));
    } catch (error) {
      console.error('Failed to delete contact:', error);
      alert('Failed to delete contact');
    }
  };

  const handleAddContact = async () => {
    if (!newContact.email) {
      alert('Email is required');
      return;
    }

    try {
      setAddingContact(true);
      const created = await contactsApi.create(newContact);
      setContacts([created, ...contacts]);
      setAddContactModalOpen(false);
      setNewContact({ email: '', full_name: '', company: '', phone: '' });
      alert('Contact added successfully!');
    } catch (error: any) {
      console.error('Failed to add contact:', error);
      alert(error.response?.data?.detail || 'Failed to add contact');
    } finally {
      setAddingContact(false);
    }
  };

  const handleSendTestEmail = async () => {
    if (!selectedContact) return;

    try {
      setSendingTestEmail(true);
      await emailApi.send({
        to_email: selectedContact.email,
        to_name: selectedContact.full_name,
        subject: testEmail.subject,
        html_content: testEmail.html_content,
      });
      alert(`Test email sent successfully to ${selectedContact.email}!`);
      setTestEmailModalOpen(false);
      setSelectedContact(null);
    } catch (error: any) {
      console.error('Failed to send test email:', error);
      alert(error.response?.data?.detail || 'Failed to send test email');
    } finally {
      setSendingTestEmail(false);
    }
  };

  const openTestEmailModal = (contact: any, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedContact(contact);
    setTestEmailModalOpen(true);
  };

  // Contact List Functions
  const openListModal = (list?: ContactList) => {
    if (list) {
      setEditingList(list);
      setListFormData({ name: list.name, description: list.description || '' });
    } else {
      setEditingList(null);
      setListFormData({ name: '', description: '' });
    }
    setListModalOpen(true);
  };

  const handleSaveList = async () => {
    if (!listFormData.name.trim()) {
      alert('List name is required');
      return;
    }

    try {
      setSavingList(true);
      if (editingList) {
        await contactsApi.updateList(editingList.id, listFormData);
        setContactLists(contactLists.map(l =>
          l.id === editingList.id ? { ...l, ...listFormData } : l
        ));
      } else {
        const created = await contactsApi.createList(listFormData);
        setContactLists([created, ...contactLists]);
      }
      setListModalOpen(false);
      setEditingList(null);
      setListFormData({ name: '', description: '' });
    } catch (error: any) {
      console.error('Failed to save list:', error);
      alert(error.response?.data?.detail || 'Failed to save list');
    } finally {
      setSavingList(false);
    }
  };

  const handleDeleteList = async (listId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this list? Contacts will not be deleted.')) return;

    try {
      await contactsApi.deleteList(listId);
      setContactLists(contactLists.filter(l => l.id !== listId));
    } catch (error) {
      console.error('Failed to delete list:', error);
      alert('Failed to delete list');
    }
  };

  // Manage contact's list memberships
  const openManageListsModal = async (contact: any, e: React.MouseEvent) => {
    e.stopPropagation();
    setContactForLists(contact);
    setLoadingContactLists(true);
    setManageListsModalOpen(true);

    try {
      // Load all lists and the contact's current lists
      const [listsResponse, contactListsResponse] = await Promise.all([
        contactsApi.getLists(),
        contactsApi.getContactLists(contact.id)
      ]);
      const lists = listsResponse?.items || listsResponse || [];
      const currentLists = contactListsResponse || [];
      setContactLists(lists);
      const currentIds = currentLists.map((l: ContactList) => l.id);
      setCurrentListIds(currentIds);
      setSelectedListIds([]);
    } catch (error) {
      console.error('Failed to load lists:', error);
    } finally {
      setLoadingContactLists(false);
    }
  };

  // View contacts in a list
  const openViewListModal = async (list: ContactList) => {
    setViewingList(list);
    setLoadingListContacts(true);
    setViewListModalOpen(true);

    try {
      const contacts = await contactsApi.getListContacts(list.id);
      setListContacts(contacts || []);
    } catch (error) {
      console.error('Failed to load list contacts:', error);
    } finally {
      setLoadingListContacts(false);
    }
  };

  // Remove contact from a list (from manage modal)
  const handleRemoveFromList = async (listId: number) => {
    if (!contactForLists) return;

    try {
      await contactsApi.removeContactFromList(listId, contactForLists.id);
      setCurrentListIds(prev => prev.filter(id => id !== listId));
      loadContactLists(); // Refresh list counts
    } catch (error: any) {
      console.error('Failed to remove from list:', error);
      alert(error.response?.data?.detail || 'Failed to remove from list');
    }
  };

  // Remove contact from list (from view list modal)
  const handleRemoveContactFromViewedList = async (contactId: number) => {
    if (!viewingList) return;

    try {
      await contactsApi.removeContactFromList(viewingList.id, contactId);
      setListContacts(prev => prev.filter(c => c.id !== contactId));
      loadContactLists(); // Refresh list counts
    } catch (error: any) {
      console.error('Failed to remove contact from list:', error);
      alert(error.response?.data?.detail || 'Failed to remove contact');
    }
  };

  const handleToggleList = (listId: number) => {
    setSelectedListIds(prev =>
      prev.includes(listId)
        ? prev.filter(id => id !== listId)
        : [...prev, listId]
    );
  };

  const handleSaveListMembership = async () => {
    if (!contactForLists) return;

    try {
      setSavingListMembership(true);
      // Add contact to selected lists
      for (const listId of selectedListIds) {
        await contactsApi.addContactsToList(listId, [contactForLists.id]);
      }
      alert('Contact added to selected lists successfully!');
      setManageListsModalOpen(false);
      setContactForLists(null);
      setSelectedListIds([]);
      loadContactLists(); // Refresh list counts
    } catch (error: any) {
      console.error('Failed to update list membership:', error);
      alert(error.response?.data?.detail || 'Failed to update list membership');
    } finally {
      setSavingListMembership(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const statusCounts = {
    all: contacts.length,
    subscribed: contacts.filter(c => c.status === 'subscribed').length,
    unsubscribed: contacts.filter(c => c.status === 'unsubscribed').length,
    bounced: contacts.filter(c => c.status === 'bounced').length,
  };

  const getStatusBadge = (status: string) => {
    const variants: any = {
      subscribed: 'success',
      unsubscribed: 'gray',
      bounced: 'danger',
    };
    return <Badge variant={variants[status] || 'gray'}>{status}</Badge>;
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
            <p className="text-gray-600 text-sm">Loading...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-4 sm:space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Contacts</h1>
            <p className="text-sm text-gray-500 mt-1">
              Manage your email recipients and contact lists
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setUploadModalOpen(true)} className="w-full sm:w-auto">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              Import
            </Button>
            {activeTab === 'contacts' ? (
              <Button onClick={() => setAddContactModalOpen(true)} className="w-full sm:w-auto">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Add Contact
              </Button>
            ) : (
              <Button onClick={() => openListModal()} className="w-full sm:w-auto">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Create List
              </Button>
            )}
          </div>
        </div>

        {/* Main Tabs: Contacts vs Lists */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab('contacts')}
              className={`py-3 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'contacts'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              All Contacts
            </button>
            <button
              onClick={() => setActiveTab('lists')}
              className={`py-3 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'lists'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Contact Lists
              <span className="ml-2 px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-600">
                {contactLists.length}
              </span>
            </button>
          </nav>
        </div>

        {/* Contacts Tab */}
        {activeTab === 'contacts' && (
          <>
            {/* Search & Filter */}
            <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
              {/* Filter Tabs - Scrollable on mobile */}
              <div className="border-b border-gray-200 -mx-4 px-4 sm:mx-0 sm:px-0 sm:border-0 overflow-x-auto flex-shrink-0">
                <nav className="flex space-x-4 sm:space-x-1 min-w-max pb-px sm:pb-0">
                  {[
                    { key: 'all', label: 'All' },
                    { key: 'subscribed', label: 'Subscribed' },
                    { key: 'unsubscribed', label: 'Unsubscribed' },
                    { key: 'bounced', label: 'Bounced' },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      onClick={() => setFilterStatus(tab.key)}
                      className={`pb-3 sm:pb-0 px-1 sm:px-3 sm:py-1.5 border-b-2 sm:border-b-0 sm:rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                        filterStatus === tab.key
                          ? 'border-primary-600 text-primary-600 sm:bg-primary-50'
                          : 'border-transparent text-gray-500 hover:text-gray-700 sm:hover:bg-gray-100'
                      }`}
                    >
                      {tab.label}
                      <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-xs ${
                        filterStatus === tab.key
                          ? 'bg-primary-100 text-primary-700'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {statusCounts[tab.key as keyof typeof statusCounts]}
                      </span>
                    </button>
                  ))}
                </nav>
              </div>

              {/* Search */}
              <div className="flex-1 sm:max-w-xs sm:ml-auto">
                <Input
                  placeholder="Search contacts..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full"
                />
              </div>
            </div>

            {/* Contacts List */}
            <Card>
              <CardBody className="p-0">
                {contacts.length === 0 ? (
                  <EmptyState
                    icon={
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    }
                    title="No contacts found"
                    description={
                      search
                        ? 'No contacts match your search criteria'
                        : 'Get started by importing your contacts from CSV'
                    }
                    action={
                      !search
                        ? {
                            label: 'Import Contacts',
                            onClick: () => setUploadModalOpen(true),
                          }
                        : undefined
                    }
                  />
                ) : (
                  <>
                    {/* Mobile Card View */}
                    <div className="divide-y divide-gray-100 sm:hidden">
                      {contacts.map((contact) => (
                        <div key={contact.id} className="p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1 min-w-0 pr-2">
                              <h3 className="text-sm font-semibold text-gray-900 truncate">
                                {contact.full_name || 'No name'}
                              </h3>
                              <p className="text-xs text-gray-500 truncate mt-0.5">
                                {contact.email}
                              </p>
                            </div>
                            {getStatusBadge(contact.status)}
                          </div>
                          <div className="flex items-center justify-between mt-3">
                            <div className="flex items-center space-x-3 text-xs text-gray-500">
                              {contact.company && <span>{contact.company}</span>}
                              <span>{formatDate(contact.created_at)}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <button
                                onClick={(e) => openManageListsModal(contact, e)}
                                className="p-2 text-gray-400 hover:text-info-600 hover:bg-info-50 rounded-lg"
                                title="Manage Lists"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                                </svg>
                              </button>
                              <button
                                onClick={(e) => openTestEmailModal(contact, e)}
                                className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                              </button>
                              <button
                                onClick={(e) => handleDeleteContact(contact.id, e)}
                                className="p-2 text-gray-400 hover:text-danger-600 hover:bg-danger-50 rounded-lg"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </div>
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
                            <TableHeadCell>Company</TableHeadCell>
                            <TableHeadCell>Status</TableHeadCell>
                            <TableHeadCell>Emails Sent</TableHeadCell>
                            <TableHeadCell>Open Rate</TableHeadCell>
                            <TableHeadCell>Created</TableHeadCell>
                            <TableHeadCell>Actions</TableHeadCell>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {contacts.map((contact) => (
                            <TableRow key={contact.id}>
                              <TableCell>
                                <p className="font-medium text-gray-900">{contact.full_name || '-'}</p>
                              </TableCell>
                              <TableCell>
                                <p className="text-sm text-gray-900">{contact.email}</p>
                              </TableCell>
                              <TableCell>
                                <p className="text-sm text-gray-600">{contact.company || '-'}</p>
                              </TableCell>
                              <TableCell>
                                {getStatusBadge(contact.status)}
                              </TableCell>
                              <TableCell>
                                <span className="font-medium text-gray-900">
                                  {contact.total_emails_sent || 0}
                                </span>
                              </TableCell>
                              <TableCell>
                                {contact.total_emails_sent > 0 ? (
                                  <span className="font-medium text-success-600">
                                    {((contact.total_emails_opened / contact.total_emails_sent) * 100).toFixed(1)}%
                                  </span>
                                ) : (
                                  <span className="text-sm text-gray-400">-</span>
                                )}
                              </TableCell>
                              <TableCell>
                                <span className="text-sm text-gray-600">{formatDate(contact.created_at)}</span>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center space-x-1">
                                  <button
                                    onClick={(e) => openManageListsModal(contact, e)}
                                    className="p-1.5 text-gray-400 hover:text-info-600 hover:bg-info-50 rounded transition-colors"
                                    title="Manage Lists"
                                  >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                                    </svg>
                                  </button>
                                  <button
                                    onClick={(e) => openTestEmailModal(contact, e)}
                                    className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded transition-colors"
                                    title="Send Test Email"
                                  >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                  </button>
                                  <button
                                    onClick={(e) => handleDeleteContact(contact.id, e)}
                                    className="p-1.5 text-gray-400 hover:text-danger-600 hover:bg-danger-50 rounded transition-colors"
                                    title="Delete"
                                  >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                  </button>
                                </div>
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
          </>
        )}

        {/* Lists Tab */}
        {activeTab === 'lists' && (
          <Card>
            <CardBody className="p-0">
              {contactLists.length === 0 ? (
                <EmptyState
                  icon={
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                    </svg>
                  }
                  title="No contact lists"
                  description="Create lists to organize your contacts for targeted campaigns"
                  action={{
                    label: 'Create List',
                    onClick: () => openListModal(),
                  }}
                />
              ) : (
                <div className="divide-y divide-gray-100">
                  {contactLists.map((list) => (
                    <div
                      key={list.id}
                      className="p-4 hover:bg-gray-50 transition-colors cursor-pointer"
                      onClick={() => openViewListModal(list)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3">
                            <div className="flex items-center justify-center w-10 h-10 bg-primary-100 rounded-lg">
                              <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                              </svg>
                            </div>
                            <div>
                              <h3 className="text-sm font-semibold text-gray-900">{list.name}</h3>
                              {list.description && (
                                <p className="text-xs text-gray-500 mt-0.5">{list.description}</p>
                              )}
                              <div className="flex items-center gap-3 mt-1">
                                <span className="text-xs text-gray-500">
                                  {list.contact_count} contacts
                                </span>
                                <span className="text-xs text-gray-400">
                                  Created {formatDate(list.created_at)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openViewListModal(list);
                            }}
                            className="p-2 text-gray-400 hover:text-info-600 hover:bg-info-50 rounded-lg transition-colors"
                            title="View Contacts"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openListModal(list);
                            }}
                            className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                            title="Edit List"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button
                            onClick={(e) => handleDeleteList(list.id, e)}
                            className="p-2 text-gray-400 hover:text-danger-600 hover:bg-danger-50 rounded-lg transition-colors"
                            title="Delete List"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        )}
      </div>

      {/* Upload Modal */}
      <Modal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        title="Import Contacts"
        size="lg"
        footer={
          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 sm:gap-3">
            <Button
              variant="secondary"
              onClick={() => setUploadModalOpen(false)}
              disabled={uploading}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpload}
              isLoading={uploading}
              disabled={!uploadFile}
              className="w-full sm:w-auto"
            >
              {uploading ? 'Uploading...' : 'Upload'}
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="p-3 sm:p-4 bg-info-50 border border-info-200 rounded-lg">
            <div className="flex items-start justify-between">
              <div className="flex items-start">
                <svg className="w-5 h-5 text-info-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                <div className="ml-3">
                  <h4 className="text-xs font-semibold text-info-900">File Format Requirements</h4>
                  <ul className="text-xs text-info-700 mt-1 list-disc list-inside space-y-0.5">
                    <li>CSV format only</li>
                    <li>Required column: <strong>email</strong></li>
                    <li>Optional: <strong>full_name</strong>, <strong>company</strong>, <strong>phone</strong></li>
                  </ul>
                </div>
              </div>
              <button
                onClick={() => contactsApi.downloadSampleCsv()}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-info-700 bg-info-100 hover:bg-info-200 rounded-lg transition-colors whitespace-nowrap"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download Sample
              </button>
            </div>
          </div>

          {/* Add to list option */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Add to Contact List (Optional)
            </label>
            <select
              value={selectedListForUpload || ''}
              onChange={(e) => setSelectedListForUpload(e.target.value ? parseInt(e.target.value) : null)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="">No list selected</option>
              {contactLists.map((list) => (
                <option key={list.id} value={list.id}>{list.name}</option>
              ))}
            </select>
          </div>

          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 sm:p-8 text-center hover:border-primary-500 transition-colors">
            <input
              type="file"
              id="contact-file-upload"
              accept=".csv"
              onChange={handleFileChange}
              className="hidden"
            />
            <label htmlFor="contact-file-upload" className="cursor-pointer">
              <svg
                className="mx-auto h-10 w-10 sm:h-12 sm:w-12 text-gray-400"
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
                CSV files only
              </p>
            </label>
          </div>

          {uploadFile && (
            <div className="flex items-center justify-between p-3 sm:p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3 min-w-0">
                <div className="flex items-center justify-center w-10 h-10 bg-primary-100 rounded-lg flex-shrink-0">
                  <svg className="w-5 h-5 text-primary-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{uploadFile.name}</p>
                  <p className="text-xs text-gray-500">
                    {(uploadFile.size / 1024).toFixed(2)} KB
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setUploadFile(null)}
                className="p-1.5 text-gray-400 hover:text-danger-600 flex-shrink-0"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </Modal>

      {/* Add Contact Modal */}
      <Modal
        isOpen={addContactModalOpen}
        onClose={() => setAddContactModalOpen(false)}
        title="Add New Contact"
        size="md"
        footer={
          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 sm:gap-3">
            <Button
              variant="secondary"
              onClick={() => setAddContactModalOpen(false)}
              disabled={addingContact}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddContact}
              isLoading={addingContact}
              disabled={!newContact.email}
              className="w-full sm:w-auto"
            >
              {addingContact ? 'Adding...' : 'Add Contact'}
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email <span className="text-danger-500">*</span>
            </label>
            <Input
              type="email"
              placeholder="contact@example.com"
              value={newContact.email}
              onChange={(e) => setNewContact({ ...newContact, email: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <Input
              placeholder="John Doe"
              value={newContact.full_name}
              onChange={(e) => setNewContact({ ...newContact, full_name: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Company</label>
            <Input
              placeholder="Acme Corp"
              value={newContact.company}
              onChange={(e) => setNewContact({ ...newContact, company: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
            <Input
              placeholder="+1 (555) 123-4567"
              value={newContact.phone}
              onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
            />
          </div>
        </div>
      </Modal>

      {/* Test Email Modal */}
      <Modal
        isOpen={testEmailModalOpen}
        onClose={() => {
          setTestEmailModalOpen(false);
          setSelectedContact(null);
        }}
        title="Send Test Email"
        size="lg"
        footer={
          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 sm:gap-3">
            <Button
              variant="secondary"
              onClick={() => {
                setTestEmailModalOpen(false);
                setSelectedContact(null);
              }}
              disabled={sendingTestEmail}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSendTestEmail}
              isLoading={sendingTestEmail}
              className="w-full sm:w-auto"
            >
              {sendingTestEmail ? 'Sending...' : 'Send Test Email'}
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          {selectedContact && (
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Sending to:</p>
              <p className="font-medium text-gray-900">
                {selectedContact.full_name || selectedContact.email}
              </p>
              <p className="text-sm text-gray-500">{selectedContact.email}</p>
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
            <Input
              placeholder="Email subject"
              value={testEmail.subject}
              onChange={(e) => setTestEmail({ ...testEmail, subject: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Content (HTML)</label>
            <textarea
              rows={6}
              className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 text-sm"
              placeholder="<h1>Hello!</h1><p>Your email content here...</p>"
              value={testEmail.html_content}
              onChange={(e) => setTestEmail({ ...testEmail, html_content: e.target.value })}
            />
          </div>
        </div>
      </Modal>

      {/* Create/Edit List Modal */}
      <Modal
        isOpen={listModalOpen}
        onClose={() => {
          setListModalOpen(false);
          setEditingList(null);
          setListFormData({ name: '', description: '' });
        }}
        title={editingList ? 'Edit Contact List' : 'Create Contact List'}
        size="md"
        footer={
          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 sm:gap-3">
            <Button
              variant="secondary"
              onClick={() => {
                setListModalOpen(false);
                setEditingList(null);
                setListFormData({ name: '', description: '' });
              }}
              disabled={savingList}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveList}
              isLoading={savingList}
              disabled={!listFormData.name.trim()}
              className="w-full sm:w-auto"
            >
              {savingList ? 'Saving...' : editingList ? 'Update List' : 'Create List'}
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              List Name <span className="text-danger-500">*</span>
            </label>
            <Input
              placeholder="e.g., Newsletter Subscribers"
              value={listFormData.name}
              onChange={(e) => setListFormData({ ...listFormData, name: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              rows={3}
              className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 text-sm"
              placeholder="Optional description for this list..."
              value={listFormData.description}
              onChange={(e) => setListFormData({ ...listFormData, description: e.target.value })}
            />
          </div>
        </div>
      </Modal>

      {/* Manage Lists Modal (for a contact) */}
      <Modal
        isOpen={manageListsModalOpen}
        onClose={() => {
          setManageListsModalOpen(false);
          setContactForLists(null);
          setSelectedListIds([]);
          setCurrentListIds([]);
        }}
        title="Manage Contact Lists"
        size="md"
        footer={
          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 sm:gap-3">
            <Button
              variant="secondary"
              onClick={() => {
                setManageListsModalOpen(false);
                setContactForLists(null);
                setSelectedListIds([]);
                setCurrentListIds([]);
              }}
              disabled={savingListMembership}
              className="w-full sm:w-auto"
            >
              Close
            </Button>
            {selectedListIds.length > 0 && (
              <Button
                onClick={handleSaveListMembership}
                isLoading={savingListMembership}
                className="w-full sm:w-auto"
              >
                {savingListMembership ? 'Adding...' : `Add to ${selectedListIds.length} List${selectedListIds.length !== 1 ? 's' : ''}`}
              </Button>
            )}
          </div>
        }
      >
        <div className="space-y-4">
          {contactForLists && (
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Contact:</p>
              <p className="font-medium text-gray-900">
                {contactForLists.full_name || contactForLists.email}
              </p>
              <p className="text-sm text-gray-500">{contactForLists.email}</p>
            </div>
          )}

          {loadingContactLists ? (
            <div className="flex justify-center py-8">
              <svg className="animate-spin h-6 w-6 text-primary-600" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            </div>
          ) : (
            <>
              {/* Current Lists */}
              {currentListIds.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Current Lists ({currentListIds.length})
                  </label>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {contactLists
                      .filter(list => currentListIds.includes(list.id))
                      .map((list) => (
                        <div
                          key={list.id}
                          className="flex items-center justify-between p-3 border border-success-200 bg-success-50 rounded-lg"
                        >
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-success-100 rounded-lg flex items-center justify-center">
                              <svg className="w-4 h-4 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">{list.name}</p>
                              <p className="text-xs text-gray-500">{list.contact_count} contacts</p>
                            </div>
                          </div>
                          <button
                            onClick={() => handleRemoveFromList(list.id)}
                            className="p-1.5 text-danger-500 hover:text-danger-700 hover:bg-danger-50 rounded transition-colors"
                            title="Remove from list"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* Available Lists */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {currentListIds.length > 0 ? 'Add to More Lists' : 'Add to Lists'}
                </label>
                {contactLists.filter(list => !currentListIds.includes(list.id)).length === 0 ? (
                  <div className="text-center py-6 text-gray-500">
                    <p className="text-sm">{currentListIds.length > 0 ? 'Contact is in all available lists' : 'No lists available'}</p>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="mt-2"
                      onClick={() => {
                        setManageListsModalOpen(false);
                        openListModal();
                      }}
                    >
                      Create a List
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {contactLists
                      .filter(list => !currentListIds.includes(list.id))
                      .map((list) => (
                        <div
                          key={list.id}
                          onClick={() => handleToggleList(list.id)}
                          className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-colors ${
                            selectedListIds.includes(list.id)
                              ? 'border-primary-500 bg-primary-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className="flex items-center space-x-3">
                            <input
                              type="checkbox"
                              checked={selectedListIds.includes(list.id)}
                              onChange={() => {}}
                              className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                            />
                            <div>
                              <p className="text-sm font-medium text-gray-900">{list.name}</p>
                              <p className="text-xs text-gray-500">{list.contact_count} contacts</p>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </Modal>

      {/* View List Contacts Modal */}
      <Modal
        isOpen={viewListModalOpen}
        onClose={() => {
          setViewListModalOpen(false);
          setViewingList(null);
          setListContacts([]);
        }}
        title={viewingList ? `${viewingList.name} - Contacts` : 'List Contacts'}
        size="lg"
        footer={
          <Button
            variant="secondary"
            onClick={() => {
              setViewListModalOpen(false);
              setViewingList(null);
              setListContacts([]);
            }}
            className="w-full sm:w-auto"
          >
            Close
          </Button>
        }
      >
        <div className="space-y-4">
          {loadingListContacts ? (
            <div className="flex justify-center py-8">
              <svg className="animate-spin h-6 w-6 text-primary-600" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            </div>
          ) : listContacts.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <svg className="mx-auto h-12 w-12 text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <p className="text-sm">No contacts in this list</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {listContacts.map((contact) => (
                <div
                  key={contact.id}
                  className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                      <span className="text-sm font-medium text-primary-700">
                        {(contact.full_name || contact.email).charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{contact.full_name || 'No name'}</p>
                      <p className="text-xs text-gray-500">{contact.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {getStatusBadge(contact.status)}
                    <button
                      onClick={() => handleRemoveContactFromViewedList(contact.id)}
                      className="p-1.5 text-danger-500 hover:text-danger-700 hover:bg-danger-50 rounded transition-colors"
                      title="Remove from list"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>
    </DashboardLayout>
  );
}
