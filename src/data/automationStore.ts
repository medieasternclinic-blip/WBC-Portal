import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { isBootstrappedAdminUser } from './adminMediaStore';
import {
  DEFAULT_COMMUNICATION_TEMPLATES,
  type AutomationAuditLog,
  type AutomationCommissionEntry,
  type AutomationEventRegistration,
  type AutomationIntegrationSettings,
  type AutomationLead,
  type AutomationNetworkMember,
  type AutomationRunRecord,
  type AutomationTask,
  type AutomationTemplate,
  type AutomationWorkflow,
  type CommissionBeneficiaryRole,
  type RunStatus,
  type StaffRoleId,
  type StaffRoleRecord,
} from './automationTypes';

export function safeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function generateApplicationNumber(): string {
  const year = new Date().getFullYear();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  const alpha = Math.random().toString(36).slice(2, 4).toUpperCase();
  return `WBC-APP-${year}-${suffix}${alpha}`;
}

export function generateDigitalMembershipId(): string {
  const year = new Date().getFullYear();
  const part = Math.floor(100000 + Math.random() * 900000);
  return `WBC-ID-${year}-${part}`;
}

export function generateVerificationCode(): string {
  const token = Math.random().toString(36).slice(2, 8).toUpperCase();
  const digits = Math.floor(1000 + Math.random() * 9000);
  return `WBCV-${digits}-${token}`;
}

