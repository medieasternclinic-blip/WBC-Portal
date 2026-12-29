import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { isBootstrappedAdminUser } from './adminMediaStore';
import {
  getUserStaffRole,
  recordWorkflowRun,
  safeId,
  saveLead,
  saveTask,
} from './automationStore';
import {
  buildDefaultWbcKnowledgeBase,
  DEFAULT_AGENT_SETTINGS,
  type AiAccessTier,
  type AiActionRequestType,
  type AiAgentId,
  type AiAgentSettingRecord,
  type AiKnowledgeEntry,
  type AiLanguage,
} from './aiAgentsConfig';
import type { StaffRoleId, StaffRoleRecord } from './automationTypes';

export interface AiConversationRecord {
  id: string;
  ownerUid: string;
  ownerEmail: string;
  agentId: AiAgentId;
  title: string;
  language: AiLanguage;
  messageCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AiMessageRecord {
  id: string;
  conversationId: string;
  ownerUid: string;
  agentId: AiAgentId;
  role: 'user' | 'assistant';
  content: string;
  language: AiLanguage;
  model: string;
  createdAt?: unknown;
}

export interface AiActionRequestRecord {
  id: string;
  requesterUid: string;
  requesterEmail: string;
  agentId: AiAgentId;
  requestType: AiActionRequestType;
  title: string;
  details: string;
  status: 'pending' | 'approved' | 'rejected' | 'sent_to_automation';
  automationRefId: string;
  reviewedByUid: string;
  reviewNote: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AiActivityLogRecord {
  id: string;
  actorUid: string;
  actorEmail: string;
  actorRole: string;
  agentId: string;
  eventType: 'chat' | 'access_denied' | 'api_error' | 'action_request' | 'settings_update' | 'kb_update';
  status: 'ok' | 'error' | 'denied' | 'not_configured';
  summary: string;
  createdAt?: unknown;
}

export interface AiServerStatus {
  configured: boolean;
  provider: string;
  model: string;
  serverTokenVerification?: string;
  missingKeyWarning?: string;
}

export async function fetchAiServerStatus(): Promise<AiServerStatus> {
  try {
    const resp = await fetch('/api/ai/status');
    if (!resp.ok) {
      return {
        configured: false,
        provider: 'Google Gemini Interactions API',
        model: 'gemini-helium',
        missingKeyWarning: `Server status check returned HTTP ${resp.status}.`,
      };
    }
    return (await resp.json()) as AiServerStatus;
  } catch {
    return {
      configured: false,
      provider: 'Google Gemini Interactions API',
      model: 'gemini-helium',
      missingKeyWarning: 'Unable to reach /api/ai/status endpoint.',
    };
  }
}

export async function resolveAiCallerIdentity(user: User | null): Promise<{
  tier: AiAccessTier;
  staffRole: StaffRoleRecord | null;
}> {
  if (!user || !user.emailVerified) {
    return { tier: 'public', staffRole: null };
  }
  if (isBootstrappedAdminUser(user)) {
    const role = await getUserStaffRole(user);
    return { tier: 'admin', staffRole: role };
  }
  const staffRole = await getUserStaffRole(user);
  if (staffRole && staffRole.status === 'active') {
    return { tier: 'admin', staffRole };
  }
  return { tier: 'member', staffRole: null };
}

export async function callAiAgentBackend(params: {
  user: User | null;
  agentId: AiAgentId;
  message: string;
  language: AiLanguage;
  history: { role: 'user' | 'assistant'; content: string }[];
  context: string;
  customInstruction?: string;
}): Promise<{ reply: string; model: string }> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (params.user) {
    try {
      const idToken = await params.user.getIdToken();
      if (idToken) {
        headers.Authorization = `Bearer ${idToken}`;
      }
    } catch {
      // Proceed without token; server treats caller as public
    }
  }

  const resp = await fetch('/api/ai/chat', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      agentId: params.agentId,
      message: params.message,
      language: params.language,
      history: params.history.slice(-10),
      context: params.context.slice(0, 14000),
      customInstruction: params.customInstruction?.slice(0, 600) || '',
    }),
  });

  const data = (await resp.json().catch(() => ({}))) as {
    reply?: string;
    model?: string;
    error?: string;
    code?: string;
  };

  if (!resp.ok || !data.reply) {
    const err = new Error(data.error || `AI request failed (HTTP ${resp.status}).`);
    (err as Error & { code?: string; status?: number }).code = data.code;
    (err as Error & { code?: string; status?: number }).status = resp.status;
    throw err;
  }

  return { reply: data.reply, model: data.model || 'gemini-helium' };
}

