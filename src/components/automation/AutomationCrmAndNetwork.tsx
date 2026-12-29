import { useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Download,
  Globe2,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  WBC_COMMISSION_POLICY,
  type AutomationCommissionEntry,
  type AutomationEventRegistration,
  type AutomationLead,
  type AutomationNetworkMember,
  type AutomationTask,
  type CommissionBeneficiaryRole,
  type LeadStage,
  type NetworkMemberType,
  type StaffRoleId,
  type TaskPriority,
  type TaskStatus,
} from '../../data/automationTypes';
import {
  createCommissionEntry,
  deleteLead,
  exportRowsToCsv,
  saveEventRegistration,
  saveLead,
  saveNetworkMember,
  saveTask,
  updateCommissionStatus,
  updateTaskStatus,
  type AutomationMembershipRecord,
  type AutomationPaymentRecord,
} from '../../data/automationStore';

interface CrmAndNetworkProps {
  mode:
    | 'crm'
    | 'referrals'
    | 'commissions'
    | 'coordinators'
    | 'ambassadors'
    | 'jv'
    | 'events'
    | 'tasks'
    | 'reports';
  user: User;
  role: StaffRoleId;
  leads: AutomationLead[];
  tasks: AutomationTask[];
  network: AutomationNetworkMember[];
  commissions: AutomationCommissionEntry[];
  events: AutomationEventRegistration[];
  memberships: AutomationMembershipRecord[];
  payments: AutomationPaymentRecord[];
  onRefresh: () => Promise<void>;
  onStatus: (msg: string, isError?: boolean) => void;
}

const LEAD_STAGES: LeadStage[] = ['new', 'contacted', 'qualified', 'proposal', 'won', 'lost'];

