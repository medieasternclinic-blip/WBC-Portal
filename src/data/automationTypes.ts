export type StaffRoleId =
  | 'super_admin'
  | 'country_manager'
  | 'state_manager'
  | 'city_coordinator'
  | 'finance_manager'
  | 'membership_manager'
  | 'marketing_manager';

export const STAFF_ROLE_LABELS: Record<StaffRoleId, string> = {
  super_admin: 'Super Admin',
  country_manager: 'Country Manager',
  state_manager: 'State Manager',
  city_coordinator: 'City Coordinator',
  finance_manager: 'Finance Manager',
  membership_manager: 'Membership Manager',
  marketing_manager: 'Marketing Manager',
};

export interface StaffRoleRecord {
  uid: string;
  email: string;
  displayName: string;
  role: StaffRoleId;
  assignedCountry: string;
  assignedRegion: string;
  assignedCity: string;
  status: 'active' | 'suspended';
  grantedByUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type AutomationTabId =
  | 'overview'
  | 'workflows'
  | 'membership'
  | 'registration'
  | 'payments'
  | 'email'
  | 'whatsapp'
  | 'crm'
  | 'referrals'
  | 'commissions'
  | 'certificates'
  | 'digital-id'
  | 'renewals'
  | 'coordinators'
  | 'ambassadors'
  | 'jv'
  | 'events'
  | 'tasks'
  | 'reports'
  | 'logs'
  | 'roles'
  | 'settings';

export const ROLE_ALLOWED_TABS: Record<StaffRoleId, AutomationTabId[]> = {
  super_admin: [
    'overview', 'workflows', 'membership', 'registration', 'payments',
    'email', 'whatsapp', 'crm', 'referrals', 'commissions',
    'certificates', 'digital-id', 'renewals', 'coordinators', 'ambassadors',
    'jv', 'events', 'tasks', 'reports', 'logs', 'roles', 'settings',
  ],
  country_manager: [
    'overview', 'membership', 'registration', 'crm', 'referrals',
    'coordinators', 'ambassadors', 'jv', 'events', 'tasks', 'reports', 'logs',
  ],
  state_manager: [
    'overview', 'membership', 'crm', 'referrals', 'coordinators',
    'events', 'tasks', 'reports',
  ],
  city_coordinator: [
    'overview', 'registration', 'crm', 'referrals', 'events', 'tasks',
  ],
  finance_manager: [
    'overview', 'payments', 'referrals', 'commissions', 'reports', 'logs',
  ],
  membership_manager: [
    'overview', 'membership', 'registration', 'certificates',
    'digital-id', 'renewals', 'email', 'whatsapp', 'tasks', 'reports',
  ],
  marketing_manager: [
    'overview', 'email', 'whatsapp', 'crm', 'events', 'tasks', 'reports',
  ],
};

export type WorkflowTrigger =
  | 'user_registered'
  | 'payment_verified'
  | 'membership_approved'
  | 'membership_expiring_30d'
  | 'membership_expiring_7d'
  | 'lead_created'
  | 'event_registered'
  | 'commission_created'
  | 'manual';

export const WORKFLOW_TRIGGER_LABELS: Record<WorkflowTrigger, string> = {
  user_registered: 'New User / Member Registered',
  payment_verified: 'Payment Verified by Finance',
  membership_approved: 'Membership Approved',
  membership_expiring_30d: 'Membership Expiring in 30 Days',
  membership_expiring_7d: 'Membership Expiring in 7 Days',
  lead_created: 'New CRM Lead Captured',
  event_registered: 'New Event Registration',
  commission_created: 'New Referral Commission Logged',
  manual: 'Manual Run Trigger',
};

export type WorkflowActionType =
  | 'generate_app_number'
  | 'notify_admin_log'
  | 'prepare_email_draft'
  | 'prepare_whatsapp_draft'
  | 'calculate_commission'
  | 'generate_digital_id'
  | 'create_followup_task'
  | 'issue_certificate';

export const WORKFLOW_ACTION_LABELS: Record<WorkflowActionType, string> = {
  generate_app_number: 'Generate Unique Application Number',
  notify_admin_log: 'Log Admin Notification & Alert',
  prepare_email_draft: 'Prepare Free Email Draft (mailto)',
  prepare_whatsapp_draft: 'Prepare Free WhatsApp Draft (wa.me)',
  calculate_commission: 'Calculate Referral Commission (Verified Only)',
  generate_digital_id: 'Generate Digital Membership ID + QR',
  create_followup_task: 'Create Follow-Up Task',
  issue_certificate: 'Mark Certificate Ready to Print',
};

export interface AutomationWorkflow {
  id: string;
  name: string;
  trigger: WorkflowTrigger;
  conditionField: string;
  conditionValue: string;
  actionType: WorkflowActionType;
  requiresApproval: boolean;
  notifyEmail: boolean;
  notifyWhatsApp: boolean;
  scheduleCron: string;
  enabled: boolean;
  templateId: string;
  runCount: number;
  failCount: number;
  lastRunAt?: unknown;
  createdByUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type RunStatus =
  | 'success'
  | 'pending_approval'
  | 'manual_handoff'
  | 'not_configured'
  | 'failed';

export interface AutomationRunRecord {
  id: string;
  workflowId: string;
  workflowName: string;
  trigger: string;
  status: RunStatus;
  targetRef: string;
  summary: string;
  errorMessage: string;
  actorUid: string;
  actorEmail: string;
  createdAt?: unknown;
}

export type TemplateCategory =
  | 'welcome'
  | 'registration'
  | 'status_update'
  | 'payment_receipt'
  | 'expiry_reminder'
  | 'event_invite'
  | 'business_opportunity'
  | 'coordinator_notice';

export const TEMPLATE_CATEGORY_LABELS: Record<TemplateCategory, string> = {
  welcome: 'Welcome Email / Message',
  registration: 'Registration Confirmation',
  status_update: 'Application Status Update',
  payment_receipt: 'Payment Receipt',
  expiry_reminder: 'Membership Expiry Reminder',
  event_invite: 'Event Invitation',
  business_opportunity: 'Business Opportunity',
  coordinator_notice: 'Coordinator Notification',
};

export interface AutomationTemplate {
  id: string;
  name: string;
  category: TemplateCategory;
  channel: 'email' | 'whatsapp' | 'both';
  subject: string;
  body: string;
  isActive: boolean;
  updatedByUid: string;
  updatedAt?: unknown;
}

export type LeadStage = 'new' | 'contacted' | 'qualified' | 'proposal' | 'won' | 'lost';

export interface AutomationLead {
  id: string;
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  whatsapp: string;
  country: string;
  city: string;
  source: string;
  pipelineStage: LeadStage;
  assignedUid: string;
  assignedName: string;
  assignedRole: string;
  followUpDate: string;
  estimatedValue: number;
  currency: string;
  notes: string;
  createdByUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done';

export interface AutomationTask {
  id: string;
  title: string;
  description: string;
  assignedToUid: string;
  assignedToName: string;
  assignedRole: string;
  relatedType: string;
  relatedId: string;
  priority: TaskPriority;
  dueDate: string;
  status: TaskStatus;
  createdByUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type NetworkMemberType = 'coordinator' | 'ambassador' | 'country_jv' | 'city_jv';

export interface AutomationNetworkMember {
  id: string;
  networkType: NetworkMemberType;
  fullName: string;
  email: string;
  phone: string;
  whatsapp: string;
  country: string;
  city: string;
  tier: string;
  referralCode: string;
  commissionPct: number;
  status: 'pending' | 'approved' | 'active' | 'suspended';
  paymentVerified: boolean;
  notes: string;
  createdByUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type CommissionBeneficiaryRole =
  | 'coordinator'
  | 'ambassador'
  | 'country_jv'
  | 'city_jv'
  | 'service_provider';

export type CommissionStatus =
  | 'blocked_unverified'
  | 'pending_approval'
  | 'approved'
  | 'paid'
  | 'rejected';

export interface AutomationCommissionEntry {
  id: string;
  beneficiaryName: string;
  beneficiaryRole: CommissionBeneficiaryRole;
  referralCode: string;
  transactionRef: string;
  grossAmount: number;
  currency: string;
  commissionPct: number;
  commissionAmount: number;
  paymentVerified: boolean;
  status: CommissionStatus;
  approvedByUid: string;
  notes: string;
  createdByUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AutomationEventRegistration {
  id: string;
  eventName: string;
  attendeeName: string;
  companyName: string;
  email: string;
  whatsapp: string;
  country: string;
  ticketType: string;
  paymentRef: string;
  paymentVerified: boolean;
  status: 'pending' | 'confirmed' | 'checked_in' | 'cancelled';
  certificateIssued: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AutomationAuditLog {
  id: string;
  actorUid: string;
  actorEmail: string;
  actorRole: string;
  module: string;
  action: string;
  targetId: string;
  summary: string;
  createdAt?: unknown;
}

export interface AutomationIntegrationSettings {
  emailMode: 'free_mailto' | 'smtp_env';
  smtpHost: string;
  smtpPort: string;
  smtpFrom: string;
  whatsappMode: 'free_wame' | 'cloud_api_env';
  whatsappBusinessNumber: string;
  reminders30Days: boolean;
  reminders7Days: boolean;
  remindersOnExpiry: boolean;
  defaultCurrency: string;
  notes: string;
  updatedByUid: string;
  updatedAt?: unknown;
}

export const WBC_COMMISSION_POLICY: Record<CommissionBeneficiaryRole, { label: string; defaultPct: number; note: string }> = {
  country_jv: { label: 'Country JV Partner', defaultPct: 10, note: 'Approved WBC policy: 10% share on verified eligible revenue' },
  city_jv: { label: 'City JV Partner', defaultPct: 15, note: 'Approved WBC policy: 15% share on verified eligible revenue' },
  coordinator: { label: 'Business Coordinator', defaultPct: 10, note: '10%–15% direct referral commission on verified payments' },
  ambassador: { label: 'Global Ambassador', defaultPct: 12, note: 'Approved referral commission after verification' },
  service_provider: { label: 'Service Provider', defaultPct: 10, note: 'Verified referral commission under written mandate' },
};

export const DEFAULT_COMMUNICATION_TEMPLATES: Omit<AutomationTemplate, 'id' | 'updatedByUid' | 'updatedAt'>[] = [
  {
    name: 'Welcome to WBC International',
    category: 'welcome',
    channel: 'both',
    subject: 'Welcome to WBC International — {{appRef}}',
    body: 'Dear {{name}},\n\nWelcome to WBC International (World Business Collaboration). Your profile has been received with reference {{appRef}}.\n\nAll official updates, membership IDs, and portal access are handled securely via www.wbcportal.com.\n\nWarm regards,\nWBC International Team',
    isActive: true,
  },
  {
    name: 'Registration Confirmation',
    category: 'registration',
    channel: 'both',
    subject: 'Application Received: {{appRef}}',
    body: 'Dear {{name}},\n\nThank you for registering with WBC International. Your unique Application Number is {{appRef}}.\n\nOur Membership team will review your documents and notify you after verification.\n\nOfficial Portal: www.wbcportal.com',
    isActive: true,
  },
  {
    name: 'Application Status Update',
    category: 'status_update',
    channel: 'both',
    subject: 'Status Update for {{appRef}} — {{status}}',
    body: 'Dear {{name}},\n\nYour WBC International application ({{appRef}}) status has been updated to: {{status}}.\n\nDigital ID (if approved): {{membershipId}}\n\nRegards,\nWBC Administration',
    isActive: true,
  },
  {
    name: 'Payment Receipt Notice',
    category: 'payment_receipt',
    channel: 'email',
    subject: 'Payment Verified — Ref {{appRef}}',
    body: 'Dear {{name}},\n\nYour payment reference {{appRef}} has been verified by our Finance desk.\nAmount: {{amount}}\nStatus: Verified\n\nThank you for collaborating with WBC International.',
    isActive: true,
  },
  {
    name: 'Membership Expiry Reminder',
    category: 'expiry_reminder',
    channel: 'both',
    subject: 'Renewal Reminder: Membership {{membershipId}}',
    body: 'Dear {{name}},\n\nYour WBC International membership ({{membershipId}}) is scheduled to expire on {{expiryDate}}.\n\nRenew securely on www.wbcportal.com/membership to keep uninterrupted access to global B2B meetings, exhibitions, and partner discounts.',
    isActive: true,
  },
  {
    name: 'Event & Summit Invitation',
    category: 'event_invite',
    channel: 'both',
    subject: 'Official Invitation — {{eventName}}',
    body: 'Dear {{name}},\n\nYou are invited to attend {{eventName}} hosted by WBC International.\nConfirm your seat and view event details at www.wbcintl.com/events-conferences.',
    isActive: true,
  },
  {
    name: 'Global Business Opportunity Alert',
    category: 'business_opportunity',
    channel: 'both',
    subject: 'New Business Opportunity in {{country}}',
    body: 'Dear {{name}},\n\nA new verified trade/investment opportunity is available in {{country}}.\nContact your regional desk or visit www.wbcportal.com/marketplace to express interest.',
    isActive: true,
  },
  {
    name: 'Coordinator Desk Notification',
    category: 'coordinator_notice',
    channel: 'both',
    subject: 'WBC Coordinator Update — {{city}}',
    body: 'Dear {{name}},\n\nPlease review your assigned leads and pending follow-ups for {{city}} inside the WBC Automation Center.\n\nThank you for leading your local business community.',
    isActive: true,
  },
];

export function renderTemplateString(template: string, vars: Record<string, string>): string {
  return template.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_match, key: string) => vars[key] ?? `{{${key}}}`);
}