// =============================================================================
// CONVERSATIONS & MESSAGES
// =============================================================================

export async function listMyAiConversations(uid: string): Promise<AiConversationRecord[]> {
  try {
    const snap = await getDocs(
      query(
        collection(db, 'aiConversations'),
        where('ownerUid', '==', uid),
        orderBy('updatedAt', 'desc'),
        limit(40)
      )
    );
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AiConversationRecord, 'id'>) }));
  } catch (err) {
    console.warn('Unable to load AI conversations:', err);
    return [];
  }
}

export async function listAllAiConversationsAdmin(): Promise<AiConversationRecord[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'aiConversations'), orderBy('updatedAt', 'desc'), limit(60))
    );
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AiConversationRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'aiConversations');
  }
}

export async function listAiMessages(conversationId: string, uid: string): Promise<AiMessageRecord[]> {
  try {
    const snap = await getDocs(
      query(
        collection(db, 'aiMessages'),
        where('conversationId', '==', conversationId),
        where('ownerUid', '==', uid),
        orderBy('createdAt', 'asc'),
        limit(100)
      )
    );
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AiMessageRecord, 'id'>) }));
  } catch (err) {
    console.warn('Unable to load AI messages:', err);
    return [];
  }
}

export async function listAiMessagesAdmin(conversationId: string): Promise<AiMessageRecord[]> {
  try {
    const snap = await getDocs(
      query(
        collection(db, 'aiMessages'),
        where('conversationId', '==', conversationId),
        orderBy('createdAt', 'asc'),
        limit(100)
      )
    );
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AiMessageRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'aiMessages');
  }
}

export async function createOrEnsureConversation(
  user: User,
  agentId: AiAgentId,
  language: AiLanguage,
  firstPrompt: string,
  existingId?: string | null
): Promise<string> {
  if (existingId) return existingId;
  const id = safeId('aiconv');
  try {
    await setDoc(doc(db, 'aiConversations', id), {
      ownerUid: user.uid,
      ownerEmail: (user.email || '').slice(0, 140),
      agentId,
      title: firstPrompt.trim().slice(0, 90) || 'WBC AI Conversation',
      language,
      messageCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `aiConversations/${id}`);
  }
}

export async function saveAiMessage(
  user: User,
  conversationId: string,
  agentId: AiAgentId,
  role: 'user' | 'assistant',
  content: string,
  language: AiLanguage,
  model = 'gemini-helium'
): Promise<string> {
  const msgId = safeId('aimsg');
  try {
    await setDoc(doc(db, 'aiMessages', msgId), {
      conversationId,
      ownerUid: user.uid,
      agentId,
      role,
      content: content.slice(0, 8000),
      language,
      model: model.slice(0, 60),
      createdAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'aiConversations', conversationId), {
      messageCount: increment(1),
      updatedAt: serverTimestamp(),
    });
    return msgId;
  } catch (err) {
    console.warn('Could not persist AI message:', err);
    return msgId;
  }
}

// =============================================================================
// ACTION REQUESTS (LEVEL 2 → EXISTING WBC AUTOMATION CENTER)
// =============================================================================

export async function createAiActionRequest(
  user: User,
  payload: {
    agentId: AiAgentId;
    requestType: AiActionRequestType;
    title: string;
    details: string;
  }
): Promise<string> {
  const id = safeId('aiact');
  try {
    await setDoc(doc(db, 'aiActionRequests', id), {
      requesterUid: user.uid,
      requesterEmail: (user.email || '').slice(0, 140),
      agentId: payload.agentId,
      requestType: payload.requestType,
      title: payload.title.trim().slice(0, 140),
      details: payload.details.trim().slice(0, 1600),
      status: 'pending',
      automationRefId: '',
      reviewedByUid: '',
      reviewNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await logAiActivity(user, 'member', payload.agentId, 'action_request', 'ok', `Submitted Level 2 request: ${payload.title}`);
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `aiActionRequests/${id}`);
  }
}

export async function listAiActionRequestsAdmin(): Promise<AiActionRequestRecord[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'aiActionRequests'), orderBy('updatedAt', 'desc'), limit(100))
    );
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AiActionRequestRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'aiActionRequests');
  }
}

