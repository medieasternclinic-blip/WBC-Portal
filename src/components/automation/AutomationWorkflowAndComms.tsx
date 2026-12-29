import { useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCopy,
  ExternalLink,
  Mail,
  MessageCircle,
  Play,
  Plus,
  Power,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  TEMPLATE_CATEGORY_LABELS,
  WORKFLOW_ACTION_LABELS,
  WORKFLOW_TRIGGER_LABELS,
  renderTemplateString,
  type AutomationRunRecord,
  type AutomationTemplate,
  type AutomationWorkflow,
  type StaffRoleId,
  type TemplateCategory,
  type WorkflowActionType,
  type WorkflowTrigger,
} from '../../data/automationTypes';
import {
  buildFreeMailtoUrl,
  buildFreeWhatsAppUrl,
  deleteWorkflow,
  recordWorkflowRun,
  saveTemplate,
  saveWorkflow,
  seedDefaultTemplates,
  toggleWorkflowEnabled,
} from '../../data/automationStore';

interface WorkflowPanelProps {
  user: User;
  role: StaffRoleId;
  workflows: AutomationWorkflow[];
  templates: AutomationTemplate[];
  runs: AutomationRunRecord[];
  onRefresh: () => Promise<void>;
  onStatus: (msg: string, isError?: boolean) => void;
}

