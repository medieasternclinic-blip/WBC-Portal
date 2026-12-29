import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  MessageSquare,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  AI_ACTION_TYPE_LABELS,
  DEFAULT_AGENT_SETTINGS,
  WBC_AI_AGENTS,
  type AiAgentId,
  type AiAgentSettingRecord,
  type AiKnowledgeEntry,
} from '../../data/aiAgentsConfig';
import {
  deleteAiKnowledgeEntry,
  fetchAiServerStatus,
  listAiActionRequestsAdmin,
  listAiActivityLogsAdmin,
  listAiAgentSettings,
  listAiKnowledgeBase,
  listAiMessagesAdmin,
  listAllAiConversationsAdmin,
  reviewAiActionRequest,
  saveAiAgentSetting,
  saveAiKnowledgeEntry,
  type AiActionRequestRecord,
  type AiActivityLogRecord,
  type AiConversationRecord,
  type AiMessageRecord,
  type AiServerStatus,
} from '../../data/aiAgentsStore';
import type { StaffRoleRecord } from '../../data/automationTypes';
import { WbcAiEcosystemPage } from './WbcAiEcosystemPage';

interface AdminAiControlPanelProps {
  user: User;
  staffRole: StaffRoleRecord | null;
  onOpenAiChat?: () => void;
}

type ControlSubTab = 'agents' | 'command' | 'knowledge' | 'requests' | 'conversations' | 'logs';