export async function reviewAiActionRequest(
  adminUser: User,
  adminRole: StaffRoleId,
  req: AiActionRequestRecord,
  decision: 'approved' | 'rejected' | 'send_to_automation',
  reviewNote: string
): Promise<string> {
  let automationRefId = req.automationRefId || '';
  let nextStatus: AiActionRequestRecord['status'] =
    decision === 'send_to_automation' ? 'sent_to_automation' : decision;

  if (decision === 'send_to_automation') {
    if (req.requestType === 'b2b_matching_request' || req.requestType === 'jv_proposal_draft') {
      automationRefId = await saveLead(adminUser, adminRole, {
        fullName: req.requesterEmail.split('@')[0] || 'WBC Member',
        companyName: req.title.slice(0, 100),
        email: req.requesterEmail,
        phone: '',
        whatsapp: '',
        country: 'Global',
        city: '',
        source: `AI Agent (${req.agentId})`,
        pipelineStage: 'new',
        assignedUid: adminUser.uid,
        assignedName: adminUser.displayName || adminUser.email || 'Admin',
        assignedRole: adminRole,
        followUpDate: new Date().toISOString().slice(0, 10),
        estimatedValue: 0,
        currency: 'USD',
        notes: req.details.slice(0, 1000),
      });
    } else {
      automationRefId = await saveTask(adminUser, adminRole, {
        title: `[AI] ${req.title}`.slice(0, 140),
        description: `${req.details}\n\nRequester: ${req.requesterEmail}`.slice(0, 1000),
        assignedToUid: adminUser.uid,
        assignedToName: adminUser.displayName || adminUser.email || 'Admin',
        assignedRole: adminRole,
        relatedType: req.requestType,
        relatedId: req.id,
        priority: 'medium',
        dueDate: new Date().toISOString().slice(0, 10),
        status: 'todo',
      });
    }
    await recordWorkflowRun(
      adminUser,
      { id: 'manual-comms', name: `AI Action → ${req.requestType}`, trigger: 'manual' },
      'success',
      automationRefId,
      `Transferred approved AI request "${req.title}" into existing WBC Automation Center.`
    );
  }

  try {
    await updateDoc(doc(db, 'aiActionRequests', req.id), {
      status: nextStatus,
      automationRefId,
      reviewedByUid: adminUser.uid,
      reviewNote: reviewNote.trim().slice(0, 400),
      updatedAt: serverTimestamp(),
    });
    return automationRefId;
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `aiActionRequests/${req.id}`);
  }
}

// =============================================================================
// AGENT SETTINGS (SUPER ADMIN CONTROL)
// =============================================================================

export async function listAiAgentSettings(): Promise<Record<AiAgentId, AiAgentSettingRecord>> {
  const merged = {} as Record<AiAgentId, AiAgentSettingRecord>;
  (Object.keys(DEFAULT_AGENT_SETTINGS) as AiAgentId[]).forEach((id) => {
    merged[id] = { ...DEFAULT_AGENT_SETTINGS[id], updatedByUid: '' };
  });
  try {
    const snap = await getDocs(query(collection(db, 'aiAgentSettings'), limit(20)));
    snap.docs.forEach((d) => {
      const data = d.data() as AiAgentSettingRecord;
      if (data.agentId && merged[data.agentId]) {
        merged[data.agentId] = data;
      }
    });
  } catch {
    // Public or restricted read falls back safely to defaults
  }
  return merged;
}

export async function saveAiAgentSetting(
  adminUser: User,
  setting: Omit<AiAgentSettingRecord, 'updatedByUid' | 'updatedAt'>
): Promise<void> {
  try {
    await setDoc(doc(db, 'aiAgentSettings', setting.agentId), {
      agentId: setting.agentId,
      enabled: Boolean(setting.enabled),
      allowMembers: Boolean(setting.allowMembers),
      allowStaff: Boolean(setting.allowStaff),
      dailyLimitPerUser: Math.min(500, Math.max(1, Number(setting.dailyLimitPerUser) || 50)),
      supportedLanguages: setting.supportedLanguages.length ? setting.supportedLanguages : ['en', 'ur'],
      customInstruction: setting.customInstruction.trim().slice(0, 600),
      escalationContact: setting.escalationContact.trim().slice(0, 140) || 'global@wbcintl.com',
      updatedByUid: adminUser.uid,
      updatedAt: serverTimestamp(),
    });
    await logAiActivity(
      adminUser,
      'admin',
      setting.agentId,
      'settings_update',
      'ok',
      `Updated AI Agent settings for ${setting.agentId} (enabled=${setting.enabled})`
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `aiAgentSettings/${setting.agentId}`);
  }
}

