// ============= Field Types =============

export type FieldType = 'text' | 'number' | 'date' | 'boolean' | 'select' | 'multi_select';

export interface FieldOption {
  value: string;
  label: string;
}

export interface ValidationRules {
  min_length?: number;
  max_length?: number;
  pattern?: string;
  min_value?: number;
  max_value?: number;
}

export interface ContactField {
  id: number;
  organization_id: number;
  field_key: string;
  display_name: string;
  description?: string;
  field_type: FieldType;
  is_system_field: boolean;
  is_required: boolean;
  is_unique: boolean;
  default_value?: string;
  options?: FieldOption[];
  validation_rules?: ValidationRules;
  usage_count: number;
  display_order: number;
  created_at: string;
  updated_at?: string;
}

export interface ContactFieldCreate {
  display_name: string;
  field_key?: string;
  field_type?: FieldType;
  description?: string;
  is_required?: boolean;
  is_unique?: boolean;
  default_value?: string;
  options?: FieldOption[];
  validation_rules?: ValidationRules;
}

export interface ContactFieldUpdate {
  display_name?: string;
  description?: string;
  is_required?: boolean;
  default_value?: string;
  options?: FieldOption[];
  validation_rules?: ValidationRules;
  display_order?: number;
}

export interface ContactFieldListResponse {
  items: ContactField[];
  total: number;
}

// ============= Import Types =============

export type ImportJobStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';

export interface ColumnMapping {
  source_column: string;
  target_field: string;
  create_field?: boolean;
  field_type?: FieldType;
}

export interface ImportOptions {
  skip_duplicates?: boolean;
  update_existing?: boolean;
  list_id?: number;
}

export interface ImportUploadResponse {
  import_job_id: number;
  file_name: string;
  columns: string[];
  preview_rows: Record<string, any>[];
  total_rows: number;
  suggested_mappings: Record<string, string>;
}

export interface ImportStartRequest {
  mappings: ColumnMapping[];
  options?: ImportOptions;
}

export interface ImportError {
  row: number;
  email?: string;
  error: string;
  field?: string;
}

export interface ImportJob {
  id: number;
  organization_id: number;
  file_name: string;
  status: ImportJobStatus;
  total_rows: number;
  processed_rows: number;
  imported_count: number;
  updated_count: number;
  skipped_count: number;
  failed_count: number;
  progress_percentage: number;
  errors?: ImportError[];
  error_message?: string;
  created_at: string;
  started_at?: string;
  completed_at?: string;
}

export interface ImportJobBrief {
  id: number;
  file_name: string;
  status: ImportJobStatus;
  total_rows: number;
  imported_count: number;
  failed_count: number;
  progress_percentage: number;
  created_at: string;
  completed_at?: string;
}

export interface PaginatedImportJobs {
  items: ImportJobBrief[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

// ============= Contact Types =============

export type ContactStatus = 'subscribed' | 'unsubscribed' | 'bounced' | 'complained';

export interface Contact {
  id: number;
  organization_id: number;
  email: string;
  full_name?: string;
  company?: string;
  phone?: string;
  status: ContactStatus;
  custom_fields?: Record<string, any>;
  tags?: string[];
  total_emails_sent: number;
  total_emails_opened: number;
  total_emails_clicked: number;
  last_email_sent_at?: string;
  last_email_opened_at?: string;
  unsubscribed_at?: string;
  bounce_count: number;
  created_at: string;
  updated_at?: string;
}

export interface ContactCreate {
  email: string;
  full_name?: string;
  company?: string;
  phone?: string;
  custom_fields?: Record<string, any>;
  tags?: string[];
}

export interface ContactUpdate {
  email?: string;
  full_name?: string;
  company?: string;
  phone?: string;
  status?: ContactStatus;
  custom_fields?: Record<string, any>;
  tags?: string[];
}

export interface ContactList {
  id: number;
  organization_id: number;
  name: string;
  description?: string;
  is_active: boolean;
  contact_count: number;
  created_at: string;
  updated_at?: string;
}

export interface PaginatedContacts {
  items: Contact[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}