export function CrmAndNetworkPanels({
  mode,
  user,
  role,
  leads,
  tasks,
  network,
  commissions,
  events,
  memberships,
  payments,
  onRefresh,
  onStatus,
}: CrmAndNetworkProps) {
  const [busy, setBusy] = useState(false);

  // CRM State
  const [countryFilter, setCountryFilter] = useState('All');
  const [leadName, setLeadName] = useState('');
  const [leadCompany, setLeadCompany] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadCountry, setLeadCountry] = useState('');
  const [leadCity, setLeadCity] = useState('');
  const [leadAssigned, setLeadAssigned] = useState('');
  const [leadFollowUp, setLeadFollowUp] = useState('');
  const [leadValue, setLeadValue] = useState('0');
  const [leadStage, setLeadStage] = useState<LeadStage>('new');
  const [leadNotes, setLeadNotes] = useState('');

  // Commission State
  const [comBeneficiary, setComBeneficiary] = useState('');
  const [comRole, setComRole] = useState<CommissionBeneficiaryRole>('country_jv');
  const [comCode, setComCode] = useState('');
  const [comTxRef, setComTxRef] = useState('');
  const [comGross, setComGross] = useState('');
  const [comCurrency, setComCurrency] = useState('USD');
  const [comPct, setComPct] = useState('10');
  const [comVerified, setComVerified] = useState(false);
  const [comNotes, setComNotes] = useState('');

  // Network State (Coordinators / Ambassadors / JV)
  const [netType, setNetType] = useState<NetworkMemberType>('country_jv');
  const [netName, setNetName] = useState('');
  const [netEmail, setNetEmail] = useState('');
  const [netWhatsapp, setNetWhatsapp] = useState('');
  const [netCountry, setNetCountry] = useState('');
  const [netCity, setNetCity] = useState('');
  const [netTier, setNetTier] = useState('Standard');
  const [netCode, setNetCode] = useState('');
  const [netPct, setNetPct] = useState('10');
  const [netNotes, setNetNotes] = useState('');

  // Events State
  const [evtName, setEvtName] = useState('WBC Global Business Summit');
  const [evtAttendee, setEvtAttendee] = useState('');
  const [evtCompany, setEvtCompany] = useState('');
  const [evtEmail, setEvtEmail] = useState('');
  const [evtWhatsapp, setEvtWhatsapp] = useState('');
  const [evtCountry, setEvtCountry] = useState('');
  const [evtTicket, setEvtTicket] = useState('Delegate');
  const [evtPayRef, setEvtPayRef] = useState('');

  // Task State
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskAssignee, setTaskAssignee] = useState('');
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('medium');
  const [taskDue, setTaskDue] = useState('');

  // --- CRM ---
  if (mode === 'crm') {
    const countries = ['All', ...Array.from(new Set(leads.map((l) => l.country).filter(Boolean)))];
    const filteredLeads =
      countryFilter === 'All' ? leads : leads.filter((l) => l.country === countryFilter);

    const handleAddLead = async (e: FormEvent) => {
      e.preventDefault();
      setBusy(true);
      try {
        await saveLead(user, role, {
          fullName: leadName,
          companyName: leadCompany,
          email: leadEmail,
          phone: leadPhone,
          whatsapp: leadPhone,
          country: leadCountry,
          city: leadCity,
          source: 'Automation Center',
          pipelineStage: leadStage,
          assignedUid: '',
          assignedName: leadAssigned,
          assignedRole: 'city_coordinator',
          followUpDate: leadFollowUp,
          estimatedValue: Number(leadValue) || 0,
          currency: 'USD',
          notes: leadNotes,
        });
        onStatus('CRM lead captured.');
        setLeadName('');
        setLeadCompany('');
        setLeadEmail('');
        setLeadPhone('');
        setLeadCountry('');
        setLeadCity('');
        setLeadAssigned('');
        setLeadFollowUp('');
        setLeadValue('0');
        setLeadNotes('');
        await onRefresh();
      } catch (err) {
        onStatus(err instanceof Error ? err.message : 'Unable to save lead.', true);
      } finally {
        setBusy(false);
      }
    };

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={handleAddLead} className="lg:col-span-4 bg-white border border-slate-200 rounded-lg p-5 space-y-3 text-xs">
          <h3 className="text-base font-bold text-[#0a1b34] pb-2 border-b border-slate-200">Add CRM Lead</h3>
          <input required value={leadName} onChange={(e) => setLeadName(e.target.value)} placeholder="Contact Full Name *" className="w-full px-3 py-2 border border-slate-300 rounded" />
          <input value={leadCompany} onChange={(e) => setLeadCompany(e.target.value)} placeholder="Company" className="w-full px-3 py-2 border border-slate-300 rounded" />
          <input value={leadEmail} onChange={(e) => setLeadEmail(e.target.value)} placeholder="Email" className="w-full px-3 py-2 border border-slate-300 rounded" />
          <input value={leadPhone} onChange={(e) => setLeadPhone(e.target.value)} placeholder="Phone / WhatsApp" className="w-full px-3 py-2 border border-slate-300 rounded" />
          <div className="grid grid-cols-2 gap-2">
            <input required value={leadCountry} onChange={(e) => setLeadCountry(e.target.value)} placeholder="Country *" className="px-3 py-2 border border-slate-300 rounded" />
            <input value={leadCity} onChange={(e) => setLeadCity(e.target.value)} placeholder="City" className="px-3 py-2 border border-slate-300 rounded" />
          </div>
          <input value={leadAssigned} onChange={(e) => setLeadAssigned(e.target.value)} placeholder="Assigned Coordinator / Owner" className="w-full px-3 py-2 border border-slate-300 rounded" />
          <div className="grid grid-cols-2 gap-2">
            <input type="date" value={leadFollowUp} onChange={(e) => setLeadFollowUp(e.target.value)} className="px-3 py-2 border border-slate-300 rounded" />
            <input type="number" min="0" value={leadValue} onChange={(e) => setLeadValue(e.target.value)} placeholder="Est. Value USD" className="px-3 py-2 border border-slate-300 rounded" />
          </div>
          <select value={leadStage} onChange={(e) => setLeadStage(e.target.value as LeadStage)} className="w-full px-3 py-2 border border-slate-300 rounded bg-white">
            {LEAD_STAGES.map((s) => (
              <option key={s} value={s}>{s.toUpperCase()}</option>
            ))}
          </select>
          <textarea rows={2} value={leadNotes} onChange={(e) => setLeadNotes(e.target.value)} placeholder="Notes" className="w-full px-3 py-2 border border-slate-300 rounded" />
          <button type="submit" disabled={busy} className="w-full py-2.5 bg-[#0a1b34] text-[#ebd189] font-semibold rounded cursor-pointer">
            Save Lead
          </button>
        </form>

        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-lg p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
            <h3 className="text-base font-bold text-[#0a1b34]">Sales Pipeline ({filteredLeads.length})</h3>
            <select
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
            >
              {countries.map((c) => (
                <option key={c} value={c}>{c === 'All' ? 'All Countries' : c}</option>
              ))}
            </select>
          </div>
          {filteredLeads.length === 0 ? (
            <p className="text-xs text-slate-500 py-8 text-center">No leads in this filter yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-2 pr-3 font-semibold">Contact</th>
                    <th className="py-2 pr-3 font-semibold">Country</th>
                    <th className="py-2 pr-3 font-semibold">Stage</th>
                    <th className="py-2 pr-3 font-semibold">Follow-Up</th>
                    <th className="py-2 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLeads.map((l) => (
                    <tr key={l.id}>
                      <td className="py-2.5 pr-3">
                        <div className="font-bold text-[#0a1b34]">{l.fullName}</div>
                        <div className="text-[11px] text-slate-500">{l.companyName || l.email}</div>
                      </td>
                      <td className="py-2.5 pr-3">{l.country}</td>
                      <td className="py-2.5 pr-3">
                        <select
                          value={l.pipelineStage}
                          onChange={async (e) => {
                            await saveLead(user, role, { ...l, pipelineStage: e.target.value as LeadStage }, l.id);
                            onStatus(`Lead "${l.fullName}" moved to ${e.target.value}.`);
                            await onRefresh();
                          }}
                          className="px-2 py-1 border border-slate-300 rounded text-[11px] bg-white"
                        >
                          {LEAD_STAGES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2.5 pr-3 font-mono text-[11px]">{l.followUpDate || '—'}</td>
                      <td className="py-2.5">
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteLead(user, role, l.id, l.fullName);
                            onStatus(`Deleted lead "${l.fullName}".`);
                            await onRefresh();
                          }}
                          className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  // --- REFERRAL TRACKING ---
  if (mode === 'referrals') {
    const byCode = new Map<string, { code: string; name: string; type: string; verifiedCount: number; blockedCount: number; payable: number }>();
    for (const m of network) {
      byCode.set(m.referralCode, {
        code: m.referralCode,
        name: m.fullName,
        type: m.networkType,
        verifiedCount: 0,
        blockedCount: 0,
        payable: 0,
      });
    }
    for (const c of commissions) {
      const existing = byCode.get(c.referralCode) || {
        code: c.referralCode,
        name: c.beneficiaryName,
        type: c.beneficiaryRole,
        verifiedCount: 0,
        blockedCount: 0,
        payable: 0,
      };
      if (c.paymentVerified) {
        existing.verifiedCount += 1;
        existing.payable += Number(c.commissionAmount) || 0;
      } else {
        existing.blockedCount += 1;
      }
      byCode.set(c.referralCode, existing);
    }
    const rows = Array.from(byCode.values());
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="pb-3 border-b border-slate-200">
          <h3 className="text-base font-bold text-[#0a1b34]">Referral Tracking Registry ({rows.length})</h3>
          <p className="text-xs text-slate-500">
            Tracks unique referral codes across Business Coordinators, Ambassadors, Country/City JVs, and Service Providers. Unverified referrals never add to payable totals.
          </p>
        </div>
        {rows.length === 0 ? (
          <p className="text-xs text-slate-500 py-8 text-center">No referral codes active yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2 pr-3 font-semibold">Referral Code</th>
                  <th className="py-2 pr-3 font-semibold">Partner</th>
                  <th className="py-2 pr-3 font-semibold">Role</th>
                  <th className="py-2 pr-3 font-semibold">Verified Refs</th>
                  <th className="py-2 pr-3 font-semibold">Blocked (Unverified)</th>
                  <th className="py-2 font-semibold">Verified Payable</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((r) => (
                  <tr key={r.code}>
                    <td className="py-2.5 pr-3 font-mono font-bold text-[#0a1b34]">{r.code}</td>
                    <td className="py-2.5 pr-3">{r.name}</td>
                    <td className="py-2.5 pr-3 capitalize">{r.type.replace('_', ' ')}</td>
                    <td className="py-2.5 pr-3 text-emerald-700 font-bold">{r.verifiedCount}</td>
                    <td className="py-2.5 pr-3 text-red-600 font-bold">{r.blockedCount}</td>
                    <td className="py-2.5 font-mono font-bold text-[#9f791e]">{r.payable.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  // --- COMMISSION CALCULATION (STRICTLY VERIFIED ONLY) ---
  if (mode === 'commissions') {
    const handleAddCommission = async (e: FormEvent) => {
      e.preventDefault();
      setBusy(true);
      try {
        await createCommissionEntry(user, role, {
          beneficiaryName: comBeneficiary,
          beneficiaryRole: comRole,
          referralCode: comCode,
          transactionRef: comTxRef,
          grossAmount: Number(comGross) || 0,
          currency: comCurrency,
          commissionPct: Number(comPct) || 0,
          paymentVerified: comVerified,
          notes: comNotes,
        });
        onStatus(
          comVerified
            ? 'Verified commission calculated and queued for authorized approval.'
            : 'Unverified transaction logged as BLOCKED (payable commission = 0).'
        );
        setComBeneficiary('');
        setComCode('');
        setComTxRef('');
        setComGross('');
        setComNotes('');
        setComVerified(false);
        await onRefresh();
      } catch (err) {
        onStatus(err instanceof Error ? err.message : 'Unable to log commission.', true);
      } finally {
        setBusy(false);
      }
    };

    const canApprove = role === 'super_admin' || role === 'finance_manager';

    return (
      <div className="space-y-4">
        <div className="p-4 bg-amber-50 border border-[#c59b38]/40 rounded-lg flex items-start gap-2.5 text-xs text-[#0a1b34]">
          <AlertCircle className="w-4 h-4 text-[#9f791e] shrink-0 mt-0.5" />
          <span>
            <strong>Strict WBC Policy:</strong> Payable commission is <strong>NEVER</strong> calculated from unverified transactions.
            Unverified entries are forced to <code>blocked_unverified</code> with amount <strong>0</strong>. Authorized approval is required before payout.
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleAddCommission} className="lg:col-span-4 bg-white border border-slate-200 rounded-lg p-5 space-y-3 text-xs">
            <h3 className="text-base font-bold text-[#0a1b34] pb-2 border-b border-slate-200">Log Commission Entry</h3>
            <input required value={comBeneficiary} onChange={(e) => setComBeneficiary(e.target.value)} placeholder="Partner Name *" className="w-full px-3 py-2 border border-slate-300 rounded" />
            <select
              value={comRole}
              onChange={(e) => {
                const next = e.target.value as CommissionBeneficiaryRole;
                setComRole(next);
                setComPct(String(WBC_COMMISSION_POLICY[next].defaultPct));
              }}
              className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
            >
              {Object.entries(WBC_COMMISSION_POLICY).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label} ({v.defaultPct}%)
                </option>
              ))}
            </select>
            <input required value={comCode} onChange={(e) => setComCode(e.target.value)} placeholder="Referral Code *" className="w-full px-3 py-2 border border-slate-300 rounded font-mono uppercase" />
            <input required value={comTxRef} onChange={(e) => setComTxRef(e.target.value)} placeholder="Payment Transaction Ref *" className="w-full px-3 py-2 border border-slate-300 rounded font-mono" />
            <div className="grid grid-cols-3 gap-2">
              <input required type="number" min="0" value={comGross} onChange={(e) => setComGross(e.target.value)} placeholder="Gross" className="px-2.5 py-2 border border-slate-300 rounded" />
              <input value={comCurrency} onChange={(e) => setComCurrency(e.target.value)} placeholder="USD" className="px-2.5 py-2 border border-slate-300 rounded" />
              <input type="number" min="0" max="50" value={comPct} onChange={(e) => setComPct(e.target.value)} placeholder="%" className="px-2.5 py-2 border border-slate-300 rounded" />
            </div>
            <label className="flex items-center gap-2 font-semibold text-slate-800 cursor-pointer pt-1">
              <input type="checkbox" checked={comVerified} onChange={(e) => setComVerified(e.target.checked)} className="accent-emerald-700" />
              <span>Transaction payment is verified by Finance</span>
            </label>
            <textarea rows={2} value={comNotes} onChange={(e) => setComNotes(e.target.value)} placeholder="Policy / approval note" className="w-full px-3 py-2 border border-slate-300 rounded" />
            <button type="submit" disabled={busy} className="w-full py-2.5 bg-[#0a1b34] text-[#ebd189] font-semibold rounded cursor-pointer">
              {comVerified ? 'Calculate & Queue Commission' : 'Log as Blocked (Unverified)'}
            </button>
          </form>

          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-lg p-5 space-y-3">
            <h3 className="text-base font-bold text-[#0a1b34] pb-2 border-b border-slate-200">
              Commission Ledger ({commissions.length})
            </h3>
            {commissions.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">No commission entries yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 text-slate-500">
                    <tr>
                      <th className="py-2 pr-3 font-semibold">Beneficiary</th>
                      <th className="py-2 pr-3 font-semibold">TXN / Verified</th>
                      <th className="py-2 pr-3 font-semibold">Payable</th>
                      <th className="py-2 pr-3 font-semibold">Status</th>
                      <th className="py-2 font-semibold">Approval</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {commissions.map((c) => (
                      <tr key={c.id}>
                        <td className="py-2.5 pr-3">
                          <div className="font-bold text-[#0a1b34]">{c.beneficiaryName}</div>
                          <div className="text-[11px] text-slate-500">{WBC_COMMISSION_POLICY[c.beneficiaryRole].label} · {c.referralCode}</div>
                        </td>
                        <td className="py-2.5 pr-3">
                          <div className="font-mono text-[11px]">{c.transactionRef}</div>
                          <span className={`text-[10px] font-bold ${c.paymentVerified ? 'text-emerald-700' : 'text-red-600'}`}>
                            {c.paymentVerified ? 'Verified' : 'Unverified'}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3 font-mono font-bold">
                          {c.currency} {Number(c.commissionAmount).toLocaleString()} ({c.commissionPct}%)
                        </td>
                        <td className="py-2.5 pr-3 capitalize text-[11px] font-semibold">
                          {c.status.replace('_', ' ')}
                        </td>
                        <td className="py-2.5">
                          {canApprove && c.paymentVerified ? (
                            <div className="flex flex-wrap gap-1">
                              <button
                                type="button"
                                onClick={async () => {
                                  await updateCommissionStatus(user, role, c, 'approved');
                                  onStatus('Commission approved.');
                                  await onRefresh();
                                }}
                                className="px-2 py-1 bg-[#0a1b34] text-[#ebd189] text-[10px] font-semibold rounded cursor-pointer"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await updateCommissionStatus(user, role, c, 'paid');
                                  onStatus('Commission marked paid.');
                                  await onRefresh();
                                }}
                                className="px-2 py-1 bg-emerald-700 text-white text-[10px] font-semibold rounded cursor-pointer"
                              >
                                Mark Paid
                              </button>
                            </div>
                          ) : (
                            <span className="text-[10px] text-slate-400">
                              {c.paymentVerified ? 'Finance role required' : 'Blocked'}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // --- COORDINATORS / AMBASSADORS / COUNTRY & CITY JV ---
  if (mode === 'coordinators' || mode === 'ambassadors' || mode === 'jv') {
    const allowedTypes: NetworkMemberType[] =
      mode === 'coordinators'
        ? ['coordinator']
        : mode === 'ambassadors'
          ? ['ambassador']
          : ['country_jv', 'city_jv'];
    const filteredNet = network.filter((n) => allowedTypes.includes(n.networkType));
    const activeType: NetworkMemberType =
      mode === 'coordinators' ? 'coordinator' : mode === 'ambassadors' ? 'ambassador' : netType;

    const handleAddNetwork = async (e: FormEvent) => {
      e.preventDefault();
      setBusy(true);
      try {
        await saveNetworkMember(user, role, {
          networkType: activeType,
          fullName: netName,
          email: netEmail,
          phone: netWhatsapp,
          whatsapp: netWhatsapp,
          country: netCountry,
          city: netCity,
          tier: netTier,
          referralCode: netCode,
          commissionPct: Number(netPct) || 10,
          status: 'active',
          paymentVerified: false,
          notes: netNotes,
        });
        onStatus('Partner record saved.');
        setNetName('');
        setNetEmail('');
        setNetWhatsapp('');
        setNetCountry('');
        setNetCity('');
        setNetCode('');
        setNetNotes('');
        await onRefresh();
      } catch (err) {
        onStatus(err instanceof Error ? err.message : 'Unable to save partner.', true);
      } finally {
        setBusy(false);
      }
    };

    const heading =
      mode === 'coordinators'
        ? 'Business Coordinators'
        : mode === 'ambassadors'
          ? 'Global Ambassadors'
          : 'Country & City JV Partners';

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={handleAddNetwork} className="lg:col-span-4 bg-white border border-slate-200 rounded-lg p-5 space-y-3 text-xs">
          <h3 className="text-base font-bold text-[#0a1b34] pb-2 border-b border-slate-200">Add {heading}</h3>
          {mode === 'jv' && (
            <select
              value={netType}
              onChange={(e) => {
                const next = e.target.value as NetworkMemberType;
                setNetType(next);
                setNetPct(next === 'city_jv' ? '15' : '10');
              }}
              className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
            >
              <option value="country_jv">Country JV Partner (10% Policy)</option>
              <option value="city_jv">City JV Partner (15% Policy)</option>
            </select>
          )}
          <input required value={netName} onChange={(e) => setNetName(e.target.value)} placeholder="Full Name *" className="w-full px-3 py-2 border border-slate-300 rounded" />
          <input value={netEmail} onChange={(e) => setNetEmail(e.target.value)} placeholder="Email" className="w-full px-3 py-2 border border-slate-300 rounded" />
          <input value={netWhatsapp} onChange={(e) => setNetWhatsapp(e.target.value)} placeholder="WhatsApp" className="w-full px-3 py-2 border border-slate-300 rounded" />
          <div className="grid grid-cols-2 gap-2">
            <input required value={netCountry} onChange={(e) => setNetCountry(e.target.value)} placeholder="Country *" className="px-3 py-2 border border-slate-300 rounded" />
            <input value={netCity} onChange={(e) => setNetCity(e.target.value)} placeholder="City" className="px-3 py-2 border border-slate-300 rounded" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input value={netCode} onChange={(e) => setNetCode(e.target.value)} placeholder="Referral Code (auto)" className="px-3 py-2 border border-slate-300 rounded font-mono uppercase" />
            <input type="number" min="0" max="50" value={netPct} onChange={(e) => setNetPct(e.target.value)} placeholder="Comm %" className="px-3 py-2 border border-slate-300 rounded" />
          </div>
          <input value={netTier} onChange={(e) => setNetTier(e.target.value)} placeholder="Tier / Territory" className="w-full px-3 py-2 border border-slate-300 rounded" />
          <textarea rows={2} value={netNotes} onChange={(e) => setNetNotes(e.target.value)} placeholder="Notes / Agreement ref" className="w-full px-3 py-2 border border-slate-300 rounded" />
          <button type="submit" disabled={busy} className="w-full py-2.5 bg-[#0a1b34] text-[#ebd189] font-semibold rounded cursor-pointer">
            Save Partner
          </button>
        </form>

        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-lg p-5 space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
            <Globe2 className="w-4 h-4 text-[#9f791e]" />
            <h3 className="text-base font-bold text-[#0a1b34]">{heading} ({filteredNet.length})</h3>
          </div>
          {filteredNet.length === 0 ? (
            <p className="text-xs text-slate-500 py-8 text-center">No records yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredNet.map((n) => (
                <div key={n.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="font-bold text-[#0a1b34]">{n.fullName}</div>
                    <div className="text-slate-500">
                      {n.networkType.replace('_', ' ').toUpperCase()} · {n.city ? `${n.city}, ` : ''}{n.country} · Code: <strong className="font-mono text-[#0a1b34]">{n.referralCode}</strong> · {n.commissionPct}%
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 capitalize self-start sm:self-center">
                    {n.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // --- EVENT REGISTRATION AUTOMATION ---
  if (mode === 'events') {
    const handleAddEvent = async (e: FormEvent) => {
      e.preventDefault();
      setBusy(true);
      try {
        await saveEventRegistration(user, role, {
          eventName: evtName,
          attendeeName: evtAttendee,
          companyName: evtCompany,
          email: evtEmail,
          whatsapp: evtWhatsapp,
          country: evtCountry,
          ticketType: evtTicket,
          paymentRef: evtPayRef,
          paymentVerified: false,
          status: 'confirmed',
          certificateIssued: false,
        });
        onStatus(`Registered ${evtAttendee} for ${evtName}.`);
        setEvtAttendee('');
        setEvtCompany('');
        setEvtEmail('');
        setEvtWhatsapp('');
        setEvtCountry('');
        setEvtPayRef('');
        await onRefresh();
      } catch (err) {
        onStatus(err instanceof Error ? err.message : 'Unable to save registration.', true);
      } finally {
        setBusy(false);
      }
    };

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={handleAddEvent} className="lg:col-span-4 bg-white border border-slate-200 rounded-lg p-5 space-y-3 text-xs">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
            <CalendarDays className="w-4 h-4 text-[#9f791e]" />
            <h3 className="text-base font-bold text-[#0a1b34]">Event Registration</h3>
          </div>
          <input required value={evtName} onChange={(e) => setEvtName(e.target.value)} placeholder="Event Name *" className="w-full px-3 py-2 border border-slate-300 rounded" />
          <input required value={evtAttendee} onChange={(e) => setEvtAttendee(e.target.value)} placeholder="Attendee Name *" className="w-full px-3 py-2 border border-slate-300 rounded" />
          <input value={evtCompany} onChange={(e) => setEvtCompany(e.target.value)} placeholder="Company" className="w-full px-3 py-2 border border-slate-300 rounded" />
          <input value={evtEmail} onChange={(e) => setEvtEmail(e.target.value)} placeholder="Email" className="w-full px-3 py-2 border border-slate-300 rounded" />
          <input value={evtWhatsapp} onChange={(e) => setEvtWhatsapp(e.target.value)} placeholder="WhatsApp" className="w-full px-3 py-2 border border-slate-300 rounded" />
          <div className="grid grid-cols-2 gap-2">
            <input required value={evtCountry} onChange={(e) => setEvtCountry(e.target.value)} placeholder="Country *" className="px-3 py-2 border border-slate-300 rounded" />
            <input value={evtTicket} onChange={(e) => setEvtTicket(e.target.value)} placeholder="Ticket Type" className="px-3 py-2 border border-slate-300 rounded" />
          </div>
          <input value={evtPayRef} onChange={(e) => setEvtPayRef(e.target.value)} placeholder="Payment Ref (optional)" className="w-full px-3 py-2 border border-slate-300 rounded font-mono" />
          <button type="submit" disabled={busy} className="w-full py-2.5 bg-[#0a1b34] text-[#ebd189] font-semibold rounded cursor-pointer">
            Confirm Event Seat
          </button>
        </form>

        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-lg p-5 space-y-3">
          <h3 className="text-base font-bold text-[#0a1b34] pb-2 border-b border-slate-200">
            Registrations ({events.length})
          </h3>
          {events.length === 0 ? (
            <p className="text-xs text-slate-500 py-8 text-center">No event registrations yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {events.map((ev) => (
                <div key={ev.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="font-bold text-[#0a1b34]">{ev.attendeeName} — {ev.ticketType}</div>
                    <div className="text-slate-500">{ev.eventName} · {ev.country} · {ev.companyName}</div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await saveEventRegistration(
                        user,
                        role,
                        { ...ev, status: ev.status === 'checked_in' ? 'confirmed' : 'checked_in' },
                        ev.id
                      );
                      onStatus(`Updated check-in status for ${ev.attendeeName}.`);
                      await onRefresh();
                    }}
                    className={`px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                      ev.status === 'checked_in' ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-[#0a1b34]'
                    }`}
                  >
                    {ev.status === 'checked_in' ? 'Checked In' : 'Check In'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // --- TASK ASSIGNMENT ---
  if (mode === 'tasks') {
    const handleAddTask = async (e: FormEvent) => {
      e.preventDefault();
      setBusy(true);
      try {
        await saveTask(user, role, {
          title: taskTitle,
          description: taskDesc,
          assignedToUid: '',
          assignedToName: taskAssignee,
          assignedRole: 'city_coordinator',
          relatedType: 'general',
          relatedId: '',
          priority: taskPriority,
          dueDate: taskDue,
          status: 'todo',
        });
        onStatus('Task assigned.');
        setTaskTitle('');
        setTaskDesc('');
        setTaskAssignee('');
        setTaskDue('');
        await onRefresh();
      } catch (err) {
        onStatus(err instanceof Error ? err.message : 'Unable to save task.', true);
      } finally {
        setBusy(false);
      }
    };

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={handleAddTask} className="lg:col-span-4 bg-white border border-slate-200 rounded-lg p-5 space-y-3 text-xs">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
            <ClipboardList className="w-4 h-4 text-[#9f791e]" />
            <h3 className="text-base font-bold text-[#0a1b34]">Assign Task</h3>
          </div>
          <input required value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} placeholder="Task Title *" className="w-full px-3 py-2 border border-slate-300 rounded" />
          <textarea rows={2} value={taskDesc} onChange={(e) => setTaskDesc(e.target.value)} placeholder="Instructions" className="w-full px-3 py-2 border border-slate-300 rounded" />
          <input value={taskAssignee} onChange={(e) => setTaskAssignee(e.target.value)} placeholder="Assignee Name" className="w-full px-3 py-2 border border-slate-300 rounded" />
          <div className="grid grid-cols-2 gap-2">
            <select value={taskPriority} onChange={(e) => setTaskPriority(e.target.value as TaskPriority)} className="px-3 py-2 border border-slate-300 rounded bg-white">
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
            <input type="date" value={taskDue} onChange={(e) => setTaskDue(e.target.value)} className="px-3 py-2 border border-slate-300 rounded" />
          </div>
          <button type="submit" disabled={busy} className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 bg-[#0a1b34] text-[#ebd189] font-semibold rounded cursor-pointer">
            <Plus className="w-3.5 h-3.5" />
            <span>Create Task</span>
          </button>
        </form>

        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-lg p-5 space-y-3">
          <h3 className="text-base font-bold text-[#0a1b34] pb-2 border-b border-slate-200">
            Team Tasks ({tasks.length})
          </h3>
          {tasks.length === 0 ? (
            <p className="text-xs text-slate-500 py-8 text-center">No tasks assigned yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {tasks.map((t) => (
                <div key={t.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="font-bold text-[#0a1b34] flex items-center gap-2">
                      {t.status === 'done' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                      <span>{t.title}</span>
                    </div>
                    <div className="text-slate-500">
                      Assignee: {t.assignedToName || 'Unassigned'} · Priority: <strong className="capitalize">{t.priority}</strong> · Due: {t.dueDate || '—'}
                    </div>
                  </div>
                  <select
                    value={t.status}
                    onChange={async (e) => {
                      await updateTaskStatus(user, role, t.id, t.title, e.target.value as TaskStatus);
                      onStatus(`Task "${t.title}" moved to ${e.target.value}.`);
                      await onRefresh();
                    }}
                    className="px-2.5 py-1.5 border border-slate-300 rounded text-[11px] bg-white"
                  >
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="review">Review</option>
                    <option value="done">Done</option>
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // --- REPORTS & ANALYTICS (WITH SAFE CSV EXPORT) ---
  const countryStats = new Map<string, number>();
  for (const m of memberships) {
    if (m.country) countryStats.set(m.country, (countryStats.get(m.country) || 0) + 1);
  }
  const verifiedRevenue = payments
    .filter((p) => p.verificationStatus === 'verified')
    .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const payableCommissions = commissions
    .filter((c) => c.paymentVerified && (c.status === 'approved' || c.status === 'paid'))
    .reduce((sum, c) => sum + (Number(c.commissionAmount) || 0), 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs text-slate-500">Total Memberships</div>
          <div className="text-2xl font-bold font-mono text-[#0a1b34] mt-1">{memberships.length}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs text-slate-500">Verified Revenue</div>
          <div className="text-2xl font-bold font-mono text-emerald-700 mt-1">{verifiedRevenue.toLocaleString()}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs text-slate-500">Approved/Paid Commissions</div>
          <div className="text-2xl font-bold font-mono text-[#9f791e] mt-1">{payableCommissions.toLocaleString()}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs text-slate-500">CRM Pipeline Leads</div>
          <div className="text-2xl font-bold font-mono text-[#0a1b34] mt-1">{leads.length}</div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
          <h3 className="text-base font-bold text-[#0a1b34]">Export Safe CSV Reports</h3>
          <span className="text-[11px] text-slate-500">Formula-injection neutralized</span>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() =>
              exportRowsToCsv(
                'wbc-memberships-report.csv',
                ['Application Ref', 'Membership ID', 'Full Name', 'Company', 'Country', 'City', 'Status', 'Payment Verified', 'Expiry Date'],
                memberships.map((m) => [m.applicationRef, m.membershipId, m.fullName, m.companyName, m.country, m.city, m.status, m.paymentVerified, m.expiryDate])
              )
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0a1b34] text-[#ebd189] text-xs font-semibold rounded cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Memberships CSV</span>
          </button>
          <button
            type="button"
            onClick={() =>
              exportRowsToCsv(
                'wbc-crm-leads-report.csv',
                ['Full Name', 'Company', 'Email', 'Country', 'City', 'Stage', 'Est Value', 'Follow Up'],
                leads.map((l) => [l.fullName, l.companyName, l.email, l.country, l.city, l.pipelineStage, l.estimatedValue, l.followUpDate])
              )
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-300 text-[#0a1b34] text-xs font-semibold rounded cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CRM Leads CSV</span>
          </button>
          <button
            type="button"
            onClick={() =>
              exportRowsToCsv(
                'wbc-commissions-report.csv',
                ['Beneficiary', 'Role', 'Referral Code', 'Transaction Ref', 'Verified', 'Gross', 'Pct', 'Commission', 'Status'],
                commissions.map((c) => [c.beneficiaryName, c.beneficiaryRole, c.referralCode, c.transactionRef, c.paymentVerified, c.grossAmount, c.commissionPct, c.commissionAmount, c.status])
              )
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-300 text-[#0a1b34] text-xs font-semibold rounded cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Commissions CSV</span>
          </button>
        </div>

        {countryStats.size > 0 && (
          <div className="pt-4 border-t border-slate-200 space-y-2">
            <h4 className="text-xs font-bold text-[#0a1b34]">Memberships by Country</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              {Array.from(countryStats.entries()).map(([country, count]) => (
                <div key={country} className="bg-slate-50 border border-slate-200 rounded px-3 py-2 flex items-center justify-between">
                  <span className="truncate pr-2">{country}</span>
                  <strong className="font-mono text-[#0a1b34]">{count}</strong>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