// =============================================================================
// KNOWLEDGE BASE (BUILT-IN + ADMIN CUSTOM FIRESTORE ENTRIES)
// =============================================================================

export async function listAiKnowledgeBase(): Promise<AiKnowledgeEntry[]> {
  const builtIn = buildDefaultWbcKnowledgeBase();
  try {
    const snap = await getDocs(
      query(collection(db, 'aiKnowledgeBase'), orderBy('updatedAt', 'desc'), limit(60))
    );
    const custom = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<AiKnowledgeEntry, 'id'>),
      isBuiltIn: false,
    }));
    return [...builtIn, ...custom];
  } catch {
    return builtIn;
  }
}

export async function saveAiKnowledgeEntry(
  adminUser: User,
  entry: { category: string; title: string; content: string; sourceUrl: string; isActive: boolean },
  existingId?: string
): Promise<string> {
  const id = existingId || safeId('kb');
  try {
    await setDoc(doc(db, 'aiKnowledgeBase', id), {
      category: entry.category.trim().slice(0, 80),
      title: entry.title.trim().slice(0, 140),
      content: entry.content.trim().slice(0, 3000),
      sourceUrl: entry.sourceUrl.trim().slice(0, 300),
      isActive: Boolean(entry.isActive),
      updatedByUid: adminUser.uid,
      updatedAt: serverTimestamp(),
    });
    await logAiActivity(
      adminUser,
      'admin',
      'knowledge-base',
      'kb_update',
      'ok',
      `${existingId ? 'Updated' : 'Added'} KB entry "${entry.title}"`
    );
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `aiKnowledgeBase/${id}`);
  }
}

export async function deleteAiKnowledgeEntry(adminUser: User, id: string, title: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'aiKnowledgeBase', id));
    await logAiActivity(adminUser, 'admin', 'knowledge-base', 'kb_update', 'ok', `Deleted KB entry "${title}"`);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `aiKnowledgeBase/${id}`);
  }
}

// =============================================================================
// IMMUTABLE AI ACTIVITY LOGS
// =============================================================================

export async function logAiActivity(
  user: User | null,
  role: string,
  agentId: string,
  eventType: AiActivityLogRecord['eventType'],
  status: AiActivityLogRecord['status'],
  summary: string
): Promise<void> {
  if (!user) return;
  try {
    await setDoc(doc(db, 'aiActivityLogs', safeId('ailog')), {
      actorUid: user.uid,
      actorEmail: (user.email || '').slice(0, 140),
      actorRole: role.slice(0, 40),
      agentId: agentId.slice(0, 40),
      eventType,
      status,
      summary: summary.slice(0, 400),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking audit logging
  }
}

export async function listAiActivityLogsAdmin(): Promise<AiActivityLogRecord[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'aiActivityLogs'), orderBy('createdAt', 'desc'), limit(120))
    );
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AiActivityLogRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'aiActivityLogs');
  }
}

// =============================================================================
// LIVE AUTHORIZED DATABASE CONTEXT GATHERER (PRIVACY-SCOPED & READ-ONLY)
// =============================================================================