export function WorkflowBuilderPanel({
  user,
  role,
  workflows,
  templates,
  runs,
  onRefresh,
  onStatus,
}: WorkflowPanelProps) {
  const [name, setName] = useState('');
  const [trigger, setTrigger] = useState<WorkflowTrigger>('user_registered');
  const [conditionField, setConditionField] = useState('paymentVerified');
  const [conditionValue, setConditionValue] = useState('true');
  const [actionType, setActionType] = useState<WorkflowActionType>('prepare_email_draft');
  const [requiresApproval, setRequiresApproval] = useState(true);
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [notifyWhatsApp, setNotifyWhatsApp] = useState(false);
  const [scheduleCron, setScheduleCron] = useState('On Event');
  const [templateId, setTemplateId] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [runningId, setRunningId] = useState<string | null>(null);

  const failedRuns = runs.filter((r) => r.status === 'failed');

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setTrigger('user_registered');
    setConditionField('paymentVerified');
    setConditionValue('true');
    setActionType('prepare_email_draft');
    setRequiresApproval(true);
    setNotifyEmail(true);
    setNotifyWhatsApp(false);
    setScheduleCron('On Event');
    setTemplateId('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await saveWorkflow(
        user,
        role,
        {
          name,
          trigger,
          conditionField,
          conditionValue,
          actionType,
          requiresApproval,
          notifyEmail,
          notifyWhatsApp,
          scheduleCron,
          enabled: true,
          templateId,
        },
        editingId || undefined
      );
      onStatus(editingId ? 'Workflow rule updated.' : 'New workflow rule saved.');
      resetForm();
      await onRefresh();
    } catch (err) {
      onStatus(err instanceof Error ? err.message : 'Unable to save workflow.', true);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (wf: AutomationWorkflow) => {
    setEditingId(wf.id);
    setName(wf.name);
    setTrigger(wf.trigger);
    setConditionField(wf.conditionField);
    setConditionValue(wf.conditionValue);
    setActionType(wf.actionType);
    setRequiresApproval(wf.requiresApproval);
    setNotifyEmail(wf.notifyEmail);
    setNotifyWhatsApp(wf.notifyWhatsApp);
    setScheduleCron(wf.scheduleCron);
    setTemplateId(wf.templateId);
  };

  const handleManualRun = async (wf: AutomationWorkflow) => {
    setRunningId(wf.id);
    try {
      const status = wf.requiresApproval
        ? 'pending_approval'
        : wf.actionType === 'prepare_email_draft' || wf.actionType === 'prepare_whatsapp_draft'
          ? 'manual_handoff'
          : 'success';
      const summary = wf.requiresApproval
        ? `Triggered "${wf.name}" — paused for authorized human approval before execution.`
        : wf.actionType === 'prepare_email_draft' || wf.actionType === 'prepare_whatsapp_draft'
          ? `Prepared free manual draft handoff (${wf.actionType}). No automated paid API call sent.`
          : `Executed "${wf.name}" (${WORKFLOW_ACTION_LABELS[wf.actionType]}).`;
      await recordWorkflowRun(
        user,
        { id: wf.id, name: wf.name, trigger: wf.trigger },
        status,
        wf.conditionValue || 'manual-test',
        summary,
        '',
        { runCount: wf.runCount || 0, failCount: wf.failCount || 0 }
      );
      onStatus(`Logged test run for "${wf.name}" (${status.replace('_', ' ')}).`);
      await onRefresh();
    } catch (err) {
      onStatus(err instanceof Error ? err.message : 'Workflow run failed.', true);
    } finally {
      setRunningId(null);
    }
  };

  return (
    <div className="space-y-6">
      {failedRuns.length > 0 && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="text-xs text-red-900 space-y-1">
            <div className="font-bold">
              {failedRuns.length} Failed Workflow Alert{failedRuns.length > 1 ? 's' : ''}
            </div>
            <p>
              Latest failure: <strong>{failedRuns[0].workflowName}</strong> — {failedRuns[0].errorMessage || failedRuns[0].summary}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
            <h3 className="text-base font-bold text-[#0a1b34]">
              {editingId ? 'Edit Workflow Rule' : 'Create Workflow Rule'}
            </h3>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-semibold text-slate-500 hover:text-[#0a1b34] cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Workflow Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Membership Approval & ID Flow"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Trigger Event</label>
            <select
              value={trigger}
              onChange={(e) => setTrigger(e.target.value as WorkflowTrigger)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
            >
              {Object.entries(WORKFLOW_TRIGGER_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Condition Field</label>
              <input
                type="text"
                value={conditionField}
                onChange={(e) => setConditionField(e.target.value)}
                placeholder="e.g. paymentVerified"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Expected Value</label>
              <input
                type="text"
                value={conditionValue}
                onChange={(e) => setConditionValue(e.target.value)}
                placeholder="e.g. true"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Action Step</label>
            <select
              value={actionType}
              onChange={(e) => setActionType(e.target.value as WorkflowActionType)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
            >
              {Object.entries(WORKFLOW_ACTION_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Schedule / Frequency</label>
              <input
                type="text"
                value={scheduleCron}
                onChange={(e) => setScheduleCron(e.target.value)}
                placeholder="On Event / Daily"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Linked Template</label>
              <select
                value={templateId}
                onChange={(e) => setTemplateId(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
              >
                <option value="">None</option>
                {templates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2 text-xs text-slate-700 pt-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={requiresApproval}
                onChange={(e) => setRequiresApproval(e.target.checked)}
                className="accent-[#0a1b34]"
              />
              <span>Require authorized approval step</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={notifyEmail}
                onChange={(e) => setNotifyEmail(e.target.checked)}
                className="accent-[#0a1b34]"
              />
              <span>Include Free Email draft step (mailto)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={notifyWhatsApp}
                onChange={(e) => setNotifyWhatsApp(e.target.checked)}
                className="accent-[#0a1b34]"
              />
              <span>Include Free WhatsApp draft step (wa.me)</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-[#0a1b34] hover:bg-[#132c52] disabled:opacity-60 text-[#ebd189] text-xs font-semibold rounded-md cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{saving ? 'Saving...' : editingId ? 'Save Workflow Changes' : 'Save Workflow Rule'}</span>
          </button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <h3 className="text-base font-bold text-[#0a1b34]">
                Configured Workflows ({workflows.length})
              </h3>
              <span className="text-[11px] font-medium text-slate-500">
                Free client-triggered mode (no paid Cloud Functions required)
              </span>
            </div>

            {workflows.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">
                No workflow rules yet. Create your first trigger-to-action rule on the left.
              </p>
            ) : (
              <div className="divide-y divide-slate-200">
                {workflows.map((wf) => (
                  <div key={wf.id} className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm text-[#0a1b34]">{wf.name}</span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            wf.enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {wf.enabled ? 'Active' : 'Disabled'}
                        </span>
                        {wf.requiresApproval && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-[#9f791e]">
                            Approval Gate
                          </span>
                        )}
                      </div>
                      <p className="text-slate-600">
                        <strong>When:</strong> {WORKFLOW_TRIGGER_LABELS[wf.trigger]} → <strong>Do:</strong>{' '}
                        {WORKFLOW_ACTION_LABELS[wf.actionType]}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Condition: <code>{wf.conditionField || 'any'} = {wf.conditionValue || '*'}</code> · Schedule: {wf.scheduleCron} · Runs: <strong>{wf.runCount || 0}</strong> · Failures: <strong className={wf.failCount ? 'text-red-600' : ''}>{wf.failCount || 0}</strong>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={!wf.enabled || runningId === wf.id}
                        onClick={() => handleManualRun(wf)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#c59b38] hover:bg-[#d9b65c] disabled:opacity-40 text-[#050f1e] text-[11px] font-bold rounded cursor-pointer"
                      >
                        <Play className="w-3 h-3" />
                        <span>Test Run</span>
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await toggleWorkflowEnabled(user, role, wf);
                            onStatus(`Workflow "${wf.name}" ${wf.enabled ? 'disabled' : 'enabled'}.`);
                            await onRefresh();
                          } catch (err) {
                            onStatus(err instanceof Error ? err.message : 'Toggle failed.', true);
                          }
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-slate-300 text-slate-700 hover:bg-slate-50 text-[11px] font-semibold rounded cursor-pointer"
                        title="Enable / Disable"
                      >
                        <Power className="w-3 h-3" />
                        <span>{wf.enabled ? 'Disable' : 'Enable'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEdit(wf)}
                        className="px-2.5 py-1.5 border border-slate-300 text-[#0a1b34] text-[11px] font-semibold rounded cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await deleteWorkflow(user, role, wf.id, wf.name);
                            onStatus(`Deleted workflow "${wf.name}".`);
                            await onRefresh();
                          } catch (err) {
                            onStatus(err instanceof Error ? err.message : 'Delete failed.', true);
                          }
                        }}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                        title="Delete workflow"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
            <h4 className="text-sm font-bold text-[#0a1b34]">Recent Execution History ({runs.length})</h4>
            {runs.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">No workflow executions recorded yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 text-slate-500">
                    <tr>
                      <th className="py-2 pr-3 font-semibold">Workflow</th>
                      <th className="py-2 pr-3 font-semibold">Status</th>
                      <th className="py-2 font-semibold">Summary</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {runs.slice(0, 8).map((r) => (
                      <tr key={r.id}>
                        <td className="py-2 pr-3 font-semibold text-[#0a1b34] whitespace-nowrap">{r.workflowName}</td>
                        <td className="py-2 pr-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap ${
                              r.status === 'failed'
                                ? 'bg-red-50 text-red-700'
                                : r.status === 'pending_approval'
                                  ? 'bg-amber-50 text-[#9f791e]'
                                  : r.status === 'manual_handoff'
                                    ? 'bg-sky-50 text-sky-700'
                                    : 'bg-emerald-50 text-emerald-700'
                            }`}
                          >
                            {r.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-2 text-slate-600">{r.summary}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface CommsPanelProps {
  mode: 'email' | 'whatsapp';
  user: User;
  role: StaffRoleId;
  templates: AutomationTemplate[];
  onRefresh: () => Promise<void>;
  onStatus: (msg: string, isError?: boolean) => void;
}

export function CommunicationAutomationPanel({
  mode,
  user,
  role,
  templates,
  onRefresh,
  onStatus,
}: CommsPanelProps) {
  const isEmail = mode === 'email';
  const [selectedTplId, setSelectedTplId] = useState<string>('');
  const [tplName, setTplName] = useState('');
  const [tplCategory, setTplCategory] = useState<TemplateCategory>('welcome');
  const [tplSubject, setTplSubject] = useState('');
  const [tplBody, setTplBody] = useState('');
  const [recipient, setRecipient] = useState('');
  const [varName, setVarName] = useState('Valued Member');
  const [varRef, setVarRef] = useState('WBC-APP-2027-0001');
  const [varStatus, setVarStatus] = useState('Approved');
  const [varId, setVarId] = useState('WBC-ID-2027-100001');
  const [varExpiry, setVarExpiry] = useState('2028-01-01');
  const [varCountry, setVarCountry] = useState('Pakistan');
  const [varCity, setVarCity] = useState('Lahore');
  const [varAmount, setVarAmount] = useState('USD 500');
  const [varEvent, setVarEvent] = useState('WBC Global Business Summit');
  const [saving, setSaving] = useState(false);

  const visibleTemplates = templates.filter(
    (t) => t.channel === 'both' || t.channel === mode
  );

  const mergeVars = {
    name: varName,
    appRef: varRef,
    status: varStatus,
    membershipId: varId,
    expiryDate: varExpiry,
    country: varCountry,
    city: varCity,
    amount: varAmount,
    eventName: varEvent,
  };

  const previewSubject = renderTemplateString(tplSubject || 'WBC International Update', mergeVars);
  const previewBody = renderTemplateString(tplBody, mergeVars);

  const handleLoadTemplate = (tpl: AutomationTemplate) => {
    setSelectedTplId(tpl.id);
    setTplName(tpl.name);
    setTplCategory(tpl.category);
    setTplSubject(tpl.subject);
    setTplBody(tpl.body);
  };

  const handleSeed = async () => {
    setSaving(true);
    try {
      const added = await seedDefaultTemplates(user, role);
      onStatus(added > 0 ? `Loaded ${added} default WBC templates.` : 'All 8 default templates already exist.');
      await onRefresh();
    } catch (err) {
      onStatus(err instanceof Error ? err.message : 'Unable to seed templates.', true);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveTemplate = async (e: FormEvent) => {
    e.preventDefault();
    if (!tplName.trim() || !tplBody.trim()) return;
    setSaving(true);
    try {
      await saveTemplate(
        user,
        role,
        {
          name: tplName,
          category: tplCategory,
          channel: 'both',
          subject: tplSubject,
          body: tplBody,
          isActive: true,
        },
        selectedTplId || undefined
      );
      onStatus(`Saved ${isEmail ? 'email' : 'WhatsApp'} template "${tplName}".`);
      await onRefresh();
    } catch (err) {
      onStatus(err instanceof Error ? err.message : 'Unable to save template.', true);
    } finally {
      setSaving(false);
    }
  };

  const handleCopyMessage = async () => {
    const content = isEmail ? `Subject: ${previewSubject}\n\n${previewBody}` : previewBody;
    try {
      await navigator.clipboard.writeText(content);
      onStatus('Message copied to clipboard.');
    } catch {
      onStatus('Clipboard permission denied. Select and copy manually.', true);
    }
  };

  const handleLogFreeHandoff = async () => {
    if (!recipient.trim()) {
      onStatus(`Enter a recipient ${isEmail ? 'email address' : 'WhatsApp number'} first.`, true);
      return;
    }
    const targetUrl = isEmail
      ? buildFreeMailtoUrl(recipient, previewSubject, previewBody)
      : buildFreeWhatsAppUrl(recipient, previewBody);
    if (!targetUrl) {
      onStatus('Please provide a valid phone number including country code.', true);
      return;
    }
    await recordWorkflowRun(
      user,
      {
        id: 'manual-comms',
        name: isEmail ? 'Free Email Draft (mailto)' : 'Free WhatsApp Draft (wa.me)',
        trigger: 'manual',
      },
      'manual_handoff',
      recipient.trim(),
      `Opened free ${isEmail ? 'mailto:' : 'wa.me'} draft for ${recipient.trim()} (${TEMPLATE_CATEGORY_LABELS[tplCategory]}). Sent status is NOT auto-verified.`
    );
    onStatus(`Free ${isEmail ? 'Email' : 'WhatsApp'} handoff logged. Send from your opened app.`);
    await onRefresh();
  };

  const freeUrl = recipient.trim()
    ? isEmail
      ? buildFreeMailtoUrl(recipient, previewSubject, previewBody)
      : buildFreeWhatsAppUrl(recipient, previewBody)
    : '';

  return (
    <div className="space-y-5">
      {/* Honest Free-First Status Banner */}
      <div className="bg-[#050f1e] text-white border border-[#c59b38]/40 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          {isEmail ? (
            <Mail className="w-5 h-5 text-[#ebd189] shrink-0 mt-0.5" />
          ) : (
            <MessageCircle className="w-5 h-5 text-[#ebd189] shrink-0 mt-0.5" />
          )}
          <div className="text-xs space-y-1">
            <div className="font-bold text-[#ebd189]">
              {isEmail
                ? '100% Free Email Mode Active (mailto: Draft + Copy) — Automated SMTP Not Configured'
                : '100% Free WhatsApp Mode Active (wa.me Draft + Copy) — Paid Cloud API Not Configured'}
            </div>
            <p className="text-slate-300 leading-relaxed">
              No paid subscription or server API key is required. Drafts open directly in your own{' '}
              {isEmail ? 'email app (Gmail / Outlook)' : 'WhatsApp / WhatsApp Web'} with pre-filled details. Delivery is never simulated.
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={handleSeed}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#c59b38] hover:bg-[#d9b65c] text-[#050f1e] text-xs font-bold rounded shrink-0 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Load 8 WBC Templates</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-5 space-y-4">
          <h3 className="text-sm font-bold text-[#0a1b34]">
            Saved Templates ({visibleTemplates.length})
          </h3>
          {visibleTemplates.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              Click &quot;Load 8 WBC Templates&quot; above to initialize all standard WBC messages.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 max-h-[380px] overflow-y-auto">
              {visibleTemplates.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleLoadTemplate(t)}
                  className={`w-full text-left py-3 px-2.5 rounded transition-colors cursor-pointer ${
                    selectedTplId === t.id ? 'bg-amber-50 border border-[#c59b38]/40' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="text-xs font-bold text-[#0a1b34]">{t.name}</div>
                  <div className="text-[11px] text-slate-500">{TEMPLATE_CATEGORY_LABELS[t.category]}</div>
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSaveTemplate} className="space-y-3 pt-4 border-t border-slate-200">
            <h4 className="text-xs font-bold text-[#0a1b34]">
              {selectedTplId ? 'Edit Selected Template' : 'Create New Template'}
            </h4>
            <input
              type="text"
              required
              value={tplName}
              onChange={(e) => setTplName(e.target.value)}
              placeholder="Template name"
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
            />
            <select
              value={tplCategory}
              onChange={(e) => setTplCategory(e.target.value as TemplateCategory)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
            >
              {Object.entries(TEMPLATE_CATEGORY_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
            {isEmail && (
              <input
                type="text"
                value={tplSubject}
                onChange={(e) => setTplSubject(e.target.value)}
                placeholder="Subject (supports {{name}}, {{appRef}})"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
              />
            )}
            <textarea
              required
              rows={5}
              value={tplBody}
              onChange={(e) => setTplBody(e.target.value)}
              placeholder="Message body. Merge tags: {{name}}, {{appRef}}, {{membershipId}}, {{status}}, {{expiryDate}}, {{amount}}, {{country}}, {{city}}, {{eventName}}"
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
            />
            <button
              type="submit"
              disabled={saving}
              className="w-full py-2 bg-[#0a1b34] text-white text-xs font-semibold rounded-md cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Template'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-5 space-y-4">
          <h3 className="text-base font-bold text-[#0a1b34]">
            Prepare &amp; Launch Free {isEmail ? 'Email' : 'WhatsApp'} Draft
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">
                {isEmail ? 'Recipient Email Address *' : 'Recipient WhatsApp Number (with country code) *'}
              </label>
              <input
                type={isEmail ? 'email' : 'tel'}
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder={isEmail ? 'member@company.com' : '+923001234567'}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <input value={varName} onChange={(e) => setVarName(e.target.value)} placeholder="Name" className="px-2.5 py-1.5 border border-slate-300 rounded" />
            <input value={varRef} onChange={(e) => setVarRef(e.target.value)} placeholder="Application Ref" className="px-2.5 py-1.5 border border-slate-300 rounded" />
            <input value={varId} onChange={(e) => setVarId(e.target.value)} placeholder="Membership ID" className="px-2.5 py-1.5 border border-slate-300 rounded" />
            <input value={varStatus} onChange={(e) => setVarStatus(e.target.value)} placeholder="Status" className="px-2.5 py-1.5 border border-slate-300 rounded" />
            <input value={varExpiry} onChange={(e) => setVarExpiry(e.target.value)} placeholder="Expiry Date" className="px-2.5 py-1.5 border border-slate-300 rounded" />
            <input value={varAmount} onChange={(e) => setVarAmount(e.target.value)} placeholder="Amount" className="px-2.5 py-1.5 border border-slate-300 rounded" />
            <input value={varCountry} onChange={(e) => setVarCountry(e.target.value)} placeholder="Country" className="px-2.5 py-1.5 border border-slate-300 rounded" />
            <input value={varCity} onChange={(e) => setVarCity(e.target.value)} placeholder="City" className="px-2.5 py-1.5 border border-slate-300 rounded" />
            <input value={varEvent} onChange={(e) => setVarEvent(e.target.value)} placeholder="Event Name" className="sm:col-span-2 px-2.5 py-1.5 border border-slate-300 rounded" />
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-md p-4 space-y-2 text-xs">
            <div className="font-bold text-[#0a1b34] flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Live Preview</span>
            </div>
            {isEmail && (
              <div className="font-semibold text-slate-800 border-b border-slate-200 pb-2">
                Subject: {previewSubject}
              </div>
            )}
            <pre className="whitespace-pre-wrap font-sans text-slate-700 leading-relaxed">
              {previewBody || 'Select a template or type a message on the left to preview it here.'}
            </pre>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {freeUrl ? (
              <a
                href={freeUrl}
                target={isEmail ? undefined : '_blank'}
                rel={isEmail ? undefined : 'noopener noreferrer'}
                onClick={() => void handleLogFreeHandoff()}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#c59b38] hover:bg-[#d9b65c] text-[#050f1e] text-xs font-bold rounded-md"
              >
                <ExternalLink className="w-4 h-4" />
                <span>{isEmail ? 'Open in Email App (Free)' : 'Open in WhatsApp (Free)'}</span>
              </a>
            ) : (
              <span className="text-xs text-slate-500">
                Enter recipient above to activate the free {isEmail ? 'mailto:' : 'wa.me'} launcher.
              </span>
            )}
            <button
              type="button"
              onClick={handleCopyMessage}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-slate-300 hover:bg-slate-50 text-[#0a1b34] text-xs font-semibold rounded-md cursor-pointer"
            >
              <ClipboardCopy className="w-3.5 h-3.5" />
              <span>Copy Message</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