export function AdminAiControlPanel({
  user,
  staffRole,
  onOpenAiChat,
}: AdminAiControlPanelProps) {
  const [subTab, setSubTab] = useState<ControlSubTab>('agents');
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const [serverStatus, setServerStatus] = useState<AiServerStatus | null>(null);
  const [settings, setSettings] = useState<Record<AiAgentId, AiAgentSettingRecord>>(() => {
    const init = {} as Record<AiAgentId, AiAgentSettingRecord>;
    (Object.keys(DEFAULT_AGENT_SETTINGS) as AiAgentId[]).forEach((k) => {
      init[k] = { ...DEFAULT_AGENT_SETTINGS[k], updatedByUid: '' };
    });
    return init;
  });
  const [kbEntries, setKbEntries] = useState<AiKnowledgeEntry[]>([]);
  const [requests, setRequests] = useState<AiActionRequestRecord[]>([]);
  const [conversations, setConversations] = useState<AiConversationRecord[]>([]);
  const [selectedConv, setSelectedConv] = useState<AiConversationRecord | null>(null);
  const [selectedMessages, setSelectedMessages] = useState<AiMessageRecord[]>([]);
  const [logs, setLogs] = useState<AiActivityLogRecord[]>([]);

  // KB Form State
  const [kbEditingId, setKbEditingId] = useState<string | undefined>(undefined);
  const [kbCategory, setKbCategory] = useState('Official Policy Update');
  const [kbTitle, setKbTitle] = useState('');
  const [kbContent, setKbContent] = useState('');
  const [kbSourceUrl, setKbSourceUrl] = useState('');
  const [kbActive, setKbActive] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);

  const roleId = staffRole?.role || 'super_admin';

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [statusData, cfgData, kbData] = await Promise.all([
        fetchAiServerStatus(),
        listAiAgentSettings(),
        listAiKnowledgeBase(),
      ]);
      setServerStatus(statusData);
      setSettings(cfgData);
      setKbEntries(kbData);

      const [reqData, convData, logData] = await Promise.all([
        listAiActionRequestsAdmin().catch(() => []),
        listAllAiConversationsAdmin().catch(() => []),
        listAiActivityLogsAdmin().catch(() => []),
      ]);
      setRequests(reqData);
      setConversations(convData);
      setLogs(logData);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const updateLocalSetting = (agentId: AiAgentId, patch: Partial<AiAgentSettingRecord>) => {
    setSettings((prev) => ({
      ...prev,
      [agentId]: { ...prev[agentId], ...patch },
    }));
  };

  const handleSaveAgent = async (agentId: AiAgentId) => {
    setSavingId(agentId);
    setNotice(null);
    try {
      const cur = settings[agentId];
      await saveAiAgentSetting(user, {
        agentId: cur.agentId,
        enabled: cur.enabled,
        allowMembers: cur.allowMembers,
        allowStaff: cur.allowStaff,
        dailyLimitPerUser: cur.dailyLimitPerUser,
        supportedLanguages: cur.supportedLanguages,
        customInstruction: cur.customInstruction,
        escalationContact: cur.escalationContact,
      });
      setNotice({ ok: true, text: `Saved settings for ${agentId}.` });
    } catch (err) {
      setNotice({ ok: false, text: err instanceof Error ? err.message : 'Failed to save agent settings.' });
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveKb = async (e: FormEvent) => {
    e.preventDefault();
    if (!kbTitle.trim() || !kbContent.trim()) return;
    setSavingId('kb');
    setNotice(null);
    try {
      await saveAiKnowledgeEntry(
        user,
        {
          category: kbCategory,
          title: kbTitle,
          content: kbContent,
          sourceUrl: kbSourceUrl,
          isActive: kbActive,
        },
        kbEditingId
      );
      setKbEditingId(undefined);
      setKbTitle('');
      setKbContent('');
      setKbSourceUrl('');
      setKbActive(true);
      const updated = await listAiKnowledgeBase();
      setKbEntries(updated);
      setNotice({ ok: true, text: 'Knowledge base entry saved.' });
    } catch (err) {
      setNotice({ ok: false, text: err instanceof Error ? err.message : 'Failed to save KB entry.' });
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteKb = async (entry: AiKnowledgeEntry) => {
    if (entry.isBuiltIn) return;
    setNotice(null);
    try {
      await deleteAiKnowledgeEntry(user, entry.id, entry.title);
      setKbEntries((prev) => prev.filter((item) => item.id !== entry.id));
      setNotice({ ok: true, text: `Deleted "${entry.title}".` });
    } catch (err) {
      setNotice({ ok: false, text: err instanceof Error ? err.message : 'Failed to delete KB entry.' });
    }
  };

  const handleReviewRequest = async (
    req: AiActionRequestRecord,
    decision: 'approved' | 'rejected' | 'send_to_automation'
  ) => {
    setSavingId(req.id);
    setNotice(null);
    try {
      const refId = await reviewAiActionRequest(
        user,
        roleId,
        req,
        decision,
        decision === 'send_to_automation'
          ? 'Transferred to WBC Automation Center.'
          : `Marked ${decision} by Admin.`
      );
      const updated = await listAiActionRequestsAdmin();
      setRequests(updated);
      setNotice({
        ok: true,
        text:
          decision === 'send_to_automation'
            ? `Approved and created Automation Center record (${refId}).`
            : `Action request marked ${decision}.`,
      });
    } catch (err) {
      setNotice({ ok: false, text: err instanceof Error ? err.message : 'Could not update request.' });
    } finally {
      setSavingId(null);
    }
  };

  const handleOpenConversation = async (conv: AiConversationRecord) => {
    setSelectedConv(conv);
    setSelectedMessages([]);
    try {
      const rows = await listAiMessagesAdmin(conv.id);
      setSelectedMessages(rows);
    } catch (err) {
      setNotice({ ok: false, text: err instanceof Error ? err.message : 'Failed to load transcript.' });
    }
  };

  const pendingReqCount = requests.filter((r) => r.status === 'pending').length;
  const errorLogCount = logs.filter((l) => l.status === 'error' || l.status === 'not_configured').length;
  const deniedLogCount = logs.filter((l) => l.status === 'denied').length;

  return (
    <div className="font-[Poppins,sans-serif] space-y-6">
      {/* Header & Live API Status */}
      <div className="rounded-xl bg-[#0a1b34] border border-[#c59b38]/30 p-5 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#ebd189]">
            <ShieldCheck className="w-4 h-4" />
            <span>Admin AI Control Center · Strictly 5 Central Agents</span>
          </div>
          <h2 className="text-xl font-bold text-white">WBC AI Agents &amp; Governance</h2>
          <p className="text-xs text-slate-300 max-w-2xl">
            Manage agent availability, daily limits, languages, approved Knowledge Base, Level 2 Action Requests wired into the existing WBC Automation Center, authorized conversation review, and activity logs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {serverStatus && (
            <div
              className={`px-3 py-2 rounded-lg border text-xs flex items-center gap-2 ${
                serverStatus.configured
                  ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-100'
                  : 'border-amber-400/40 bg-amber-500/15 text-amber-100'
              }`}
            >
              {serverStatus.configured ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              )}
              <span>
                {serverStatus.configured
                  ? `API Ready · ${serverStatus.model}`
                  : 'API Key Missing on Server'}
              </span>
            </div>
          )}
          <button
            type="button"
            onClick={() => void loadAll()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/20 bg-white/5 hover:bg-white/10 text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          {onOpenAiChat && (
            <button
              type="button"
              onClick={onOpenAiChat}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#c59b38] hover:bg-[#ebd189] text-[#050f1e] text-xs font-semibold cursor-pointer"
            >
              <span>Open Full AI Portal</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Sub-tab Strip */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/80 rounded-lg">
        {(
          [
            { id: 'agents', label: '5 Agents Control', icon: Bot },
            { id: 'command', label: 'Agent 5: Admin Command', icon: ShieldCheck },
            { id: 'knowledge', label: `Knowledge Base (${kbEntries.length})`, icon: BookOpen },
            { id: 'requests', label: `Action Requests (${pendingReqCount})`, icon: ClipboardCheck },
            { id: 'conversations', label: `Conversations (${conversations.length})`, icon: MessageSquare },
            { id: 'logs', label: `Activity Logs (${logs.length})`, icon: Activity },
          ] as { id: ControlSubTab; label: string; icon: typeof Bot }[]
        ).map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                active ? 'bg-[#0a1b34] text-[#ebd189]' : 'text-slate-700 hover:text-[#0a1b34]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {notice && (
        <div
          className={`px-4 py-2.5 rounded-lg border text-xs font-medium ${
            notice.ok
              ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
              : 'border-red-300 bg-red-50 text-red-800'
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* TAB 1: 5 AGENTS CONFIGURATION */}
      {subTab === 'agents' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {WBC_AI_AGENTS.map((agent) => {
            const cfg = settings[agent.id];
            return (
              <div
                key={agent.id}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#9f791e]">
                      Agent {agent.number} · {agent.accessLabel}
                    </div>
                    <h3 className="text-sm font-bold text-[#0a1b34] mt-0.5">{agent.name}</h3>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0a1b34] cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={cfg.enabled}
                      onChange={(e) => updateLocalSetting(agent.id, { enabled: e.target.checked })}
                      className="accent-[#0a1b34] w-4 h-4"
                    />
                    <span>{cfg.enabled ? 'Enabled' : 'Paused'}</span>
                  </label>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <label className="flex items-center gap-1.5 text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      disabled={agent.id === 'admin-command'}
                      checked={agent.id === 'admin-command' ? false : cfg.allowMembers}
                      onChange={(e) => updateLocalSetting(agent.id, { allowMembers: e.target.checked })}
                      className="accent-[#0a1b34]"
                    />
                    <span>Allow Members</span>
                  </label>
                  <label className="flex items-center gap-1.5 text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cfg.allowStaff}
                      onChange={(e) => updateLocalSetting(agent.id, { allowStaff: e.target.checked })}
                      className="accent-[#0a1b34]"
                    />
                    <span>Allow Staff</span>
                  </label>
                  <div>
                    <span className="block text-[10px] font-semibold text-slate-500">Daily Limit / User</span>
                    <input
                      type="number"
                      min={1}
                      max={500}
                      value={cfg.dailyLimitPerUser}
                      onChange={(e) =>
                        updateLocalSetting(agent.id, { dailyLimitPerUser: Number(e.target.value) || 50 })
                      }
                      className="w-full mt-0.5 px-2 py-1 border border-slate-300 rounded text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="block text-[10px] font-semibold text-slate-500 mb-1">Languages</span>
                    <div className="flex items-center gap-3">
                      {(['en', 'ur'] as const).map((lng) => (
                        <label key={lng} className="inline-flex items-center gap-1 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={cfg.supportedLanguages.includes(lng)}
                            onChange={(e) => {
                              const next = e.target.checked
                                ? Array.from(new Set([...cfg.supportedLanguages, lng]))
                                : cfg.supportedLanguages.filter((x) => x !== lng);
                              updateLocalSetting(agent.id, {
                                supportedLanguages: next.length ? next : ['en'],
                              });
                            }}
                            className="accent-[#0a1b34]"
                          />
                          <span>{lng === 'en' ? 'English' : 'Urdu (RTL)'}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="block text-[10px] font-semibold text-slate-500 mb-1">Escalation Email</span>
                    <input
                      type="text"
                      value={cfg.escalationContact}
                      onChange={(e) => updateLocalSetting(agent.id, { escalationContact: e.target.value })}
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs"
                    />
                  </div>
                </div>

                <div className="text-xs">
                  <span className="block text-[10px] font-semibold text-slate-500 mb-1">
                    Custom Approved Instruction (Optional, max 600 chars)
                  </span>
                  <textarea
                    rows={2}
                    maxLength={600}
                    value={cfg.customInstruction}
                    onChange={(e) => updateLocalSetting(agent.id, { customInstruction: e.target.value })}
                    placeholder="Add approved tone guidance or seasonal campaign notes..."
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs"
                  />
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="text-[11px] text-slate-500">
                    {agent.id === 'admin-command' ? 'Strictly Admin-Only (Level 3 Locked)' : `${agent.responsibilitiesCount} responsibilities`}
                  </span>
                  <button
                    type="button"
                    disabled={savingId === agent.id}
                    onClick={() => void handleSaveAgent(agent.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0a1b34] hover:bg-[#142c52] text-[#ebd189] text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{savingId === agent.id ? 'Saving...' : 'Save Settings'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: EMBEDDED AGENT 5 COMMAND */}
      {subTab === 'command' && (
        <WbcAiEcosystemPage
          embeddedAdminOnly
          initialAgentId="admin-command"
          onBack={() => setSubTab('agents')}
        />
      )}

      {/* TAB 3: KNOWLEDGE BASE CRUD */}
      {subTab === 'knowledge' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form
            onSubmit={handleSaveKb}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-3 h-fit"
          >
            <h3 className="text-sm font-bold text-[#0a1b34] flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#9f791e]" />
              <span>{kbEditingId ? 'Edit Custom KB Entry' : 'Add Approved Knowledge Entry'}</span>
            </h3>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Category</label>
              <input
                type="text"
                required
                maxLength={80}
                value={kbCategory}
                onChange={(e) => setKbCategory(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Title</label>
              <input
                type="text"
                required
                maxLength={140}
                value={kbTitle}
                onChange={(e) => setKbTitle(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Verified Content</label>
              <textarea
                rows={5}
                required
                maxLength={3000}
                value={kbContent}
                onChange={(e) => setKbContent(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Source URL (optional)</label>
              <input
                type="text"
                maxLength={300}
                value={kbSourceUrl}
                onChange={(e) => setKbSourceUrl(e.target.value)}
                placeholder="https://www.wbcintl.com/..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={kbActive}
                onChange={(e) => setKbActive(e.target.checked)}
                className="accent-[#0a1b34]"
              />
              <span>Active (visible to AI Agents)</span>
            </label>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit"
                disabled={savingId === 'kb'}
                className="px-4 py-2 rounded-lg bg-[#0a1b34] text-[#ebd189] text-xs font-semibold cursor-pointer"
              >
                {savingId === 'kb' ? 'Saving...' : kbEditingId ? 'Update Entry' : 'Add Entry'}
              </button>
              {kbEditingId && (
                <button
                  type="button"
                  onClick={() => {
                    setKbEditingId(undefined);
                    setKbTitle('');
                    setKbContent('');
                    setKbSourceUrl('');
                  }}
                  className="px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {kbEntries.map((entry) => (
              <div
                key={entry.id}
                className="bg-white border border-slate-200 rounded-xl p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#9f791e]">
                      {entry.category} {entry.isBuiltIn ? '· Built-In Official' : '· Custom Firestore'}
                    </span>
                    <h4 className="text-sm font-bold text-[#0a1b34]">{entry.title}</h4>
                  </div>
                  {!entry.isBuiltIn && (
                    <div className="flex items-center gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setKbEditingId(entry.id);
                          setKbCategory(entry.category);
                          setKbTitle(entry.title);
                          setKbContent(entry.content);
                          setKbSourceUrl(entry.sourceUrl || '');
                          setKbActive(entry.isActive);
                        }}
                        className="text-[#0a1b34] hover:underline font-semibold cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteKb(entry)}
                        className="text-red-600 hover:underline font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        Delete
                      </button>
                    </div>
                  )}
                </div>
                <p className="text-xs text-slate-600 whitespace-pre-wrap line-clamp-4">
                  {entry.content}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: LEVEL 2 ACTION REQUESTS QUEUE → AUTOMATION CENTER */}
      {subTab === 'requests' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#0a1b34]">
                Level 2 Action Request Approval Queue
              </h3>
              <p className="text-xs text-slate-500">
                Approving &ldquo;Send to Automation Center&rdquo; writes directly into your existing Leads or Tasks module and records a workflow run.
              </p>
            </div>
          </div>

          {requests.length === 0 ? (
            <div className="text-xs text-slate-500 py-8 text-center">
              No AI action requests submitted yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {requests.map((req) => (
                <div key={req.id} className="py-4 flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="font-bold text-[#9f791e]">
                        {AI_ACTION_TYPE_LABELS[req.requestType] || req.requestType}
                      </span>
                      <span className="text-slate-500">from {req.requesterEmail}</span>
                      <span
                        className={`font-semibold uppercase ${
                          req.status === 'sent_to_automation'
                            ? 'text-emerald-700'
                            : req.status === 'rejected'
                              ? 'text-red-600'
                              : 'text-amber-700'
                        }`}
                      >
                        {req.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-[#0a1b34]">{req.title}</div>
                    <p className="text-xs text-slate-600 whitespace-pre-wrap">{req.details}</p>
                    {req.automationRefId && (
                      <div className="text-[11px] font-mono text-emerald-700">
                        Automation Ref: {req.automationRefId}
                      </div>
                    )}
                  </div>

                  {req.status === 'pending' && (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={savingId === req.id}
                        onClick={() => void handleReviewRequest(req, 'send_to_automation')}
                        className="px-3 py-1.5 rounded-lg bg-[#0a1b34] text-[#ebd189] text-xs font-semibold cursor-pointer"
                      >
                        Send to Automation Center
                      </button>
                      <button
                        type="button"
                        disabled={savingId === req.id}
                        onClick={() => void handleReviewRequest(req, 'approved')}
                        className="px-3 py-1.5 rounded-lg border border-emerald-600 text-emerald-700 text-xs font-semibold cursor-pointer"
                      >
                        Approve Only
                      </button>
                      <button
                        type="button"
                        disabled={savingId === req.id}
                        onClick={() => void handleReviewRequest(req, 'rejected')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-300 text-red-600 text-xs font-semibold cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: AUTHORIZED CONVERSATIONS REVIEW */}
      {subTab === 'conversations' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 space-y-2 max-h-[540px] overflow-y-auto">
            <div className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              Governance Disclosure: Authorized Admins may review AI transcripts for quality and compliance. Private matrimonial profiles are never stored here.
            </div>
            {conversations.length === 0 ? (
              <div className="text-xs text-slate-500 py-6 text-center">No saved conversations found.</div>
            ) : (
              conversations.map((conv) => (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => void handleOpenConversation(conv)}
                  className={`w-full text-left p-3 rounded-lg border text-xs cursor-pointer ${
                    selectedConv?.id === conv.id
                      ? 'border-[#0a1b34] bg-slate-100'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="font-bold text-[#0a1b34] truncate">{conv.title}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5 flex items-center justify-between gap-2">
                    <span className="truncate">{conv.ownerEmail || conv.ownerUid}</span>
                    <span>{conv.agentId}</span>
                  </div>
                </button>
              ))
            )}
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-4 space-y-3 max-h-[540px] overflow-y-auto">
            {!selectedConv ? (
              <div className="text-xs text-slate-500 py-10 text-center">
                Select a conversation on the left to inspect its transcript.
              </div>
            ) : (
              <>
                <div className="pb-2 border-b border-slate-200">
                  <div className="text-sm font-bold text-[#0a1b34]">{selectedConv.title}</div>
                  <div className="text-[11px] text-slate-500">
                    {selectedConv.ownerEmail} · {selectedConv.agentId} · {selectedConv.messageCount} messages
                  </div>
                </div>
                <div className="space-y-2.5">
                  {selectedMessages.map((m) => (
                    <div
                      key={m.id}
                      className={`p-3 rounded-lg text-xs whitespace-pre-wrap ${
                        m.role === 'user'
                          ? 'bg-slate-100 text-[#0a1b34] font-medium'
                          : 'bg-[#0a1b34] text-slate-100'
                      }`}
                    >
                      <div className="text-[10px] font-bold uppercase mb-1 opacity-75">
                        {m.role} · {m.model}
                      </div>
                      <div dir={m.language === 'ur' ? 'rtl' : 'ltr'}>{m.content}</div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* TAB 6: ACTIVITY LOGS */}
      {subTab === 'logs' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="text-[11px] text-slate-500 font-semibold">Total Logged Events</div>
              <div className="text-2xl font-bold text-[#0a1b34] mt-1">{logs.length}</div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="text-[11px] text-slate-500 font-semibold">Access Denied Events</div>
              <div className="text-2xl font-bold text-amber-700 mt-1">{deniedLogCount}</div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="text-[11px] text-slate-500 font-semibold">API / Config Errors</div>
              <div className="text-2xl font-bold text-red-700 mt-1">{errorLogCount}</div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3 font-semibold">Actor</th>
                  <th className="py-2 pr-3 font-semibold">Agent</th>
                  <th className="py-2 pr-3 font-semibold">Event</th>
                  <th className="py-2 pr-3 font-semibold">Status</th>
                  <th className="py-2 font-semibold">Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((l) => (
                  <tr key={l.id}>
                    <td className="py-2 pr-3 font-medium text-[#0a1b34]">{l.actorEmail || l.actorUid}</td>
                    <td className="py-2 pr-3 text-slate-600">{l.agentId}</td>
                    <td className="py-2 pr-3 text-slate-600">{l.eventType}</td>
                    <td className="py-2 pr-3">
                      <span
                        className={`font-semibold uppercase ${
                          l.status === 'ok'
                            ? 'text-emerald-700'
                            : l.status === 'denied'
                              ? 'text-amber-700'
                              : 'text-red-700'
                        }`}
                      >
                        {l.status}
                      </span>
                    </td>
                    <td className="py-2 text-slate-600">{l.summary}</td>
                  </tr>
                ))}
                {logs.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-slate-500">
                      No AI activity logged yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