export async function gatherAuthorizedContextForAgent(
  agentId: AiAgentId,
  tier: AiAccessTier,
  user: User | null
): Promise<string> {
  const parts: string[] = [];

  // 1. Approved WBC Knowledge Base (built-in + active custom entries)
  const kb = (await listAiKnowledgeBase()).filter((e) => e.isActive);
  if (agentId === 'portal-guide') {
    parts.push(
      '--- APPROVED WBC KNOWLEDGE BASE ---\n' +
        kb.map((e) => `[${e.category}] ${e.title}: ${e.content}`).join('\n\n')
    );
  } else if (agentId === 'global-expansion') {
    parts.push(
      '--- APPROVED EXPANSION & JV KNOWLEDGE ---\n' +
        kb
          .filter((e) => e.id !== 'kb-advertising')
          .map((e) => `[${e.category}] ${e.title}: ${e.content}`)
          .join('\n\n')
    );
  } else if (agentId === 'careers-community') {
    parts.push(
      '--- APPROVED CAREERS, YOUTH & COMPLIANCE KNOWLEDGE ---\n' +
        kb
          .filter((e) =>
            ['kb-membership-tiers', 'kb-programs', 'kb-compliance'].includes(e.id) || !e.isBuiltIn
          )
          .map((e) => `[${e.category}] ${e.title}: ${e.content}`)
          .join('\n\n')
    );
  } else {
    parts.push(
      '--- APPROVED WBC KNOWLEDGE SUMMARY ---\n' +
        kb
          .slice(0, 6)
          .map((e) => `[${e.category}] ${e.title}: ${e.content.slice(0, 900)}`)
          .join('\n')
    );
  }

  // 2. Member's OWN profile ONLY (never other members' data!)
  if (user && tier !== 'public' && agentId === 'portal-guide') {
    try {
      const memSnap = await getDoc(doc(db, 'vipMemberships', user.uid));
      if (memSnap.exists()) {
        const d = memSnap.data();
        parts.push(
          `--- CURRENT SIGNED-IN MEMBER OWN RECORD ---\nApp Ref: ${d.applicationRef || 'N/A'}\nMembership ID: ${d.membershipId || 'Not issued yet'}\nStatus: ${d.status}\nPayment Verified: ${d.paymentVerified ? 'Yes' : 'No'}\nCountry/City: ${d.country}, ${d.city}\nExpiry Date: ${d.expiryDate || 'N/A'}`
        );
      }
    } catch {
      // Non-fatal
    }
  }

  // 3. Approved public directory / marketplace / providers for Agent 2
  if (agentId === 'marketplace-trade' && tier !== 'public') {
    try {
      const [dirSnap, exhSnap, provSnap, clsSnap] = await Promise.all([
        getDocs(query(collection(db, 'businessDirectory'), where('status', '==', 'approved'), limit(15))),
        getDocs(query(collection(db, 'exhibitors'), where('status', '==', 'approved'), limit(10))),
        getDocs(query(collection(db, 'officialProviders'), where('status', '==', 'active'), limit(10))),
        getDocs(query(collection(db, 'classifiedListings'), where('status', '==', 'approved'), limit(10))),
      ]);
      const dirList = dirSnap.docs.map((d) => {
        const v = d.data();
        return `- ${v.companyName} (${v.category}, ${v.businessType}, ${v.city}/${v.country}) [Verified:${v.isVerified ? 'Yes' : 'No'}]`;
      });
      const exhList = exhSnap.docs.map((d) => {
        const v = d.data();
        return `- Exhibitor: ${v.companyName || v.brandName} (Hall ${v.hallNumber || 'N/A'}, ${v.country || ''})`;
      });
      const provList = provSnap.docs.map((d) => {
        const v = d.data();
        return `- Official Provider: ${v.companyName} (${v.primaryCategory}, ${v.country})`;
      });
      const clsList = clsSnap.docs.map((d) => {
        const v = d.data();
        return `- Listing: ${v.title} (${v.listingType}, ${v.currency} ${v.price}, ${v.city}/${v.country})`;
      });
      parts.push(
        `--- ACTUAL APPROVED LIVE MARKETPLACE & DIRECTORY RECORDS ---\nDirectory Companies (${dirList.length}):\n${dirList.join('\n') || 'None approved yet.'}\nExhibitors (${exhList.length}):\n${exhList.join('\n') || 'None approved yet.'}\nOfficial Service Providers (${provList.length}):\n${provList.join('\n') || 'None active yet.'}\nClassifieds (${clsList.length}):\n${clsList.join('\n') || 'None approved yet.'}`
      );
    } catch {
      parts.push('--- LIVE MARKETPLACE RECORDS ---\nUnable to read approved listings right now.');
    }
  }

  // 4. Admin-only executive live summary (STRICTLY gated on tier === 'admin')
  if (agentId === 'admin-command' && tier === 'admin') {
    const safeGet = async (colName: string, max = 120) => {
      try {
        const snap = await getDocs(query(collection(db, colName), limit(max)));
        return snap.docs.map((d) => d.data());
      } catch {
        return null;
      }
    };
    const [mems, pays, dir, exh, cls, spApps, leads, net, coms, evts, tasks] = await Promise.all([
      safeGet('vipMemberships'),
      safeGet('vipPayments'),
      safeGet('businessDirectory'),
      safeGet('exhibitors'),
      safeGet('classifiedListings'),
      safeGet('serviceProviderApps'),
      safeGet('automationLeads'),
      safeGet('automationNetworkMembers'),
      safeGet('automationCommissions'),
      safeGet('automationEvents'),
      safeGet('automationTasks'),
    ]);

    const fmt = (arr: Record<string, unknown>[] | null, label: string, fn: (a: Record<string, unknown>[]) => string) =>
      arr === null ? `${label}: UNAVAILABLE (permission/network)` : `${label} (${arr.length}): ${fn(arr)}`;

    const countryCount = (arr: Record<string, unknown>[]) => {
      const map: Record<string, number> = {};
      arr.forEach((r) => {
        const c = String(r.country || 'Unknown');
        map[c] = (map[c] || 0) + 1;
      });
      return Object.entries(map)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([k, v]) => `${k}:${v}`)
        .join(', ') || 'none';
    };

    const summaryLines = [
      '--- LIVE AUTHORIZED ADMIN DATABASE SNAPSHOT (READ-ONLY) ---',
      fmt(mems, 'Memberships', (a) => `active=${a.filter((x) => x.status === 'active').length}, pending=${a.filter((x) => ['submitted', 'payment_pending', 'under_verification'].includes(String(x.status))).length}, expired=${a.filter((x) => x.status === 'expired').length}, topCountries=[${countryCount(a)}]`),
      fmt(pays, 'Payments', (a) => `verified=${a.filter((x) => x.verificationStatus === 'verified').length}, underReview=${a.filter((x) => x.verificationStatus === 'under_review').length}, verifiedSum=${a.filter((x) => x.verificationStatus === 'verified').reduce((s, x) => s + (Number(x.amount) || 0), 0)}`),
      fmt(dir, 'Business Directory', (a) => `approved=${a.filter((x) => x.status === 'approved').length}, pending=${a.filter((x) => x.status === 'pending').length}, verified=${a.filter((x) => x.isVerified === true).length}, featured=${a.filter((x) => x.isFeatured === true).length}, countries=[${countryCount(a)}]`),
      fmt(exh, 'Exhibition Stalls', (a) => `approved=${a.filter((x) => x.status === 'approved').length}, pending=${a.filter((x) => x.status === 'pending').length}`),
      fmt(cls, 'Marketplace Classifieds', (a) => `approved=${a.filter((x) => x.status === 'approved').length}, pending=${a.filter((x) => x.status === 'pending').length}`),
      fmt(spApps, 'Service Provider Apps', (a) => `submitted=${a.filter((x) => x.status === 'submitted').length}, active=${a.filter((x) => x.status === 'active').length}`),
      fmt(leads, 'CRM Leads', (a) => `won=${a.filter((x) => x.pipelineStage === 'won').length}, new=${a.filter((x) => x.pipelineStage === 'new').length}, topCountries=[${countryCount(a)}]`),
      fmt(net, 'Coordinators/Ambassadors/JVs', (a) => `coordinators=${a.filter((x) => x.networkType === 'coordinator').length}, ambassadors=${a.filter((x) => x.networkType === 'ambassador').length}, countryJV=${a.filter((x) => x.networkType === 'country_jv').length}, cityJV=${a.filter((x) => x.networkType === 'city_jv').length}`),
      fmt(coms, 'Commissions Ledger', (a) => `verifiedEntries=${a.filter((x) => x.paymentVerified === true).length}, blockedUnverified=${a.filter((x) => x.paymentVerified !== true).length}, approvedOrPaidSum=${a.filter((x) => x.paymentVerified === true && ['approved', 'paid'].includes(String(x.status))).reduce((s, x) => s + (Number(x.commissionAmount) || 0), 0)}`),
      fmt(evts, 'Event Registrations', (a) => `confirmed=${a.filter((x) => x.status === 'confirmed').length}, checkedIn=${a.filter((x) => x.status === 'checked_in').length}`),
      fmt(tasks, 'Automation Tasks', (a) => `open=${a.filter((x) => x.status !== 'done').length}, done=${a.filter((x) => x.status === 'done').length}`),
      'NOTE: Matrimonial private profiles are intentionally EXCLUDED from AI context for privacy.',
    ];
    parts.push(summaryLines.join('\n'));
  }

  return parts.join('\n\n').slice(0, 14000);
}
