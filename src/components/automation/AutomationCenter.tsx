import { useCallback, useEffect, useState, type ComponentType, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  Activity,
  AlertTriangle,
  Award,
  BarChart3,
  Briefcase,
  Building2,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  GitBranch,
  Globe2,
  History,
  IdCard,
  LayoutDashboard,
  Mail,
  MessageCircle,
  RefreshCw,
  Settings,
  Share2,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserCog,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import {
  ROLE_ALLOWED_TABS,
  STAFF_ROLE_LABELS,
  type AutomationAuditLog,
  type AutomationCommissionEntry,
  type AutomationEventRegistration,
  type AutomationIntegrationSettings,
  type AutomationLead,
  type AutomationNetworkMember,
  type AutomationRunRecord,
  type AutomationTabId,
  type AutomationTask,
  type AutomationTemplate,
  type AutomationWorkflow,
  type StaffRoleId,
  type StaffRoleRecord,
} from '../../data/automationTypes';
import {
  DEFAULT_INTEGRATION_SETTINGS,
  deleteStaffRole,
  getIntegrationSettings,
  listAuditLogs,
  listCommissions,
  listEventRegistrations,
  listLeads,
  listNetworkMembers,
  listStaffRoles,
  listTasks,
  listTemplates,
  listVipMembershipsForAutomation,
  listVipPaymentsForAutomation,
  listWorkflowRuns,
  listWorkflows,
  saveIntegrationSettings,
  saveStaffRole,
  type AutomationMembershipRecord,
  type AutomationPaymentRecord,
} from '../../data/automationStore';
import { CommunicationAutomationPanel, WorkflowBuilderPanel } from './AutomationWorkflowAndComms';
import { MembershipAndCertsPanels } from './AutomationMembershipAndCerts';
import { CrmAndNetworkPanels } from './AutomationCrmAndNetwork';

interface AutomationCenterProps {
  user: User;
  staffRole: StaffRoleRecord;
}

const MENU_ITEMS: { id: AutomationTabId; label: string; icon: ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview Dashboard', icon: LayoutDashboard },
  { id: 'workflows', label: 'Workflow Builder', icon: GitBranch },
  { id: 'membership', label: 'Membership Automation', icon: UserCheck },
  { id: 'registration', label: 'Registration Automation', icon: UserPlus },
  { id: 'payments', label: 'Payment Automation', icon: CreditCard },
  { id: 'email', label: 'Email Automation', icon: Mail },
  { id: 'whatsapp', label: 'WhatsApp Automation', icon: MessageCircle },
  { id: 'crm', label: 'CRM & Lead Management', icon: Briefcase },
  { id: 'referrals', label: 'Referral Tracking', icon: Share2 },
  { id: 'commissions', label: 'Commission Calculation', icon: Wallet },
  { id: 'certificates', label: 'Certificate Generation', icon: Award },
  { id: 'digital-id', label: 'Digital ID Generation', icon: IdCard },
  { id: 'renewals', label: 'Renewal Reminders', icon: CalendarClock },
  { id: 'coordinators', label: 'Coordinator Management', icon: Users },
  { id: 'ambassadors', label: 'Ambassador Management', icon: Globe2 },
  { id: 'jv', label: 'Country & City JV', icon: Building2 },
  { id: 'events', label: 'Event Registration', icon: CalendarDays },
  { id: 'tasks', label: 'Task Assignment', icon: ClipboardList },
  { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
  { id: 'logs', label: 'History & Logs', icon: History },
  { id: 'roles', label: 'Staff Roles (RBAC)', icon: UserCog },
  { id: 'settings', label: 'Integration Settings', icon: Settings },
];

export function AutomationCenter({ user, staffRole }: AutomationCenterProps) {
  const role: StaffRoleId = staffRole.role;
  const allowedTabs = ROLE_ALLOWED_TABS[role] || ['overview'];
  const visibleMenu = MENU_ITEMS.filter((item) => allowedTabs.includes(item.id));

  const [activeTab, setActiveTab] = useState<AutomationTabId>(visibleMenu[0]?.id || 'overview');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ msg: string; isError: boolean } | null>(null);
  const [logFilter, setLogFilter] = useState<'all' | 'failed'>('all');

  // Data stores
  const [workflows, setWorkflows] = useState<AutomationWorkflow[]>([]);
  const [runs, setRuns] = useState<AutomationRunRecord[]>([]);
  const [templates, setTemplates] = useState<AutomationTemplate[]>([]);
  const [leads, setLeads] = useState<AutomationLead[]>([]);
  const [tasks, setTasks] = useState<AutomationTask[]>([]);
  const [network, setNetwork] = useState<AutomationNetworkMember[]>([]);
  const [commissions, setCommissions] = useState<AutomationCommissionEntry[]>([]);
  const [events, setEvents] = useState<AutomationEventRegistration[]>([]);
  const [memberships, setMemberships] = useState<AutomationMembershipRecord[]>([]);
  const [payments, setPayments] = useState<AutomationPaymentRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AutomationAuditLog[]>([]);
  const [rolesList, setRolesList] = useState<StaffRoleRecord[]>([]);
  const [settings, setSettings] = useState<Omit<AutomationIntegrationSettings, 'updatedByUid' | 'updatedAt'>>(DEFAULT_INTEGRATION_SETTINGS);

  // Staff Role form
  const [newUid, setNewUid] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [newRoleId, setNewRoleId] = useState<StaffRoleId>('city_coordinator');
  const [newCountry, setNewCountry] = useState('Global');
  const [newRegion, setNewRegion] = useState('Global');
  const [newCity, setNewCity] = useState('');
  const [savingForm, setSavingForm] = useState(false);

  const showStatus = useCallback((msg: string, isError = false) => {
    setToast({ msg, isError });
    window.setTimeout(() => setToast(null), 5000);
  }, []);

  const refreshAll = useCallback(async () => {
    setLoading(true);
    const safe = async <T,>(fn: () => Promise<T>, fallback: T): Promise<T> => {
      try {
        return await fn();
      } catch {
        return fallback;
      }
    };

    const [
      wfRes,
      runRes,
      tplRes,
      leadRes,
      taskRes,
      netRes,
      comRes,
      evtRes,
      memRes,
      payRes,
      logRes,
      cfgRes,
      roleRes,
    ] = await Promise.all([
      safe(listWorkflows, []),
      safe(() => listWorkflowRuns(100), []),
      safe(listTemplates, []),
      safe(listLeads, []),
      safe(listTasks, []),
      safe(listNetworkMembers, []),
      safe(listCommissions, []),
      safe(listEventRegistrations, []),
      safe(listVipMembershipsForAutomation, []),
      safe(listVipPaymentsForAutomation, []),
      safe(() => listAuditLogs(100), []),
      safe(getIntegrationSettings, null),
      role === 'super_admin' ? safe(listStaffRoles, []) : Promise.resolve([]),
    ]);

    setWorkflows(wfRes);
    setRuns(runRes);
    setTemplates(tplRes);
    setLeads(leadRes);
    setTasks(taskRes);
    setNetwork(netRes);
    setCommissions(comRes);
    setEvents(evtRes);
    setMemberships(memRes);
    setPayments(payRes);
    setAuditLogs(logRes);
    setRolesList(roleRes);
    if (cfgRes) {
      setSettings({
        emailMode: cfgRes.emailMode,
        smtpHost: cfgRes.smtpHost,
        smtpPort: cfgRes.smtpPort,
        smtpFrom: cfgRes.smtpFrom,
        whatsappMode: cfgRes.whatsappMode,
        whatsappBusinessNumber: cfgRes.whatsappBusinessNumber,
        reminders30Days: cfgRes.reminders30Days,
        reminders7Days: cfgRes.reminders7Days,
        remindersOnExpiry: cfgRes.remindersOnExpiry,
        defaultCurrency: cfgRes.defaultCurrency,
        notes: cfgRes.notes,
      });
    }
    setLoading(false);
  }, [role]);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  const handleSaveRole = async (e: FormEvent) => {
    e.preventDefault();
    if (!newUid.trim() || !newEmail.trim() || !newName.trim()) return;
    setSavingForm(true);
    try {
      await saveStaffRole(user, {
        uid: newUid.trim(),
        email: newEmail.trim(),
        displayName: newName.trim(),
        role: newRoleId,
        assignedCountry: newCountry.trim() || 'Global',
        assignedRegion: newRegion.trim() || 'Global',
        assignedCity: newCity.trim() || 'All',
        status: 'active',
      });
      showStatus(`Assigned ${STAFF_ROLE_LABELS[newRoleId]} role to ${newName}.`);
      setNewUid('');
      setNewEmail('');
      setNewName('');
      setNewCity('');
      await refreshAll();
    } catch (err) {
      showStatus(err instanceof Error ? err.message : 'Unable to save staff role.', true);
    } finally {
      setSavingForm(false);
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSavingForm(true);
    try {
      await saveIntegrationSettings(user, role, settings);
      showStatus('Integration preferences saved (no secrets stored in Firestore).');
      await refreshAll();
    } catch (err) {
      showStatus(err instanceof Error ? err.message : 'Unable to save settings.', true);
    } finally {
      setSavingForm(false);
    }
  };

  const failedRunsCount = runs.filter((r) => r.status === 'failed').length;
  const activeMembersCount = memberships.filter((m) => m.status === 'active').length;
  const verifiedPaymentsCount = payments.filter((p) => p.verificationStatus === 'verified').length;
  const blockedCommCount = commissions.filter((c) => !c.paymentVerified).length;

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="bg-[#050f1e] text-white border border-[#c59b38]/40 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#ebd189]">
            <ShieldCheck className="w-4 h-4" />
            <span>WBC Automation Center · Role: {STAFF_ROLE_LABELS[role]}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            {MENU_ITEMS.find((m) => m.id === activeTab)?.label || 'Overview Dashboard'}
          </h2>
          <p className="text-xs text-slate-300">
            Free-first automation suite — zero paid APIs required, RBAC-protected, immutable audit trail.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refreshAll()}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#c59b38] hover:bg-[#d9b65c] text-[#050f1e] text-xs font-bold rounded-md self-start sm:self-center cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Sync Live Data</span>
        </button>
      </div>

      {toast && (
        <div
          className={`p-3.5 rounded-lg border text-xs font-semibold flex items-center gap-2 ${
            toast.isError
              ? 'bg-red-50 border-red-200 text-red-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-900'
          }`}
        >
          {toast.isError ? <AlertTriangle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Responsive Sidebar + Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-2.5 lg:sticky lg:top-4 max-h-[75vh] overflow-y-auto">
          <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Automation Modules ({visibleMenu.length})
          </div>
          <nav className="space-y-0.5">
            {visibleMenu.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-md text-left transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#0a1b34] text-[#ebd189]'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-[#0a1b34]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        <main className="lg:col-span-9 min-w-0 space-y-5">
          {/* 1. OVERVIEW DASHBOARD */}
          {activeTab === 'overview' && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Active Members', value: activeMembersCount, sub: `${memberships.length} total`, tab: 'membership' as AutomationTabId },
                  { label: 'Verified Payments', value: verifiedPaymentsCount, sub: `${payments.length} submitted`, tab: 'payments' as AutomationTabId },
                  { label: 'Active Workflows', value: workflows.filter((w) => w.enabled).length, sub: `${failedRunsCount} failed runs`, tab: 'workflows' as AutomationTabId },
                  { label: 'CRM Leads', value: leads.length, sub: `${tasks.filter((t) => t.status !== 'done').length} open tasks`, tab: 'crm' as AutomationTabId },
                ].map((k) => (
                  <button
                    key={k.label}
                    type="button"
                    onClick={() => allowedTabs.includes(k.tab) && setActiveTab(k.tab)}
                    className="bg-white border border-slate-200 hover:border-[#c59b38] rounded-lg p-4 text-left transition-colors cursor-pointer"
                  >
                    <div className="text-xs text-slate-500 font-medium">{k.label}</div>
                    <div className="text-2xl font-bold font-mono text-[#0a1b34] mt-1">{k.value}</div>
                    <div className="text-[11px] text-[#9f791e] font-semibold mt-0.5">{k.sub}</div>
                  </button>
                ))}
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-[#0a1b34]">
                  <Activity className="w-4 h-4 text-[#9f791e]" />
                  <span>Free-First Operational Readiness</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-md space-y-1">
                    <div className="font-bold text-emerald-900">Active (Zero Paid APIs)</div>
                    <p className="text-emerald-800">
                      Firestore records, 7-role RBAC, Workflow Builder, Application Numbers, Digital IDs &amp; Certificates with QR, Renewal Scanner, CSV Exports, <code>mailto:</code> Email drafts, and <code>wa.me</code> WhatsApp drafts.
                    </p>
                  </div>
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-md space-y-1">
                    <div className="font-bold text-amber-900">Not Configured (Optional Paid/Server)</div>
                    <p className="text-amber-800">
                      Automated background SMTP email sending and WhatsApp Business Cloud API are <strong>not configured</strong>. Message delivery is never simulated. Optional placeholders live in <code>.env.example</code>.
                    </p>
                  </div>
                </div>
                {blockedCommCount > 0 && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-md text-xs text-red-800 font-medium">
                    {blockedCommCount} unverified referral transaction(s) are currently blocked from payable commission.
                  </div>
                )}
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
                <h3 className="text-sm font-bold text-[#0a1b34]">Recent Audit Activity</h3>
                {auditLogs.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4">No automation activity recorded yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs">
                    {auditLogs.slice(0, 6).map((log) => (
                      <div key={log.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                        <div>
                          <span className="font-bold text-[#0a1b34] uppercase text-[10px] mr-2">[{log.module}]</span>
                          <span className="text-slate-700">{log.summary}</span>
                        </div>
                        <span className="text-[11px] font-mono text-slate-400 shrink-0">{log.actorEmail}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 2. WORKFLOW BUILDER */}
          {activeTab === 'workflows' && (
            <WorkflowBuilderPanel
              user={user}
              role={role}
              workflows={workflows}
              templates={templates}
              runs={runs}
              onRefresh={refreshAll}
              onStatus={showStatus}
            />
          )}

          {/* 3–5, 11–13. MEMBERSHIP / REGISTRATION / PAYMENTS / CERTS / DIGITAL ID / RENEWALS */}
          {(activeTab === 'membership' ||
            activeTab === 'registration' ||
            activeTab === 'payments' ||
            activeTab === 'certificates' ||
            activeTab === 'digital-id' ||
            activeTab === 'renewals') && (
            <MembershipAndCertsPanels
              mode={activeTab}
              user={user}
              role={role}
              memberships={memberships}
              payments={payments}
              onRefresh={refreshAll}
              onStatus={showStatus}
            />
          )}

          {/* 6–7. EMAIL & WHATSAPP AUTOMATION */}
          {(activeTab === 'email' || activeTab === 'whatsapp') && (
            <CommunicationAutomationPanel
              mode={activeTab}
              user={user}
              role={role}
              templates={templates}
              onRefresh={refreshAll}
              onStatus={showStatus}
            />
          )}

          {/* 8–10, 14–19. CRM / REFERRALS / COMMISSIONS / NETWORK / EVENTS / TASKS / REPORTS */}
          {(activeTab === 'crm' ||
            activeTab === 'referrals' ||
            activeTab === 'commissions' ||
            activeTab === 'coordinators' ||
            activeTab === 'ambassadors' ||
            activeTab === 'jv' ||
            activeTab === 'events' ||
            activeTab === 'tasks' ||
            activeTab === 'reports') && (
            <CrmAndNetworkPanels
              mode={activeTab}
              user={user}
              role={role}
              leads={leads}
              tasks={tasks}
              network={network}
              commissions={commissions}
              events={events}
              memberships={memberships}
              payments={payments}
              onRefresh={refreshAll}
              onStatus={showStatus}
            />
          )}

          {/* 20. AUTOMATION HISTORY & LOGS */}
          {activeTab === 'logs' && (
            <div className="space-y-5">
              <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
                  <h3 className="text-base font-bold text-[#0a1b34]">Workflow Execution Runs ({runs.length})</h3>
                  <div className="flex gap-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setLogFilter('all')}
                      className={`px-3 py-1 rounded font-semibold cursor-pointer ${logFilter === 'all' ? 'bg-[#0a1b34] text-white' : 'bg-slate-100 text-slate-600'}`}
                    >
                      All
                    </button>
                    <button
                      type="button"
                      onClick={() => setLogFilter('failed')}
                      className={`px-3 py-1 rounded font-semibold cursor-pointer ${logFilter === 'failed' ? 'bg-red-700 text-white' : 'bg-slate-100 text-slate-600'}`}
                    >
                      Failed ({failedRunsCount})
                    </button>
                  </div>
                </div>
                {(logFilter === 'failed' ? runs.filter((r) => r.status === 'failed') : runs).length === 0 ? (
                  <p className="text-xs text-slate-500 py-6 text-center">No matching workflow logs.</p>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs">
                    {(logFilter === 'failed' ? runs.filter((r) => r.status === 'failed') : runs).map((r) => (
                      <div key={r.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <span className="font-bold text-[#0a1b34]">{r.workflowName}</span>
                          <span className="ml-2 text-slate-600">{r.summary}</span>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${r.status === 'failed' ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-700'}`}>
                          {r.status.replace('_', ' ')}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
                <h3 className="text-base font-bold text-[#0a1b34] pb-2 border-b border-slate-200">
                  Immutable Audit Trail ({auditLogs.length})
                </h3>
                {auditLogs.length === 0 ? (
                  <p className="text-xs text-slate-500 py-6 text-center">No audit entries yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs">
                    {auditLogs.map((l) => (
                      <div key={l.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <span className="font-bold text-[#9f791e] uppercase text-[10px] mr-2">[{l.module}:{l.action}]</span>
                          <span className="text-slate-700">{l.summary}</span>
                        </div>
                        <span className="font-mono text-[11px] text-slate-500 shrink-0">{l.actorEmail} ({l.actorRole})</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 21. STAFF ROLES (7-ROLE RBAC — SUPER ADMIN ONLY) */}
          {activeTab === 'roles' && role === 'super_admin' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form onSubmit={handleSaveRole} className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-5 space-y-3 text-xs">
                <h3 className="text-base font-bold text-[#0a1b34] pb-2 border-b border-slate-200">
                  Assign Staff Role (RBAC)
                </h3>
                <p className="text-[11px] text-slate-500">
                  Staff members sign in via Google/verified Email and copy their Firebase UID from the Admin Access Required screen.
                </p>
                <input required value={newUid} onChange={(e) => setNewUid(e.target.value)} placeholder="Firebase User UID *" className="w-full px-3 py-2 border border-slate-300 rounded font-mono" />
                <input required type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="Verified Email *" className="w-full px-3 py-2 border border-slate-300 rounded" />
                <input required value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Full Name *" className="w-full px-3 py-2 border border-slate-300 rounded" />
                <select value={newRoleId} onChange={(e) => setNewRoleId(e.target.value as StaffRoleId)} className="w-full px-3 py-2 border border-slate-300 rounded bg-white">
                  {Object.entries(STAFF_ROLE_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>{label}</option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input value={newCountry} onChange={(e) => setNewCountry(e.target.value)} placeholder="Country Scope" className="px-3 py-2 border border-slate-300 rounded" />
                  <input value={newRegion} onChange={(e) => setNewRegion(e.target.value)} placeholder="Region / State" className="px-3 py-2 border border-slate-300 rounded" />
                </div>
                <input value={newCity} onChange={(e) => setNewCity(e.target.value)} placeholder="City Scope (optional)" className="w-full px-3 py-2 border border-slate-300 rounded" />
                <button type="submit" disabled={savingForm} className="w-full py-2.5 bg-[#0a1b34] text-[#ebd189] font-semibold rounded cursor-pointer">
                  Save Role Assignment
                </button>
              </form>

              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-5 space-y-3">
                <h3 className="text-base font-bold text-[#0a1b34] pb-2 border-b border-slate-200">
                  Assigned Staff Accounts ({rolesList.length})
                </h3>
                {rolesList.length === 0 ? (
                  <p className="text-xs text-slate-500 py-8 text-center">No delegated staff roles yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs">
                    {rolesList.map((r) => (
                      <div key={r.uid} className="py-3 flex items-center justify-between gap-3">
                        <div>
                          <div className="font-bold text-[#0a1b34]">{r.displayName} — {STAFF_ROLE_LABELS[r.role]}</div>
                          <div className="text-slate-500">{r.email} · {r.assignedCountry} / {r.assignedCity}</div>
                          <div className="font-mono text-[10px] text-slate-400">{r.uid}</div>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteStaffRole(user, r.uid);
                            showStatus(`Revoked role for ${r.displayName}.`);
                            await refreshAll();
                          }}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                          title="Revoke Role"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 22. INTEGRATION SETTINGS (NO SECRETS STORED IN FIRESTORE) */}
          {activeTab === 'settings' && role === 'super_admin' && (
            <form onSubmit={handleSaveSettings} className="bg-white border border-slate-200 rounded-lg p-6 space-y-5 text-xs max-w-3xl">
              <div className="pb-3 border-b border-slate-200">
                <h3 className="text-base font-bold text-[#0a1b34]">Integration Settings (Free-First &amp; Secret-Safe)</h3>
                <p className="text-slate-500 mt-1">
                  Never enter API keys, SMTP passwords, or access tokens here or in Firestore. Optional server credentials belong strictly in environment variables (see <code>.env.example</code>).
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Email Mode</label>
                  <select
                    value={settings.emailMode}
                    onChange={(e) => setSettings({ ...settings, emailMode: e.target.value as 'free_mailto' | 'smtp_env' })}
                    className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
                  >
                    <option value="free_mailto">Free mailto: Draft Launcher (Active)</option>
                    <option value="smtp_env">Server SMTP via .env (Not Configured)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">WhatsApp Mode</label>
                  <select
                    value={settings.whatsappMode}
                    onChange={(e) => setSettings({ ...settings, whatsappMode: e.target.value as 'free_wame' | 'cloud_api_env' })}
                    className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
                  >
                    <option value="free_wame">Free wa.me Draft Launcher (Active)</option>
                    <option value="cloud_api_env">WhatsApp Cloud API via .env (Not Configured)</option>
                  </select>
                </div>
                <input value={settings.smtpFrom} onChange={(e) => setSettings({ ...settings, smtpFrom: e.target.value })} placeholder="Official Sender Email" className="px-3 py-2 border border-slate-300 rounded" />
                <input value={settings.whatsappBusinessNumber} onChange={(e) => setSettings({ ...settings, whatsappBusinessNumber: e.target.value })} placeholder="Official WhatsApp Number" className="px-3 py-2 border border-slate-300 rounded" />
                <input value={settings.smtpHost} onChange={(e) => setSettings({ ...settings, smtpHost: e.target.value })} placeholder="SMTP Host (e.g. smtp.gmail.com)" className="px-3 py-2 border border-slate-300 rounded" />
                <input value={settings.defaultCurrency} onChange={(e) => setSettings({ ...settings, defaultCurrency: e.target.value })} placeholder="Default Currency (USD)" className="px-3 py-2 border border-slate-300 rounded" />
              </div>

              <div className="flex flex-wrap gap-4 pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={settings.reminders30Days} onChange={(e) => setSettings({ ...settings, reminders30Days: e.target.checked })} />
                  <span>30-day renewal scan</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={settings.reminders7Days} onChange={(e) => setSettings({ ...settings, reminders7Days: e.target.checked })} />
                  <span>7-day renewal scan</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={settings.remindersOnExpiry} onChange={(e) => setSettings({ ...settings, remindersOnExpiry: e.target.checked })} />
                  <span>Expiry-day scan</span>
                </label>
              </div>

              <button type="submit" disabled={savingForm} className="px-5 py-2.5 bg-[#0a1b34] text-[#ebd189] font-semibold rounded cursor-pointer">
                Save Preferences
              </button>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}
