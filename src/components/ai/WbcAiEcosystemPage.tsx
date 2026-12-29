import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  AlertTriangle,
  ArrowLeft,
  Bot,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  ClipboardList,
  Compass,
  Copy,
  Globe2,
  History,
  Loader2,
  Lock,
  Mail,
  MessageSquarePlus,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { auth } from '../../firebase';
import { VoiceInputButton } from '../voice/VoiceInputButton';
import {
  AI_ACTION_TYPE_LABELS,
  WBC_AI_AGENTS,
  canAccessAgent,
  getAllowedAgentsForTier,
  type AiAccessTier,
  type AiActionRequestType,
  type AiAgentId,
  type AiAgentSettingRecord,
  type AiLanguage,
} from '../../data/aiAgentsConfig';
import {
  callAiAgentBackend,
  createAiActionRequest,
  createOrEnsureConversation,
  fetchAiServerStatus,
  gatherAuthorizedContextForAgent,
  listAiAgentSettings,
  listAiMessages,
  listMyAiConversations,
  logAiActivity,
  resolveAiCallerIdentity,
  saveAiMessage,
  type AiConversationRecord,
  type AiServerStatus,
} from '../../data/aiAgentsStore';
import { DEFAULT_AGENT_SETTINGS } from '../../data/aiAgentsConfig';

interface WbcAiEcosystemPageProps {
  onBack: () => void;
  onOpenAdmin?: () => void;
  initialAgentId?: AiAgentId;
  embeddedAdminOnly?: boolean;
}

interface UiMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  language: AiLanguage;
  model?: string;
  isError?: boolean;
}

const WELCOME_MESSAGE_EN =
  'Welcome to WBC AI Assistant. Choose an AI Agent and tell us how we can help you connect, collaborate, expand and succeed globally.';

const WELCOME_MESSAGE_UR =
  'ڈبلیو بی سی اے آئی اسسٹنٹ میں خوش آمدید۔ ایک اے آئی ایجنٹ منتخب کریں اور بتائیں کہ ہم عالمی سطح پر رابطے، تعاون، توسیع اور کامیابی میں آپ کی کیا مدد کر سکتے ہیں۔';

const AGENT_ICONS: Record<AiAgentId, typeof Compass> = {
  'portal-guide': Compass,
  'marketplace-trade': Briefcase,
  'global-expansion': Building2,
  'careers-community': Users,
  'admin-command': ShieldCheck,
};

function createInitialSettings(): Record<AiAgentId, AiAgentSettingRecord> {
  const obj = {} as Record<AiAgentId, AiAgentSettingRecord>;
  (Object.keys(DEFAULT_AGENT_SETTINGS) as AiAgentId[]).forEach((k) => {
    obj[k] = { ...DEFAULT_AGENT_SETTINGS[k], updatedByUid: '' };
  });
  return obj;
}