export function buildFreeMailtoUrl(to: string, subject: string, body: string): string {
  const cleanTo = to.trim();
  return `mailto:${encodeURIComponent(cleanTo)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildFreeWhatsAppUrl(phone: string, text: string): string {
  const digits = phone.replace(/[^0-9]/g, '');
  if (!digits) return '';
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function sanitizeCsvCell(value: unknown): string {
  const raw = String(value ?? '').replace(/\r?\n/g, ' ');
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export function exportRowsToCsv(filename: string, headers: string[], rows: unknown[][]): void {
  const csv = [
    headers.map(sanitizeCsvCell).join(','),
    ...rows.map((r) => r.map(sanitizeCsvCell).join(',')),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// =============================================================================
// RBAC STAFF ROLE RESOLUTION
// =============================================================================

export async function getUserStaffRole(user: User | null): Promise<StaffRoleRecord | null> {
  if (!user || !user.emailVerified) return null;
  if (isBootstrappedAdminUser(user)) {
    return {
      uid: user.uid,
      email: user.email || '',
      displayName: user.displayName || 'Primary Super Admin',
      role: 'super_admin',
      assignedCountry: 'Global',
      assignedRegion: 'Global',
      assignedCity: 'All Cities',
      status: 'active',
      grantedByUid: user.uid,
    };
  }
  try {
    const snap = await getDoc(doc(db, 'staffRoles', user.uid));
    if (snap.exists()) {
      const data = snap.data() as StaffRoleRecord;
      if (data.status === 'active') return data;
    }
    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    if (adminSnap.exists()) {
      return {
        uid: user.uid,
        email: user.email || '',
        displayName: user.displayName || 'WBC Admin',
        role: 'super_admin',
        assignedCountry: 'Global',
        assignedRegion: 'Global',
        assignedCity: 'All Cities',
        status: 'active',
        grantedByUid: user.uid,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function listStaffRoles(): Promise<StaffRoleRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'staffRoles'), orderBy('updatedAt', 'desc'), limit(100)));
    return snap.docs.map((d) => d.data() as StaffRoleRecord);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'staffRoles');
  }
}

export async function saveStaffRole(
  actor: User,
  payload: Omit<StaffRoleRecord, 'grantedByUid' | 'createdAt' | 'updatedAt'>
): Promise<void> {
  const path = `staffRoles/${payload.uid}`;
  try {
    const ref = doc(db, 'staffRoles', payload.uid);
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        email: payload.email.trim().toLowerCase().slice(0, 140),
        displayName: payload.displayName.trim().slice(0, 120),
        role: payload.role,
        assignedCountry: payload.assignedCountry.trim().slice(0, 80),
        assignedRegion: payload.assignedRegion.trim().slice(0, 80),
        assignedCity: payload.assignedCity.trim().slice(0, 80),
        status: payload.status,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        uid: payload.uid.trim(),
        email: payload.email.trim().toLowerCase().slice(0, 140),
        displayName: payload.displayName.trim().slice(0, 120),
        role: payload.role,
        assignedCountry: payload.assignedCountry.trim().slice(0, 80),
        assignedRegion: payload.assignedRegion.trim().slice(0, 80),
        assignedCity: payload.assignedCity.trim().slice(0, 80),
        status: payload.status,
        grantedByUid: actor.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await writeAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email || '',
      actorRole: 'super_admin',
      module: 'rbac',
      action: existing.exists() ? 'update_role' : 'assign_role',
      targetId: payload.uid,
      summary: `Set ${payload.displayName} (${payload.email}) as ${payload.role} [${payload.status}]`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteStaffRole(actor: User, uid: string): Promise<void> {
  const path = `staffRoles/${uid}`;
  try {
    await deleteDoc(doc(db, 'staffRoles', uid));
    await writeAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email || '',
      actorRole: 'super_admin',
      module: 'rbac',
      action: 'revoke_role',
      targetId: uid,
      summary: `Revoked staff RBAC access for UID ${uid}`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// =============================================================================
// IMMUTABLE AUDIT LOGS
// =============================================================================

export async function writeAuditLog(entry: {
  actorUid: string;
  actorEmail: string;
  actorRole: StaffRoleId | string;
  module: string;
  action: string;
  targetId: string;
  summary: string;
}): Promise<void> {
  try {
    await setDoc(doc(db, 'automationAuditLogs', safeId('log')), {
      actorUid: entry.actorUid.slice(0, 128),
      actorEmail: entry.actorEmail.slice(0, 140),
      actorRole: String(entry.actorRole).slice(0, 40),
      module: entry.module.slice(0, 50),
      action: entry.action.slice(0, 60),
      targetId: entry.targetId.slice(0, 128),
      summary: entry.summary.slice(0, 400),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.error('Audit log write failed:', err);
  }
}

export async function listAuditLogs(max = 100): Promise<AutomationAuditLog[]> {
  try {
    const snap = await getDocs(query(collection(db, 'automationAuditLogs'), orderBy('createdAt', 'desc'), limit(max)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AutomationAuditLog, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'automationAuditLogs');
  }
}

// =============================================================================
// WORKFLOW BUILDER & EXECUTION RUNS
// =============================================================================

export async function listWorkflows(): Promise<AutomationWorkflow[]> {
  try {
    const snap = await getDocs(query(collection(db, 'automationWorkflows'), orderBy('updatedAt', 'desc'), limit(100)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AutomationWorkflow, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'automationWorkflows');
  }
}

export async function saveWorkflow(
  actor: User,
  actorRole: StaffRoleId,
  data: Omit<AutomationWorkflow, 'id' | 'runCount' | 'failCount' | 'createdByUid' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || safeId('wf');
  const path = `automationWorkflows/${id}`;
  try {
    if (existingId) {
      await updateDoc(doc(db, 'automationWorkflows', id), {
        name: data.name.trim().slice(0, 120),
        trigger: data.trigger,
        conditionField: data.conditionField.trim().slice(0, 60),
        conditionValue: data.conditionValue.trim().slice(0, 120),
        actionType: data.actionType,
        requiresApproval: Boolean(data.requiresApproval),
        notifyEmail: Boolean(data.notifyEmail),
        notifyWhatsApp: Boolean(data.notifyWhatsApp),
        scheduleCron: data.scheduleCron.trim().slice(0, 60),
        enabled: Boolean(data.enabled),
        templateId: data.templateId.trim().slice(0, 128),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'automationWorkflows', id), {
        name: data.name.trim().slice(0, 120),
        trigger: data.trigger,
        conditionField: data.conditionField.trim().slice(0, 60),
        conditionValue: data.conditionValue.trim().slice(0, 120),
        actionType: data.actionType,
        requiresApproval: Boolean(data.requiresApproval),
        notifyEmail: Boolean(data.notifyEmail),
        notifyWhatsApp: Boolean(data.notifyWhatsApp),
        scheduleCron: data.scheduleCron.trim().slice(0, 60),
        enabled: Boolean(data.enabled),
        templateId: data.templateId.trim().slice(0, 128),
        runCount: 0,
        failCount: 0,
        lastRunAt: serverTimestamp(),
        createdByUid: actor.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await writeAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email || '',
      actorRole,
      module: 'workflows',
      action: existingId ? 'update_workflow' : 'create_workflow',
      targetId: id,
      summary: `${existingId ? 'Updated' : 'Created'} workflow "${data.name}" (${data.trigger} -> ${data.actionType})`,
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function toggleWorkflowEnabled(
  actor: User,
  actorRole: StaffRoleId,
  wf: AutomationWorkflow
): Promise<void> {
  try {
    await updateDoc(doc(db, 'automationWorkflows', wf.id), {
      enabled: !wf.enabled,
      updatedAt: serverTimestamp(),
    });
    await writeAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email || '',
      actorRole,
      module: 'workflows',
      action: !wf.enabled ? 'enable_workflow' : 'disable_workflow',
      targetId: wf.id,
      summary: `${!wf.enabled ? 'Enabled' : 'Disabled'} workflow "${wf.name}"`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `automationWorkflows/${wf.id}`);
  }
}

export async function deleteWorkflow(actor: User, actorRole: StaffRoleId, wfId: string, name: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'automationWorkflows', wfId));
    await writeAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email || '',
      actorRole,
      module: 'workflows',
      action: 'delete_workflow',
      targetId: wfId,
      summary: `Deleted workflow "${name}"`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `automationWorkflows/${wfId}`);
  }
}

export async function recordWorkflowRun(
  actor: User,
  wf: { id: string; name: string; trigger: string },
  status: RunStatus,
  targetRef: string,
  summary: string,
  errorMessage = '',
  prevCounts?: { runCount: number; failCount: number }
): Promise<void> {
  const runId = safeId('run');
  try {
    await setDoc(doc(db, 'automationRuns', runId), {
      workflowId: wf.id.slice(0, 128),
      workflowName: wf.name.slice(0, 120),
      trigger: wf.trigger.slice(0, 60),
      status,
      targetRef: targetRef.slice(0, 128),
      summary: summary.slice(0, 400),
      errorMessage: errorMessage.slice(0, 400),
      actorUid: actor.uid,
      actorEmail: (actor.email || '').slice(0, 140),
      createdAt: serverTimestamp(),
    });
    if (prevCounts && wf.id !== 'manual-comms') {
      await updateDoc(doc(db, 'automationWorkflows', wf.id), {
        runCount: prevCounts.runCount + 1,
        failCount: status === 'failed' ? prevCounts.failCount + 1 : prevCounts.failCount,
        lastRunAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `automationRuns/${runId}`);
  }
}

export async function listWorkflowRuns(max = 100): Promise<AutomationRunRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'automationRuns'), orderBy('createdAt', 'desc'), limit(max)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AutomationRunRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'automationRuns');
  }
}

// =============================================================================
// COMMUNICATION TEMPLATES (FREE EMAIL MAILTO / WHATSAPP WA.ME)
// =============================================================================

export async function listTemplates(): Promise<AutomationTemplate[]> {
  try {
    const snap = await getDocs(query(collection(db, 'automationTemplates'), orderBy('updatedAt', 'desc'), limit(100)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AutomationTemplate, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'automationTemplates');
  }
}

export async function seedDefaultTemplates(actor: User, actorRole: StaffRoleId): Promise<number> {
  let count = 0;
  for (const tpl of DEFAULT_COMMUNICATION_TEMPLATES) {
    const id = `tpl-${tpl.category}`;
    const ref = doc(db, 'automationTemplates', id);
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        ...tpl,
        updatedByUid: actor.uid,
        updatedAt: serverTimestamp(),
      });
      count += 1;
    }
  }
  await writeAuditLog({
    actorUid: actor.uid,
    actorEmail: actor.email || '',
    actorRole,
    module: 'templates',
    action: 'seed_defaults',
    targetId: 'automationTemplates',
    summary: `Seeded ${count} default communication templates`,
  });
  return count;
}

export async function saveTemplate(
  actor: User,
  actorRole: StaffRoleId,
  data: Omit<AutomationTemplate, 'id' | 'updatedByUid' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || safeId('tpl');
  try {
    await setDoc(doc(db, 'automationTemplates', id), {
      name: data.name.trim().slice(0, 120),
      category: data.category,
      channel: data.channel,
      subject: data.subject.trim().slice(0, 180),
      body: data.body.trim().slice(0, 3000),
      isActive: Boolean(data.isActive),
      updatedByUid: actor.uid,
      updatedAt: serverTimestamp(),
    });
    await writeAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email || '',
      actorRole,
      module: 'templates',
      action: existingId ? 'update_template' : 'create_template',
      targetId: id,
      summary: `${existingId ? 'Updated' : 'Created'} ${data.channel} template "${data.name}"`,
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `automationTemplates/${id}`);
  }
}

// =============================================================================
// CRM & LEAD MANAGEMENT
// =============================================================================

export async function listLeads(): Promise<AutomationLead[]> {
  try {
    const snap = await getDocs(query(collection(db, 'automationLeads'), orderBy('updatedAt', 'desc'), limit(200)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AutomationLead, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'automationLeads');
  }
}

export async function saveLead(
  actor: User,
  actorRole: StaffRoleId,
  data: Omit<AutomationLead, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || safeId('lead');
  try {
    if (existingId) {
      await updateDoc(doc(db, 'automationLeads', id), {
        fullName: data.fullName.trim().slice(0, 120),
        companyName: data.companyName.trim().slice(0, 140),
        email: data.email.trim().slice(0, 140),
        phone: data.phone.trim().slice(0, 40),
        whatsapp: data.whatsapp.trim().slice(0, 40),
        country: data.country.trim().slice(0, 80),
        city: data.city.trim().slice(0, 80),
        source: data.source.trim().slice(0, 80),
        pipelineStage: data.pipelineStage,
        assignedUid: data.assignedUid.trim().slice(0, 128),
        assignedName: data.assignedName.trim().slice(0, 120),
        assignedRole: data.assignedRole.trim().slice(0, 40),
        followUpDate: data.followUpDate.trim().slice(0, 40),
        estimatedValue: Math.max(0, Number(data.estimatedValue) || 0),
        currency: data.currency.trim().slice(0, 8) || 'USD',
        notes: data.notes.trim().slice(0, 1200),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'automationLeads', id), {
        fullName: data.fullName.trim().slice(0, 120),
        companyName: data.companyName.trim().slice(0, 140),
        email: data.email.trim().slice(0, 140),
        phone: data.phone.trim().slice(0, 40),
        whatsapp: data.whatsapp.trim().slice(0, 40),
        country: data.country.trim().slice(0, 80),
        city: data.city.trim().slice(0, 80),
        source: data.source.trim().slice(0, 80),
        pipelineStage: data.pipelineStage,
        assignedUid: data.assignedUid.trim().slice(0, 128),
        assignedName: data.assignedName.trim().slice(0, 120),
        assignedRole: data.assignedRole.trim().slice(0, 40),
        followUpDate: data.followUpDate.trim().slice(0, 40),
        estimatedValue: Math.max(0, Number(data.estimatedValue) || 0),
        currency: data.currency.trim().slice(0, 8) || 'USD',
        notes: data.notes.trim().slice(0, 1200),
        createdByUid: actor.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await writeAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email || '',
      actorRole,
      module: 'crm',
      action: existingId ? 'update_lead' : 'create_lead',
      targetId: id,
      summary: `${existingId ? 'Updated' : 'Captured'} lead "${data.fullName}" (${data.country}) — stage: ${data.pipelineStage}`,
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `automationLeads/${id}`);
  }
}

export async function deleteLead(actor: User, actorRole: StaffRoleId, leadId: string, name: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'automationLeads', leadId));
    await writeAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email || '',
      actorRole,
      module: 'crm',
      action: 'delete_lead',
      targetId: leadId,
      summary: `Deleted CRM lead "${name}"`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `automationLeads/${leadId}`);
  }
}

// =============================================================================
// TASK ASSIGNMENT
// =============================================================================

export async function listTasks(): Promise<AutomationTask[]> {
  try {
    const snap = await getDocs(query(collection(db, 'automationTasks'), orderBy('updatedAt', 'desc'), limit(200)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AutomationTask, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'automationTasks');
  }
}

export async function saveTask(
  actor: User,
  actorRole: StaffRoleId,
  data: Omit<AutomationTask, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || safeId('task');
  try {
    if (existingId) {
      await updateDoc(doc(db, 'automationTasks', id), {
        title: data.title.trim().slice(0, 140),
        description: data.description.trim().slice(0, 1000),
        assignedToUid: data.assignedToUid.trim().slice(0, 128),
        assignedToName: data.assignedToName.trim().slice(0, 120),
        assignedRole: data.assignedRole.trim().slice(0, 40),
        relatedType: data.relatedType.trim().slice(0, 40),
        relatedId: data.relatedId.trim().slice(0, 128),
        priority: data.priority,
        dueDate: data.dueDate.trim().slice(0, 40),
        status: data.status,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'automationTasks', id), {
        title: data.title.trim().slice(0, 140),
        description: data.description.trim().slice(0, 1000),
        assignedToUid: data.assignedToUid.trim().slice(0, 128),
        assignedToName: data.assignedToName.trim().slice(0, 120),
        assignedRole: data.assignedRole.trim().slice(0, 40),
        relatedType: data.relatedType.trim().slice(0, 40),
        relatedId: data.relatedId.trim().slice(0, 128),
        priority: data.priority,
        dueDate: data.dueDate.trim().slice(0, 40),
        status: data.status,
        createdByUid: actor.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await writeAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email || '',
      actorRole,
      module: 'tasks',
      action: existingId ? 'update_task' : 'create_task',
      targetId: id,
      summary: `${existingId ? 'Updated' : 'Assigned'} task "${data.title}" (${data.status}) to ${data.assignedToName || 'Unassigned'}`,
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `automationTasks/${id}`);
  }
}

export async function updateTaskStatus(
  actor: User,
  actorRole: StaffRoleId,
  taskId: string,
  title: string,
  status: AutomationTask['status']
): Promise<void> {
  try {
    await updateDoc(doc(db, 'automationTasks', taskId), {
      status,
      updatedAt: serverTimestamp(),
    });
    await writeAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email || '',
      actorRole,
      module: 'tasks',
      action: 'task_status',
      targetId: taskId,
      summary: `Moved task "${title}" to ${status}`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `automationTasks/${taskId}`);
  }
}

// =============================================================================
// COORDINATOR / AMBASSADOR / COUNTRY & CITY JV NETWORK
// =============================================================================

export async function listNetworkMembers(): Promise<AutomationNetworkMember[]> {
  try {
    const snap = await getDocs(query(collection(db, 'automationNetworkMembers'), orderBy('updatedAt', 'desc'), limit(200)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AutomationNetworkMember, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'automationNetworkMembers');
  }
}

export async function saveNetworkMember(
  actor: User,
  actorRole: StaffRoleId,
  data: Omit<AutomationNetworkMember, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || safeId('net');
  const cleanCode = (data.referralCode || `WBC-${data.networkType.toUpperCase().slice(0, 3)}-${Math.floor(1000 + Math.random() * 9000)}`)
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 40);
  try {
    if (existingId) {
      await updateDoc(doc(db, 'automationNetworkMembers', id), {
        networkType: data.networkType,
        fullName: data.fullName.trim().slice(0, 120),
        email: data.email.trim().slice(0, 140),
        phone: data.phone.trim().slice(0, 40),
        whatsapp: data.whatsapp.trim().slice(0, 40),
        country: data.country.trim().slice(0, 80),
        city: data.city.trim().slice(0, 80),
        tier: data.tier.trim().slice(0, 80),
        referralCode: cleanCode,
        commissionPct: Math.min(100, Math.max(0, Number(data.commissionPct) || 0)),
        status: data.status,
        paymentVerified: Boolean(data.paymentVerified),
        notes: data.notes.trim().slice(0, 1000),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'automationNetworkMembers', id), {
        networkType: data.networkType,
        fullName: data.fullName.trim().slice(0, 120),
        email: data.email.trim().slice(0, 140),
        phone: data.phone.trim().slice(0, 40),
        whatsapp: data.whatsapp.trim().slice(0, 40),
        country: data.country.trim().slice(0, 80),
        city: data.city.trim().slice(0, 80),
        tier: data.tier.trim().slice(0, 80),
        referralCode: cleanCode,
        commissionPct: Math.min(100, Math.max(0, Number(data.commissionPct) || 0)),
        status: data.status,
        paymentVerified: Boolean(data.paymentVerified),
        notes: data.notes.trim().slice(0, 1000),
        createdByUid: actor.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await writeAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email || '',
      actorRole,
      module: data.networkType,
      action: existingId ? 'update_partner' : 'add_partner',
      targetId: id,
      summary: `${existingId ? 'Updated' : 'Added'} ${data.networkType}: ${data.fullName} (${data.country}) — ${data.status}`,
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `automationNetworkMembers/${id}`);
  }
}

// =============================================================================
// COMMISSION LEDGER (VERIFIED TRANSACTIONS ONLY!)
// =============================================================================

export async function listCommissions(): Promise<AutomationCommissionEntry[]> {
  try {
    const snap = await getDocs(query(collection(db, 'automationCommissions'), orderBy('updatedAt', 'desc'), limit(200)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AutomationCommissionEntry, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'automationCommissions');
  }
}

export async function createCommissionEntry(
  actor: User,
  actorRole: StaffRoleId,
  input: {
    beneficiaryName: string;
    beneficiaryRole: CommissionBeneficiaryRole;
    referralCode: string;
    transactionRef: string;
    grossAmount: number;
    currency: string;
    commissionPct: number;
    paymentVerified: boolean;
    notes: string;
  }
): Promise<string> {
  const id = safeId('com');
  const gross = Math.max(0, Number(input.grossAmount) || 0);
  const pct = Math.min(50, Math.max(0, Number(input.commissionPct) || 0));
  // Strict WBC Rule: NEVER calculate payable commission from unverified transactions!
  const verified = Boolean(input.paymentVerified);
  const commissionAmount = verified ? Math.round(gross * (pct / 100) * 100) / 100 : 0;
  const status = verified ? 'pending_approval' : 'blocked_unverified';

  try {
    await setDoc(doc(db, 'automationCommissions', id), {
      beneficiaryName: input.beneficiaryName.trim().slice(0, 120),
      beneficiaryRole: input.beneficiaryRole,
      referralCode: input.referralCode.trim().toUpperCase().slice(0, 40),
      transactionRef: input.transactionRef.trim().slice(0, 80),
      grossAmount: gross,
      currency: input.currency.trim().slice(0, 8) || 'USD',
      commissionPct: pct,
      commissionAmount,
      paymentVerified: verified,
      status,
      approvedByUid: '',
      notes: input.notes.trim().slice(0, 600),
      createdByUid: actor.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await writeAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email || '',
      actorRole,
      module: 'commissions',
      action: 'create_commission',
      targetId: id,
      summary: verified
        ? `Logged ${commissionAmount} ${input.currency} (${pct}%) pending approval for ${input.beneficiaryName}`
        : `Blocked unverified transaction ${input.transactionRef} for ${input.beneficiaryName} (payable = 0)`,
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `automationCommissions/${id}`);
  }
}

export async function updateCommissionStatus(
  actor: User,
  actorRole: StaffRoleId,
  entry: AutomationCommissionEntry,
  nextStatus: 'pending_approval' | 'approved' | 'paid' | 'rejected'
): Promise<void> {
  if ((nextStatus === 'approved' || nextStatus === 'paid') && !entry.paymentVerified) {
    throw new Error('Cannot approve or pay commission on an unverified transaction.');
  }
  try {
    await updateDoc(doc(db, 'automationCommissions', entry.id), {
      status: nextStatus,
      approvedByUid: actor.uid,
      updatedAt: serverTimestamp(),
    });
    await writeAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email || '',
      actorRole,
      module: 'commissions',
      action: `commission_${nextStatus}`,
      targetId: entry.id,
      summary: `Commission for ${entry.beneficiaryName} (${entry.commissionAmount} ${entry.currency}) marked ${nextStatus}`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `automationCommissions/${entry.id}`);
  }
}

// =============================================================================
// EVENT REGISTRATIONS
// =============================================================================

export async function listEventRegistrations(): Promise<AutomationEventRegistration[]> {
  try {
    const snap = await getDocs(query(collection(db, 'automationEvents'), orderBy('updatedAt', 'desc'), limit(200)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AutomationEventRegistration, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'automationEvents');
  }
}

export async function saveEventRegistration(
  actor: User,
  actorRole: StaffRoleId,
  data: Omit<AutomationEventRegistration, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || safeId('evt');
  try {
    if (existingId) {
      await updateDoc(doc(db, 'automationEvents', id), {
        eventName: data.eventName.trim().slice(0, 140),
        attendeeName: data.attendeeName.trim().slice(0, 120),
        companyName: data.companyName.trim().slice(0, 140),
        email: data.email.trim().slice(0, 140),
        whatsapp: data.whatsapp.trim().slice(0, 40),
        country: data.country.trim().slice(0, 80),
        ticketType: data.ticketType.trim().slice(0, 60),
        paymentRef: data.paymentRef.trim().slice(0, 80),
        paymentVerified: Boolean(data.paymentVerified),
        status: data.status,
        certificateIssued: Boolean(data.certificateIssued),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'automationEvents', id), {
        eventName: data.eventName.trim().slice(0, 140),
        attendeeName: data.attendeeName.trim().slice(0, 120),
        companyName: data.companyName.trim().slice(0, 140),
        email: data.email.trim().slice(0, 140),
        whatsapp: data.whatsapp.trim().slice(0, 40),
        country: data.country.trim().slice(0, 80),
        ticketType: data.ticketType.trim().slice(0, 60),
        paymentRef: data.paymentRef.trim().slice(0, 80),
        paymentVerified: Boolean(data.paymentVerified),
        status: data.status,
        certificateIssued: Boolean(data.certificateIssued),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await writeAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email || '',
      actorRole,
      module: 'events',
      action: existingId ? 'update_registration' : 'create_registration',
      targetId: id,
      summary: `${existingId ? 'Updated' : 'Registered'} ${data.attendeeName} for "${data.eventName}" [${data.status}]`,
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `automationEvents/${id}`);
  }
}

// =============================================================================
// INTEGRATION SETTINGS (NO SECRETS STORED IN FIRESTORE!)
// =============================================================================

export const DEFAULT_INTEGRATION_SETTINGS: Omit<AutomationIntegrationSettings, 'updatedByUid' | 'updatedAt'> = {
  emailMode: 'free_mailto',
  smtpHost: '',
  smtpPort: '587',
  smtpFrom: 'global@wbcintl.com',
  whatsappMode: 'free_wame',
  whatsappBusinessNumber: '+923055544475',
  reminders30Days: true,
  reminders7Days: true,
  remindersOnExpiry: true,
  defaultCurrency: 'USD',
  notes: 'Free-first mode active: mailto: and wa.me require zero paid APIs. Do not store passwords or tokens in Firestore.',
};

export async function getIntegrationSettings(): Promise<AutomationIntegrationSettings | null> {
  try {
    const snap = await getDoc(doc(db, 'automationSettings', 'default'));
    return snap.exists() ? (snap.data() as AutomationIntegrationSettings) : null;
  } catch {
    return null;
  }
}

export async function saveIntegrationSettings(
  actor: User,
  actorRole: StaffRoleId,
  settings: Omit<AutomationIntegrationSettings, 'updatedByUid' | 'updatedAt'>
): Promise<void> {
  try {
    await setDoc(doc(db, 'automationSettings', 'default'), {
      emailMode: settings.emailMode,
      smtpHost: settings.smtpHost.trim().slice(0, 140),
      smtpPort: settings.smtpPort.trim().slice(0, 10),
      smtpFrom: settings.smtpFrom.trim().slice(0, 140),
      whatsappMode: settings.whatsappMode,
      whatsappBusinessNumber: settings.whatsappBusinessNumber.trim().slice(0, 40),
      reminders30Days: Boolean(settings.reminders30Days),
      reminders7Days: Boolean(settings.reminders7Days),
      remindersOnExpiry: Boolean(settings.remindersOnExpiry),
      defaultCurrency: settings.defaultCurrency.trim().slice(0, 8) || 'USD',
      notes: settings.notes.trim().slice(0, 800),
      updatedByUid: actor.uid,
      updatedAt: serverTimestamp(),
    });
    await writeAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email || '',
      actorRole,
      module: 'settings',
      action: 'update_settings',
      targetId: 'default',
      summary: `Updated integration settings (Email: ${settings.emailMode}, WhatsApp: ${settings.whatsappMode})`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'automationSettings/default');
  }
}

// =============================================================================
// REUSE EXISTING VIP MEMBERSHIP & PAYMENTS COLLECTIONS
// =============================================================================

export interface AutomationMembershipRecord {
  uid: string;
  applicationRef: string;
  membershipId: string;
  fullName: string;
  email: string;
  phone: string;
  whatsapp: string;
  country: string;
  city: string;
  companyName: string;
  designation: string;
  status: string;
  paymentVerified: boolean;
  issueDate: string;
  expiryDate: string;
  verificationCode: string;
  adminNote: string;
}

export async function listVipMembershipsForAutomation(): Promise<AutomationMembershipRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'vipMemberships'), orderBy('updatedAt', 'desc'), limit(200)));
    return snap.docs.map((d) => ({ uid: d.id, ...(d.data() as Omit<AutomationMembershipRecord, 'uid'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'vipMemberships');
  }
}

export async function registerMembershipApplication(
  actor: User,
  actorRole: StaffRoleId,
  input: {
    fullName: string;
    email: string;
    phone: string;
    whatsapp: string;
    country: string;
    city: string;
    companyName: string;
    designation: string;
    businessRegNo: string;
    notes: string;
  }
): Promise<{ uid: string; applicationRef: string }> {
  const uid = safeId('app');
  const applicationRef = generateApplicationNumber();
  try {
    await setDoc(doc(db, 'vipMemberships', uid), {
      uid,
      applicationRef,
      membershipId: '',
      fullName: input.fullName.trim().slice(0, 120),
      email: input.email.trim().toLowerCase().slice(0, 140),
      phone: input.phone.trim().slice(0, 40),
      whatsapp: input.whatsapp.trim().slice(0, 40),
      country: input.country.trim().slice(0, 80),
      city: input.city.trim().slice(0, 80),
      companyName: input.companyName.trim().slice(0, 140),
      designation: input.designation.trim().slice(0, 120),
      businessRegNo: input.businessRegNo.trim().slice(0, 80),
      supportingDocUrl: '',
      notes: input.notes.trim().slice(0, 1000),
      status: 'submitted',
      paymentVerified: false,
      issueDate: '',
      expiryDate: '',
      verificationCode: '',
      adminNote: 'Created via WBC Automation Center intake.',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await writeAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email || '',
      actorRole,
      module: 'membership',
      action: 'register_application',
      targetId: uid,
      summary: `Registered application ${applicationRef} for ${input.fullName} (${input.country})`,
    });
    return { uid, applicationRef };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `vipMemberships/${uid}`);
  }
}

export async function approveMembershipWithDigitalId(
  actor: User,
  actorRole: StaffRoleId,
  member: AutomationMembershipRecord,
  options: {
    verifyPayment: boolean;
    nextStatus: 'active' | 'approved' | 'under_verification' | 'submitted' | 'payment_pending' | 'rejected' | 'suspended' | 'renewal_due' | 'expired';
  }
): Promise<{ membershipId: string; verificationCode: string }> {
  const issueDate = member.issueDate || new Date().toISOString().slice(0, 10);
  const exp = new Date();
  exp.setFullYear(exp.getFullYear() + 1);
  const expiryDate = member.expiryDate || exp.toISOString().slice(0, 10);
  const membershipId =
    options.nextStatus === 'active' && options.verifyPayment
      ? member.membershipId || generateDigitalMembershipId()
      : member.membershipId || '';
  const verificationCode =
    options.nextStatus === 'active' && options.verifyPayment
      ? member.verificationCode || generateVerificationCode()
      : member.verificationCode || '';

  try {
    await updateDoc(doc(db, 'vipMemberships', member.uid), {
      status: options.nextStatus,
      paymentVerified: options.verifyPayment,
      membershipId,
      verificationCode,
      issueDate: options.nextStatus === 'active' ? issueDate : member.issueDate || '',
      expiryDate: options.nextStatus === 'active' ? expiryDate : member.expiryDate || '',
      updatedAt: serverTimestamp(),
    });

    if (options.nextStatus === 'active' && options.verifyPayment && verificationCode) {
      await setDoc(doc(db, 'vipVerifications', verificationCode), {
        code: verificationCode,
        kind: 'vip',
        holderName: member.fullName.slice(0, 140),
        companyName: (member.companyName || '').slice(0, 140),
        country: (member.country || '').slice(0, 80),
        status: 'active',
        issueDate,
        expiryDate,
        updatedAt: serverTimestamp(),
      });
    }

    await writeAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email || '',
      actorRole,
      module: 'membership',
      action: `membership_${options.nextStatus}`,
      targetId: member.uid,
      summary: `Updated ${member.fullName} (${member.applicationRef}): status=${options.nextStatus}, paymentVerified=${options.verifyPayment}${membershipId ? `, ID=${membershipId}` : ''}`,
    });
    return { membershipId, verificationCode };
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `vipMemberships/${member.uid}`);
  }
}

export interface AutomationPaymentRecord {
  id: string;
  applicantUid: string;
  applicantName: string;
  purpose: string;
  paymentRef: string;
  method: string;
  transactionId: string;
  paymentDate: string;
  receiptUrl: string;
  amount: number;
  currency: string;
  verificationStatus: 'pending' | 'under_review' | 'verified' | 'rejected';
  adminNote: string;
}

export async function listVipPaymentsForAutomation(): Promise<AutomationPaymentRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'vipPayments'), orderBy('updatedAt', 'desc'), limit(200)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AutomationPaymentRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'vipPayments');
  }
}

export async function verifyPaymentRecord(
  actor: User,
  actorRole: StaffRoleId,
  payment: AutomationPaymentRecord,
  nextStatus: 'verified' | 'rejected' | 'under_review' | 'pending'
): Promise<void> {
  try {
    await updateDoc(doc(db, 'vipPayments', payment.id), {
      verificationStatus: nextStatus,
      adminNote: `${nextStatus.toUpperCase()} by ${actor.email || actor.uid} on ${new Date().toISOString().slice(0, 10)}`.slice(0, 400),
      updatedAt: serverTimestamp(),
    });
    await writeAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email || '',
      actorRole,
      module: 'payments',
      action: `payment_${nextStatus}`,
      targetId: payment.id,
      summary: `Payment ${payment.paymentRef} (${payment.amount} ${payment.currency} — ${payment.applicantName}) marked ${nextStatus}`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `vipPayments/${payment.id}`);
  }
}