export function WbcAiEcosystemPage({
  onBack,
  onOpenAdmin,
  initialAgentId,
  embeddedAdminOnly = false,
}: WbcAiEcosystemPageProps) {
  const [user, setUser] = useState<User | null>(null);
  const [tier, setTier] = useState<AiAccessTier>('public');
  const [authReady, setAuthReady] = useState(false);

  const [serverStatus, setServerStatus] = useState<AiServerStatus | null>(null);
  const [settings, setSettings] = useState<Record<AiAgentId, AiAgentSettingRecord>>(createInitialSettings);

  const [language, setLanguage] = useState<AiLanguage>('en');
  const [activeAgentId, setActiveAgentId] = useState<AiAgentId>(
    embeddedAdminOnly ? 'admin-command' : initialAgentId || 'portal-guide'
  );

  const [conversations, setConversations] = useState<AiConversationRecord[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  // Level 2 Action Request Drawer
  const [actionOpen, setActionOpen] = useState(false);
  const [actionType, setActionType] = useState<AiActionRequestType>('support_request');
  const [actionTitle, setActionTitle] = useState('');
  const [actionDetails, setActionDetails] = useState('');
  const [actionSaving, setActionSaving] = useState(false);
  const [actionStatusMsg, setActionStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const refreshConversations = useCallback(async (u: User | null) => {
    if (!u || !u.emailVerified) {
      setConversations([]);
      return;
    }
    const list = await listMyAiConversations(u.uid);
    setConversations(list);
  }, []);

  useEffect(() => {
    let active = true;
    fetchAiServerStatus().then((st) => {
      if (active) setServerStatus(st);
    });
    listAiAgentSettings().then((cfg) => {
      if (active) setSettings(cfg);
    });
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (!active) return;
      setUser(u);
      const identity = await resolveAiCallerIdentity(u);
      if (!active) return;
      setTier(identity.tier);
      setAuthReady(true);
      await refreshConversations(u);
      if (embeddedAdminOnly && identity.tier === 'admin') {
        setActiveAgentId('admin-command');
      } else if (initialAgentId && canAccessAgent(identity.tier, initialAgentId)) {
        setActiveAgentId(initialAgentId);
      } else if (!canAccessAgent(identity.tier, 'portal-guide')) {
        setActiveAgentId('portal-guide');
      }
    });
    return () => {
      active = false;
      unsub();
    };
  }, [embeddedAdminOnly, initialAgentId, refreshConversations]);

  useEffect(() => {
    if (!canAccessAgent(tier, activeAgentId)) {
      setActiveAgentId('portal-guide');
    }
  }, [tier, activeAgentId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const allowedAgents = embeddedAdminOnly && tier === 'admin'
    ? WBC_AI_AGENTS.filter((a) => a.id === 'admin-command')
    : getAllowedAgentsForTier(tier);

  const activeAgent = WBC_AI_AGENTS.find((a) => a.id === activeAgentId) || WBC_AI_AGENTS[0];
  const activeSetting = settings[activeAgentId] || DEFAULT_AGENT_SETTINGS[activeAgentId];

  const agentEnabledForTier =
    Boolean(activeSetting.enabled) &&
    (tier === 'admin' ? activeSetting.allowStaff !== false : tier === 'public' ? true : activeSetting.allowMembers !== false);

  const escalationEmail = activeSetting.escalationContact || 'global@wbcintl.com';
  const suggestedPrompts = language === 'ur' ? activeAgent.suggestedQuestionsUr : activeAgent.suggestedQuestionsEn;

  const startNewChat = (agentOverride?: AiAgentId) => {
    if (agentOverride) setActiveAgentId(agentOverride);
    setActiveConvId(null);
    setMessages([]);
    setInput('');
    setSidebarOpen(false);
  };

  const openSavedConversation = async (conv: AiConversationRecord) => {
    if (!user || !canAccessAgent(tier, conv.agentId)) return;
    setActiveAgentId(conv.agentId);
    setActiveConvId(conv.id);
    setLanguage(conv.language || 'en');
    setSidebarOpen(false);
    const rows = await listAiMessages(conv.id, user.uid);
    setMessages(
      rows.map((m) => ({
        id: m.id,
        role: m.role,
        content: m.content,
        language: m.language,
        model: m.model,
      }))
    );
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Clipboard unavailable in restricted browser contexts
    }
  };

  const sendPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || sending) return;

    if (!agentEnabledForTier) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          language,
          isError: true,
          content:
            language === 'ur'
              ? 'یہ اے آئی ایجنٹ اس وقت منتظمین کی جانب سے عارضی طور پر بند ہے۔ برائے مہربانی ہیومن سپورٹ سے رابطہ کریں۔'
              : 'This AI Agent is currently paused by WBC administrators for your role. Please contact human support below.',
        },
      ]);
      return;
    }

    const userMsgId = `u-${Date.now()}`;
    const userMsg: UiMessage = { id: userMsgId, role: 'user', content: trimmed, language };
    const priorHistory = messages
      .filter((m) => !m.isError)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const authorizedContext = await gatherAuthorizedContextForAgent(activeAgentId, tier, user);
      const { reply, model } = await callAiAgentBackend({
        user,
        agentId: activeAgentId,
        message: trimmed,
        language,
        history: priorHistory,
        context: authorizedContext,
        customInstruction: activeSetting.customInstruction,
      });

      const assistantMsg: UiMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: reply,
        language,
        model,
      };
      setMessages((prev) => [...prev, assistantMsg]);

      if (user && user.emailVerified) {
        const convId = await createOrEnsureConversation(user, activeAgentId, language, trimmed, activeConvId);
        setActiveConvId(convId);
        await saveAiMessage(user, convId, activeAgentId, 'user', trimmed, language, model);
        await saveAiMessage(user, convId, activeAgentId, 'assistant', reply, language, model);
        await logAiActivity(user, tier, activeAgentId, 'chat', 'ok', `Completed ${language.toUpperCase()} chat turn.`);
        await refreshConversations(user);
      }
    } catch (err) {
      const status = (err as Error & { status?: number }).status;
      const errMessage = err instanceof Error ? err.message : 'Unable to reach WBC AI service.';
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          language,
          isError: true,
          content: errMessage,
        },
      ]);
      if (user && user.emailVerified) {
        await logAiActivity(
          user,
          tier,
          activeAgentId,
          status === 403 ? 'access_denied' : 'api_error',
          status === 503 ? 'not_configured' : status === 403 ? 'denied' : 'error',
          errMessage
        );
      }
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendPrompt(input);
  };

  const handleActionRequestSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setActionStatusMsg(null);
    if (!user || !user.emailVerified) {
      setActionStatusMsg({ ok: false, text: 'Please sign in with a verified member account to submit a request.' });
      return;
    }
    if (!actionTitle.trim() || !actionDetails.trim()) {
      setActionStatusMsg({ ok: false, text: 'Please fill both title and details.' });
      return;
    }
    setActionSaving(true);
    try {
      const reqId = await createAiActionRequest(user, {
        agentId: activeAgentId,
        requestType: actionType,
        title: actionTitle,
        details: actionDetails,
      });
      setActionTitle('');
      setActionDetails('');
      setActionStatusMsg({
        ok: true,
        text: `Request ${reqId} queued for Admin approval in the WBC Automation Center.`,
      });
    } catch (err) {
      setActionStatusMsg({
        ok: false,
        text: err instanceof Error ? err.message : 'Could not save action request.',
      });
    } finally {
      setActionSaving(false);
    }
  };

  const roleBadgeLabel =
    tier === 'admin'
      ? 'Admin Access · All 5 Agents'
      : tier === 'member'
        ? 'Member Access · 4 Agents'
        : 'Public Guest · Agents 1 & 4';

  const containerClass = embeddedAdminOnly
    ? 'font-[Poppins,sans-serif] rounded-xl border border-[#c59b38]/30 bg-[#050f1e] text-white overflow-hidden flex flex-col lg:flex-row min-h-[620px]'
    : 'font-[Poppins,sans-serif] min-h-screen bg-[#050f1e] text-white flex flex-col';

  return (
    <div className={containerClass}>
      {/* Top Bar (standalone mode only) */}
      {!embeddedAdminOnly && (
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 bg-[#050f1e]/95 backdrop-blur-md border-b border-[#c59b38]/30 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-medium text-slate-100 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Portal</span>
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="w-4 h-4 text-[#ebd189] shrink-0" />
              <div className="truncate">
                <div className="text-sm font-semibold text-white truncate">
                  WBC AI Agents Ecosystem
                </div>
                <div className="text-[10px] text-[#ebd189] truncate">
                  5 Central Role-Based Agents
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              className="lg:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#c59b38]/40 bg-[#0a1b34] text-[#ebd189] text-xs font-medium cursor-pointer"
            >
              <Bot className="w-3.5 h-3.5" />
              <span>Agents</span>
            </button>
            <div className="inline-flex rounded-lg border border-white/15 overflow-hidden text-xs font-semibold">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-2.5 py-1.5 cursor-pointer ${
                  language === 'en' ? 'bg-[#c59b38] text-[#050f1e]' : 'bg-[#0a1b34] text-slate-200 hover:bg-white/10'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage('ur')}
                className={`px-2.5 py-1.5 cursor-pointer ${
                  language === 'ur' ? 'bg-[#c59b38] text-[#050f1e]' : 'bg-[#0a1b34] text-slate-200 hover:bg-white/10'
                }`}
              >
                اردو
              </button>
            </div>
            {tier === 'admin' && onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0a1b34] border border-[#c59b38]/50 text-[#ebd189] hover:bg-[#c59b38] hover:text-[#050f1e] text-xs font-semibold transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Admin Control</span>
              </button>
            )}
          </div>
        </header>
      )}

      {/* Main Split Workspace */}
      <div className={`flex-1 flex min-h-0 relative ${embeddedAdminOnly ? 'w-full' : ''}`}>
        {/* Left Sidebar: Agents + History */}
        <aside
          className={`${
            sidebarOpen ? 'flex fixed inset-y-16 left-0 z-40 shadow-2xl' : 'hidden lg:flex'
          } ${embeddedAdminOnly ? 'lg:w-72' : 'w-80'} shrink-0 flex-col bg-[#0a1b34] border-r border-[#c59b38]/20 overflow-y-auto`}
        >
          <div className="p-4 border-b border-white/10 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#ebd189]">
                <ShieldCheck className="w-3.5 h-3.5" />
                {roleBadgeLabel}
              </span>
              {embeddedAdminOnly && (
                <div className="inline-flex rounded border border-white/15 overflow-hidden text-[10px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setLanguage('en')}
                    className={`px-2 py-0.5 cursor-pointer ${
                      language === 'en' ? 'bg-[#c59b38] text-[#050f1e]' : 'bg-[#050f1e] text-slate-300'
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => setLanguage('ur')}
                    className={`px-2 py-0.5 cursor-pointer ${
                      language === 'ur' ? 'bg-[#c59b38] text-[#050f1e]' : 'bg-[#050f1e] text-slate-300'
                    }`}
                  >
                    اردو
                  </button>
                </div>
              )}
            </div>

            {serverStatus && (
              <div
                className={`text-[11px] px-3 py-2 rounded-lg border flex items-start gap-2 ${
                  serverStatus.configured
                    ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
                    : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                }`}
              >
                {serverStatus.configured ? (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <div className="font-semibold">
                    {serverStatus.configured
                      ? `Live API Connected (${serverStatus.model})`
                      : 'AI API Key Not Configured'}
                  </div>
                  {!serverStatus.configured && (
                    <div className="text-[10px] text-amber-100/80 mt-0.5">
                      Set GEMINI_API_KEY on the server to activate live replies.
                    </div>
                  )}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => startNewChat()}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-[#c59b38] hover:bg-[#ebd189] text-[#050f1e] text-xs font-semibold transition-colors cursor-pointer"
            >
              <MessageSquarePlus className="w-4 h-4" />
              <span>{language === 'ur' ? 'نئی گفتگو شروع کریں' : 'New Conversation'}</span>
            </button>
          </div>

          {/* Allowed Agents List */}
          <div className="p-3 space-y-1.5 border-b border-white/10">
            <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              {language === 'ur' ? 'دستیاب اے آئی ایجنٹس' : 'Available AI Agents'}
            </div>
            {allowedAgents.map((agent) => {
              const Icon = AGENT_ICONS[agent.id];
              const isSelected = agent.id === activeAgentId;
              const isPaused = !settings[agent.id]?.enabled;
              return (
                <button
                  key={agent.id}
                  type="button"
                  onClick={() => startNewChat(agent.id)}
                  className={`w-full text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#c59b38]/15 border-[#c59b38] text-white'
                      : 'bg-[#050f1e]/50 border-white/10 text-slate-200 hover:border-[#c59b38]/40'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <span
                      className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                        isSelected ? 'bg-[#c59b38] text-[#050f1e]' : 'bg-white/10 text-[#ebd189]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-semibold truncate">
                          #{agent.number} {language === 'ur' ? agent.urduName : agent.shortTitle}
                        </span>
                        {isPaused && (
                          <span className="text-[9px] font-semibold text-amber-300 uppercase">Paused</span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-2">
                        {agent.accessLabel}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}

            {!embeddedAdminOnly && tier !== 'admin' && (
              <div className="mt-2 p-2.5 rounded-lg border border-white/10 bg-[#050f1e]/70 text-[10px] text-slate-400 space-y-1">
                <div className="flex items-center gap-1.5 font-semibold text-slate-300">
                  <Lock className="w-3 h-3 text-[#c59b38]" />
                  <span>
                    {tier === 'public'
                      ? 'Sign in as a verified member to unlock Agents 2 & 3.'
                      : 'Agent 5 (Admin Command) is restricted to authorized WBC Admins.'}
                  </span>
                </div>
                {tier === 'public' && onOpenAdmin && (
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="text-[#ebd189] hover:underline font-semibold cursor-pointer"
                  >
                    Sign In / Portal Access
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Saved Conversation History */}
          <div className="p-3 space-y-1.5 flex-1">
            <div className="px-2 pb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              <History className="w-3 h-3" />
              <span>{language === 'ur' ? 'سابقہ گفتگو' : 'Conversation History'}</span>
            </div>
            {!authReady ? (
              <div className="px-2 text-[11px] text-slate-500">Checking account...</div>
            ) : !user || !user.emailVerified ? (
              <div className="px-2 text-[11px] text-slate-500">
                Sign in with a verified email to save and revisit chat history.
              </div>
            ) : conversations.length === 0 ? (
              <div className="px-2 text-[11px] text-slate-500">No saved conversations yet.</div>
            ) : (
              conversations.map((conv) => (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => openSavedConversation(conv)}
                  className={`w-full text-left px-2.5 py-2 rounded-lg text-[11px] transition-colors cursor-pointer ${
                    activeConvId === conv.id
                      ? 'bg-white/10 text-[#ebd189] font-semibold'
                      : 'text-slate-300 hover:bg-white/5'
                  }`}
                >
                  <div className="truncate">{conv.title}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5 flex items-center justify-between">
                    <span>{conv.agentId}</span>
                    <span>{conv.messageCount} msgs</span>
                  </div>
                </button>
              ))
            )}
          </div>
        </aside>

        {/* Right Chat Workspace */}
        <main className="flex-1 flex flex-col min-w-0 bg-[radial-gradient(circle_at_top,#0f2546_0%,#050f1e_55%)]">
          {/* Agent Header */}
          <div className="px-4 sm:px-6 py-3 border-b border-white/10 bg-[#050f1e]/60 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#c59b38]/20 text-[#ebd189] border border-[#c59b38]/40">
                  Agent {activeAgent.number} of 5
                </span>
                <span className="text-[10px] text-slate-400">{activeAgent.accessLabel}</span>
              </div>
              <h1 className="text-sm sm:text-base font-semibold text-white mt-1 truncate">
                {language === 'ur' ? activeAgent.urduName : activeAgent.name}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {tier !== 'public' && (
                <button
                  type="button"
                  onClick={() => {
                    setActionStatusMsg(null);
                    setActionOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#c59b38]/50 bg-[#0a1b34] text-[#ebd189] hover:bg-[#c59b38] hover:text-[#050f1e] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <ClipboardList className="w-3.5 h-3.5" />
                  <span>{language === 'ur' ? 'ایکشن ریکویسٹ' : 'Action Request'}</span>
                </button>
              )}
              <a
                href={`mailto:${escalationEmail}?subject=${encodeURIComponent(`WBC AI Escalation: ${activeAgent.shortTitle}`)}`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-xs text-slate-200"
              >
                <Mail className="w-3.5 h-3.5 text-[#ebd189]" />
                <span>Human Support</span>
              </a>
              <a
                href={`https://wa.me/923055544475?text=${encodeURIComponent(`Hello WBC International Support, I need assistance from ${activeAgent.name}.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/10 hover:bg-emerald-500/20 text-xs text-emerald-200"
              >
                <Globe2 className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {activeAgent.restrictedNotice && (
            <div className="px-4 sm:px-6 py-2 bg-[#0a1b34]/90 border-b border-white/10 text-[11px] text-slate-300 flex items-start gap-2">
              <ShieldAlert className="w-3.5 h-3.5 text-[#ebd189] shrink-0 mt-0.5" />
              <span>{activeAgent.restrictedNotice}</span>
            </div>
          )}

          {/* Chat Feed */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-4">
            {messages.length === 0 ? (
              <div className="max-w-3xl mx-auto py-4 sm:py-8 space-y-6">
                <div className="rounded-2xl border border-[#c59b38]/30 bg-[#0a1b34]/80 p-5 sm:p-6 space-y-3 shadow-xl">
                  <div className="flex items-center gap-2 text-[#ebd189]">
                    <Sparkles className="w-5 h-5" />
                    <span className="text-xs font-semibold uppercase tracking-wider">
                      WBC International · Connect · Collaborate · Expand · Succeed Globally
                    </span>
                  </div>
                  <p
                    dir={language === 'ur' ? 'rtl' : 'ltr'}
                    className="text-sm sm:text-base font-medium text-white leading-relaxed"
                  >
                    {language === 'ur' ? WELCOME_MESSAGE_UR : WELCOME_MESSAGE_EN}
                  </p>
                  <p
                    dir={language === 'ur' ? 'rtl' : 'ltr'}
                    className="text-xs sm:text-sm text-slate-300 leading-relaxed"
                  >
                    {language === 'ur' ? activeAgent.urduDescription : activeAgent.description}
                  </p>
                </div>

                <div className="space-y-2.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    {language === 'ur' ? 'تجویز کردہ سوالات' : 'Suggested Questions'}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {suggestedPrompts.map((q) => (
                      <button
                        key={q}
                        type="button"
                        dir={language === 'ur' ? 'rtl' : 'ltr'}
                        disabled={sending}
                        onClick={() => void sendPrompt(q)}
                        className="text-left p-3 rounded-xl border border-white/10 bg-[#0a1b34]/60 hover:border-[#c59b38]/60 hover:bg-[#0a1b34] text-xs text-slate-100 leading-relaxed transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="max-w-3xl mx-auto space-y-4">
                {messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  const isRtl = msg.language === 'ur';
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[90%] sm:max-w-[82%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed shadow-md ${
                          isUser
                            ? 'bg-[#c59b38] text-[#050f1e] font-medium'
                            : msg.isError
                              ? 'bg-red-950/70 border border-red-500/40 text-red-100'
                              : 'bg-[#0a1b34] border border-white/15 text-slate-100'
                        }`}
                      >
                        {!isUser && (
                          <div className="flex items-center justify-between gap-3 mb-1.5 pb-1.5 border-b border-white/10 text-[10px]">
                            <span className="font-semibold text-[#ebd189] flex items-center gap-1">
                              <Bot className="w-3 h-3" />
                              {msg.isError ? 'WBC AI Notice' : activeAgent.shortTitle}
                            </span>
                            <button
                              type="button"
                              onClick={() => void handleCopy(msg.id, msg.content)}
                              className="inline-flex items-center gap-1 text-slate-300 hover:text-white cursor-pointer"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-400" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                        )}
                        <div
                          dir={isRtl ? 'rtl' : 'ltr'}
                          className="whitespace-pre-wrap break-words"
                        >
                          {msg.content}
                        </div>
                      </div>
                    </div>
                  );
                })}
                {sending && (
                  <div className="flex justify-start">
                    <div className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-[#0a1b34] border border-[#c59b38]/30 text-xs text-[#ebd189]">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{language === 'ur' ? 'جواب تیار کیا جا رہا ہے...' : 'Analyzing authorized WBC records...'}</span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="p-3 sm:p-4 border-t border-white/10 bg-[#050f1e]/90"
          >
            {voiceError && (
              <div className="max-w-3xl mx-auto mb-2 px-3 py-1.5 rounded-lg bg-rose-950/70 border border-rose-500/40 text-rose-100 text-[11px] flex items-center justify-between gap-2">
                <span>{voiceError}</span>
                <button
                  type="button"
                  onClick={() => setVoiceError(null)}
                  className="p-0.5 hover:bg-white/10 rounded cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            <div className="max-w-3xl mx-auto flex items-end gap-2">
              <textarea
                rows={2}
                value={input}
                dir={language === 'ur' ? 'rtl' : 'ltr'}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void sendPrompt(input);
                  }
                }}
                placeholder={
                  language === 'ur'
                    ? 'اپنا سوال اردو یا انگریزی میں لکھیں یا بول کر درج کریں...'
                    : `Ask ${activeAgent.shortTitle} or use voice typing...`
                }
                className="flex-1 resize-none rounded-xl bg-[#0a1b34] border border-white/20 focus:border-[#c59b38] focus:outline-none px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-slate-400"
              />
              <VoiceInputButton
                preferredLang={language === 'ur' ? 'ur-PK' : 'en-US'}
                theme="dark"
                disabled={sending}
                onTranscript={(text) => {
                  setVoiceError(null);
                  setInput((prev) => (prev ? `${prev} ${text}` : text));
                }}
                onError={(msg) => setVoiceError(msg)}
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                className="h-11 px-4 rounded-xl bg-[#c59b38] hover:bg-[#ebd189] disabled:opacity-50 text-[#050f1e] font-semibold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
              >
                {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                <span className="hidden sm:inline">{language === 'ur' ? 'بھیجیں' : 'Send'}</span>
              </button>
            </div>
            <div className="max-w-3xl mx-auto mt-2 text-[10px] text-slate-400 flex flex-wrap items-center justify-between gap-2">
              <span>
                Level 3 Lock: AI cannot verify payments, approve commissions, release payouts, change prices, or publish ads.
              </span>
              <span>WBC International (Private) Limited</span>
            </div>
          </form>
        </main>
      </div>

      {/* Level 2 Action Request Modal */}
      {actionOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#0a1b34] border border-[#c59b38]/40 text-white shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-[#ebd189]">
                  Submit Level 2 Action Request
                </h2>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  Reviewed by human Admin before entering the WBC Automation Center.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActionOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleActionRequestSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Request Category
                </label>
                <select
                  value={actionType}
                  onChange={(e) => setActionType(e.target.value as AiActionRequestType)}
                  className="w-full rounded-lg bg-[#050f1e] border border-white/20 px-3 py-2 text-xs text-white focus:border-[#c59b38] focus:outline-none"
                >
                  {(Object.keys(AI_ACTION_TYPE_LABELS) as AiActionRequestType[]).map((key) => (
                    <option key={key} value={key}>
                      {AI_ACTION_TYPE_LABELS[key]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  maxLength={140}
                  value={actionTitle}
                  onChange={(e) => setActionTitle(e.target.value)}
                  placeholder="e.g., B2B Textile Export Match Request (UAE)"
                  className="w-full rounded-lg bg-[#050f1e] border border-white/20 px-3 py-2 text-xs text-white focus:border-[#c59b38] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Details / Draft Summary
                </label>
                <textarea
                  rows={4}
                  required
                  maxLength={1600}
                  value={actionDetails}
                  onChange={(e) => setActionDetails(e.target.value)}
                  placeholder="Provide country, company/product, MOQ, or support details..."
                  className="w-full rounded-lg bg-[#050f1e] border border-white/20 px-3 py-2 text-xs text-white focus:border-[#c59b38] focus:outline-none"
                />
              </div>

              {actionStatusMsg && (
                <div
                  className={`text-xs px-3 py-2 rounded-lg border ${
                    actionStatusMsg.ok
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                      : 'border-red-500/40 bg-red-500/15 text-red-200'
                  }`}
                >
                  {actionStatusMsg.text}
                </div>
              )}

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActionOpen(false)}
                  className="px-4 py-2 rounded-lg border border-white/15 text-xs text-slate-200 hover:bg-white/10 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={actionSaving}
                  className="px-4 py-2 rounded-lg bg-[#c59b38] hover:bg-[#ebd189] disabled:opacity-50 text-[#050f1e] text-xs font-semibold cursor-pointer"
                >
                  {actionSaving ? 'Submitting...' : 'Queue for Admin Approval'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
