import { useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { QRCodeSVG } from 'qrcode.react';
import {
  Award,
  CheckCircle2,
  CreditCard,
  IdCard,
  Mail,
  MessageCircle,
  Printer,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  XCircle,
} from 'lucide-react';
import type { StaffRoleId } from '../../data/automationTypes';
import {
  approveMembershipWithDigitalId,
  buildFreeMailtoUrl,
  buildFreeWhatsAppUrl,
  recordWorkflowRun,
  registerMembershipApplication,
  verifyPaymentRecord,
  type AutomationMembershipRecord,
  type AutomationPaymentRecord,
} from '../../data/automationStore';

interface MembershipPanelsProps {
  mode: 'membership' | 'registration' | 'payments' | 'certificates' | 'digital-id' | 'renewals';
  user: User;
  role: StaffRoleId;
  memberships: AutomationMembershipRecord[];
  payments: AutomationPaymentRecord[];
  onRefresh: () => Promise<void>;
  onStatus: (msg: string, isError?: boolean) => void;
}

export function MembershipAndCertsPanels({
  mode,
  user,
  role,
  memberships,
  payments,
  onRefresh,
  onStatus,
}: MembershipPanelsProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [selectedUid, setSelectedUid] = useState<string>('');
  const [certTitle, setCertTitle] = useState('Official Presidential VIP Membership Certificate');

  // Registration Intake Form
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [designation, setDesignation] = useState('');
  const [businessRegNo, setBusinessRegNo] = useState('');
  const [notes, setNotes] = useState('');
  const [lastCreatedRef, setLastCreatedRef] = useState('');

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setBusyId('register');
    try {
      const res = await registerMembershipApplication(user, role, {
        fullName,
        email,
        phone,
        whatsapp,
        country,
        city,
        companyName,
        designation,
        businessRegNo,
        notes,
      });
      setLastCreatedRef(res.applicationRef);
      onStatus(`Application created with unique reference ${res.applicationRef}.`);
      setFullName('');
      setEmail('');
      setPhone('');
      setWhatsapp('');
      setCountry('');
      setCity('');
      setCompanyName('');
      setDesignation('');
      setBusinessRegNo('');
      setNotes('');
      await onRefresh();
    } catch (err) {
      onStatus(err instanceof Error ? err.message : 'Unable to register application.', true);
    } finally {
      setBusyId(null);
    }
  };

  const handleMemberAction = async (
    m: AutomationMembershipRecord,
    nextStatus: 'active' | 'approved' | 'under_verification' | 'rejected' | 'suspended',
    verifyPayment: boolean
  ) => {
    setBusyId(m.uid);
    try {
      const res = await approveMembershipWithDigitalId(user, role, m, {
        verifyPayment,
        nextStatus,
      });
      onStatus(
        res.membershipId
          ? `Approved ${m.fullName} — Digital ID: ${res.membershipId} (QR code active).`
          : `Updated ${m.fullName} status to ${nextStatus.replace('_', ' ')}.`
      );
      await onRefresh();
    } catch (err) {
      onStatus(err instanceof Error ? err.message : 'Could not update membership.', true);
    } finally {
      setBusyId(null);
    }
  };

  const handlePaymentAction = async (
    p: AutomationPaymentRecord,
    nextStatus: 'verified' | 'rejected' | 'under_review'
  ) => {
    setBusyId(p.id);
    try {
      await verifyPaymentRecord(user, role, p, nextStatus);
      onStatus(`Payment ${p.paymentRef} marked ${nextStatus}.`);
      await onRefresh();
    } catch (err) {
      onStatus(err instanceof Error ? err.message : 'Could not update payment.', true);
    } finally {
      setBusyId(null);
    }
  };

  // --- REGISTRATION AUTOMATION ---
  if (mode === 'registration') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleRegister}
          className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 space-y-4"
        >
          <div className="pb-3 border-b border-slate-200">
            <h3 className="text-base font-bold text-[#0a1b34]">
              Registration Intake (Auto Application Number)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Creates a Firestore record in <code>vipMemberships</code> with a unique <code>WBC-APP-YYYY-XXXX</code> reference and logs admin notification.
            </p>
          </div>

          {lastCreatedRef && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-md text-xs text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                Last generated Application Number: <strong className="font-mono">{lastCreatedRef}</strong>
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Full Name *" className="px-3 py-2 border border-slate-300 rounded-md" />
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email Address *" className="px-3 py-2 border border-slate-300 rounded-md" />
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" className="px-3 py-2 border border-slate-300 rounded-md" />
            <input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="WhatsApp (+code...)" className="px-3 py-2 border border-slate-300 rounded-md" />
            <input required value={country} onChange={(e) => setCountry(e.target.value)} placeholder="Country *" className="px-3 py-2 border border-slate-300 rounded-md" />
            <input required value={city} onChange={(e) => setCity(e.target.value)} placeholder="City *" className="px-3 py-2 border border-slate-300 rounded-md" />
            <input value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Company Name" className="px-3 py-2 border border-slate-300 rounded-md" />
            <input value={designation} onChange={(e) => setDesignation(e.target.value)} placeholder="Designation" className="px-3 py-2 border border-slate-300 rounded-md" />
            <input value={businessRegNo} onChange={(e) => setBusinessRegNo(e.target.value)} placeholder="Business Reg. No." className="sm:col-span-2 px-3 py-2 border border-slate-300 rounded-md" />
            <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Verification notes or referral code" className="sm:col-span-2 px-3 py-2 border border-slate-300 rounded-md" />
          </div>

          <button
            type="submit"
            disabled={busyId === 'register'}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0a1b34] hover:bg-[#132c52] disabled:opacity-60 text-[#ebd189] text-xs font-semibold rounded-md cursor-pointer"
          >
            <UserCheck className="w-4 h-4" />
            <span>{busyId === 'register' ? 'Generating Reference...' : 'Register & Generate WBC-APP Number'}</span>
          </button>
        </form>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-5 space-y-3 text-xs">
          <h4 className="font-bold text-[#0a1b34]">Automated Membership Lifecycle</h4>
          <ol className="space-y-2.5 text-slate-600 list-decimal list-inside leading-relaxed">
            <li>Unique Application Number (<code>WBC-APP-YYYY-XXXX</code>) generated automatically.</li>
            <li>Record saved securely to Firestore with <code>paymentVerified: false</code>.</li>
            <li>Audit log alert written for Administration review.</li>
            <li>Free confirmation email / WhatsApp draft ready to send in 1 click.</li>
            <li>Document check &amp; Finance payment verification required.</li>
            <li>Digital ID (<code>WBC-ID-YYYY-XXXXXX</code>) + public non-PII QR code issued only after approval and verified payment.</li>
          </ol>
        </div>
      </div>
    );
  }

  // --- MEMBERSHIP AUTOMATION ---
  if (mode === 'membership') {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
          <div>
            <h3 className="text-base font-bold text-[#0a1b34]">
              Membership Applications &amp; Approvals ({memberships.length})
            </h3>
            <p className="text-xs text-slate-500">
              Digital Membership ID and QR Verification record are strictly gated on authorized approval and verified payment.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void onRefresh()}
            className="inline-flex items-center gap-1 px-3 py-1.5 border border-slate-300 text-xs font-semibold rounded cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>

        {memberships.length === 0 ? (
          <p className="text-xs text-slate-500 py-8 text-center">No membership applications found yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2 pr-3 font-semibold">Applicant</th>
                  <th className="py-2 pr-3 font-semibold">App Ref / ID</th>
                  <th className="py-2 pr-3 font-semibold">Payment</th>
                  <th className="py-2 pr-3 font-semibold">Status</th>
                  <th className="py-2 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {memberships.map((m) => (
                  <tr key={m.uid}>
                    <td className="py-3 pr-3">
                      <div className="font-bold text-[#0a1b34]">{m.fullName}</div>
                      <div className="text-[11px] text-slate-500">{m.companyName || m.email} · {m.city}, {m.country}</div>
                    </td>
                    <td className="py-3 pr-3 font-mono text-[11px]">
                      <div>{m.applicationRef}</div>
                      {m.membershipId && <div className="text-emerald-700 font-bold">{m.membershipId}</div>}
                    </td>
                    <td className="py-3 pr-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          m.paymentVerified ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-[#9f791e]'
                        }`}
                      >
                        {m.paymentVerified ? 'Verified' : 'Unverified'}
                      </span>
                    </td>
                    <td className="py-3 pr-3 font-semibold capitalize text-[#0a1b34]">
                      {m.status.replace('_', ' ')}
                    </td>
                    <td className="py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          disabled={busyId === m.uid}
                          onClick={() => handleMemberAction(m, 'under_verification', m.paymentVerified)}
                          className="px-2 py-1 border border-slate-300 text-[11px] font-semibold rounded cursor-pointer"
                        >
                          Verify Docs
                        </button>
                        <button
                          type="button"
                          disabled={busyId === m.uid}
                          onClick={() => handleMemberAction(m, 'active', true)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-semibold rounded cursor-pointer"
                        >
                          <ShieldCheck className="w-3 h-3" />
                          <span>Verify Pay &amp; Issue ID</span>
                        </button>
                        <button
                          type="button"
                          disabled={busyId === m.uid}
                          onClick={() => handleMemberAction(m, 'rejected', false)}
                          className="inline-flex items-center gap-1 px-2 py-1 text-red-600 hover:bg-red-50 text-[11px] font-semibold rounded cursor-pointer"
                        >
                          <XCircle className="w-3 h-3" />
                          <span>Reject</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  // --- PAYMENT AUTOMATION ---
  if (mode === 'payments') {
    const verifiedTotal = payments
      .filter((p) => p.verificationStatus === 'verified')
      .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-xs text-slate-500">Total Payment Submissions</div>
            <div className="text-2xl font-bold font-mono text-[#0a1b34] mt-1">{payments.length}</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-xs text-slate-500">Verified Payments</div>
            <div className="text-2xl font-bold font-mono text-emerald-700 mt-1">
              {payments.filter((p) => p.verificationStatus === 'verified').length}
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-xs text-slate-500">Verified Volume (Sum)</div>
            <div className="text-2xl font-bold font-mono text-[#9f791e] mt-1">{verifiedTotal.toLocaleString()}</div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
            <CreditCard className="w-4 h-4 text-[#9f791e]" />
            <h3 className="text-base font-bold text-[#0a1b34]">Finance Verification Queue</h3>
          </div>

          {payments.length === 0 ? (
            <p className="text-xs text-slate-500 py-8 text-center">No payment records found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-2 pr-3 font-semibold">Applicant / Purpose</th>
                    <th className="py-2 pr-3 font-semibold">Ref / TXN</th>
                    <th className="py-2 pr-3 font-semibold">Amount</th>
                    <th className="py-2 pr-3 font-semibold">Status</th>
                    <th className="py-2 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payments.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 pr-3">
                        <div className="font-bold text-[#0a1b34]">{p.applicantName}</div>
                        <div className="text-[11px] text-slate-500">{p.purpose.replace('_', ' ')} · {p.method}</div>
                      </td>
                      <td className="py-3 pr-3 font-mono text-[11px]">
                        <div>{p.paymentRef}</div>
                        <div className="text-slate-500">{p.transactionId}</div>
                      </td>
                      <td className="py-3 pr-3 font-mono font-bold text-[#0a1b34]">
                        {p.currency} {Number(p.amount).toLocaleString()}
                      </td>
                      <td className="py-3 pr-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold capitalize ${
                            p.verificationStatus === 'verified'
                              ? 'bg-emerald-50 text-emerald-700'
                              : p.verificationStatus === 'rejected'
                                ? 'bg-red-50 text-red-700'
                                : 'bg-amber-50 text-[#9f791e]'
                          }`}
                        >
                          {p.verificationStatus.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busyId === p.id}
                            onClick={() => handlePaymentAction(p, 'verified')}
                            className="px-2.5 py-1 bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-semibold rounded cursor-pointer"
                          >
                            Verify
                          </button>
                          <button
                            type="button"
                            disabled={busyId === p.id}
                            onClick={() => handlePaymentAction(p, 'under_review')}
                            className="px-2 py-1 border border-slate-300 text-[11px] font-semibold rounded cursor-pointer"
                          >
                            Review
                          </button>
                          <button
                            type="button"
                            disabled={busyId === p.id}
                            onClick={() => handlePaymentAction(p, 'rejected')}
                            className="px-2 py-1 text-red-600 hover:bg-red-50 text-[11px] font-semibold rounded cursor-pointer"
                          >
                            Reject
                          </button>
                        </div>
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

  // --- CERTIFICATE / DIGITAL ID (100% FREE PRINTABLE WITH QR) ---
  if (mode === 'certificates' || mode === 'digital-id') {
    const eligible = memberships.filter((m) => m.paymentVerified && m.membershipId);
    const activeMember = eligible.find((m) => m.uid === selectedUid) || eligible[0] || null;
    const verifyUrl = activeMember?.verificationCode
      ? `https://www.wbcportal.com/verify-qr?code=${encodeURIComponent(activeMember.verificationCode)}`
      : 'https://www.wbcportal.com/verify-qr';

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-lg p-5 space-y-4">
          <div className="flex items-center gap-2">
            {mode === 'certificates' ? (
              <Award className="w-5 h-5 text-[#9f791e]" />
            ) : (
              <IdCard className="w-5 h-5 text-[#9f791e]" />
            )}
            <h3 className="text-base font-bold text-[#0a1b34]">
              {mode === 'certificates' ? 'Certificate Generator' : 'Digital ID Generator'}
            </h3>
          </div>
          <p className="text-xs text-slate-600">
            100% free browser-side rendering with QR verification. Only approved members with verified payments appear here.
          </p>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Verified Member</label>
            <select
              value={activeMember?.uid || ''}
              onChange={(e) => setSelectedUid(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
            >
              {eligible.length === 0 ? (
                <option value="">No approved + verified members yet</option>
              ) : (
                eligible.map((m) => (
                  <option key={m.uid} value={m.uid}>
                    {m.fullName} — {m.membershipId}
                  </option>
                ))
              )}
            </select>
          </div>

          {mode === 'certificates' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Certificate Title</label>
              <input
                type="text"
                value={certTitle}
                onChange={(e) => setCertTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
              />
            </div>
          )}

          <button
            type="button"
            disabled={!activeMember}
            onClick={() => window.print()}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-[#0a1b34] hover:bg-[#132c52] disabled:opacity-40 text-[#ebd189] text-xs font-semibold rounded-md cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Save as PDF (Free)</span>
          </button>
        </div>

        <div className="lg:col-span-8">
          {!activeMember ? (
            <div className="bg-white border border-slate-200 rounded-lg p-12 text-center text-xs text-slate-500">
              Approve a member and verify their payment in Membership Automation first to issue a Digital ID or Certificate.
            </div>
          ) : mode === 'certificates' ? (
            <div className="bg-[#050f1e] text-white border-4 border-[#c59b38] rounded-xl p-8 sm:p-12 space-y-6 text-center shadow-lg">
              <div className="text-xs tracking-[0.28em] uppercase text-[#ebd189] font-semibold">
                WBC International · World Business Collaboration
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#ebd189]">{certTitle}</h2>
              <p className="text-sm text-slate-300">This certifies that</p>
              <div className="text-3xl sm:text-4xl font-bold text-white border-b border-[#c59b38]/60 pb-3 inline-block px-6">
                {activeMember.fullName}
              </div>
              <p className="text-sm text-slate-300">
                {activeMember.companyName ? `${activeMember.companyName} · ` : ''}
                {activeMember.city}, {activeMember.country}
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-6 border-t border-white/15 text-xs">
                <div className="text-left space-y-1">
                  <div>ID: <strong className="font-mono text-[#ebd189]">{activeMember.membershipId}</strong></div>
                  <div>Issued: <strong>{activeMember.issueDate || '—'}</strong></div>
                  <div>Valid Until: <strong>{activeMember.expiryDate || '—'}</strong></div>
                </div>
                <div className="bg-white p-2.5 rounded-lg">
                  <QRCodeSVG value={verifyUrl} size={84} />
                </div>
                <div className="text-right space-y-1">
                  <div className="font-semibold text-[#ebd189]">Verify Online</div>
                  <div className="font-mono text-[11px] text-slate-300">{activeMember.verificationCode}</div>
                  <div className="text-slate-400">www.wbcportal.com/verify-qr</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="max-w-md mx-auto bg-[#050f1e] text-white border-2 border-[#c59b38] rounded-xl p-6 space-y-5 shadow-lg">
              <div className="flex items-center justify-between gap-3 border-b border-white/15 pb-3">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.22em] text-[#ebd189] font-bold">
                    WBC International
                  </div>
                  <div className="text-sm font-bold text-white">Digital Membership ID</div>
                </div>
                <span className="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold uppercase">
                  Verified Active
                </span>
              </div>
              <div className="space-y-1">
                <div className="text-xl font-bold text-[#ebd189]">{activeMember.fullName}</div>
                <div className="text-xs text-slate-300">{activeMember.designation || 'Official Member'} · {activeMember.companyName}</div>
                <div className="text-xs text-slate-400">{activeMember.city}, {activeMember.country}</div>
              </div>
              <div className="flex items-end justify-between gap-4 pt-3 border-t border-white/15">
                <div className="space-y-1 text-xs">
                  <div className="text-slate-400">Membership ID</div>
                  <div className="font-mono font-bold text-white">{activeMember.membershipId}</div>
                  <div className="text-[11px] text-slate-400 pt-1">
                    Valid: {activeMember.issueDate} → {activeMember.expiryDate}
                  </div>
                </div>
                <div className="bg-white p-2 rounded-md shrink-0">
                  <QRCodeSVG value={verifyUrl} size={74} />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // --- RENEWAL REMINDER SCANNER (FREE ON-DEMAND) ---
  const today = new Date();
  const renewalRows = memberships
    .filter((m) => m.expiryDate)
    .map((m) => {
      const exp = new Date(m.expiryDate);
      const diffDays = Math.ceil((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      return { member: m, diffDays };
    })
    .filter((r) => r.diffDays <= 45)
    .sort((a, b) => a.diffDays - b.diffDays);

  const handleLogReminder = async (m: AutomationMembershipRecord, channel: 'email' | 'whatsapp') => {
    await recordWorkflowRun(
      user,
      { id: 'manual-comms', name: 'Membership Renewal Reminder', trigger: 'membership_expiring_30d' },
      'manual_handoff',
      m.membershipId || m.applicationRef,
      `Launched free ${channel} renewal reminder for ${m.fullName} (expiry: ${m.expiryDate}).`
    );
    onStatus(`Renewal reminder handoff logged for ${m.fullName}.`);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
      <div className="pb-3 border-b border-slate-200">
        <h3 className="text-base font-bold text-[#0a1b34]">
          Membership Renewal Scanner (Due in ≤ 45 Days or Expired)
        </h3>
        <p className="text-xs text-slate-500">
          On-demand free scanner over live Firestore memberships. Launch 1-click free email or WhatsApp renewal notices.
        </p>
      </div>

      {renewalRows.length === 0 ? (
        <p className="text-xs text-slate-500 py-8 text-center">
          No memberships are expiring within the next 45 days.
        </p>
      ) : (
        <div className="divide-y divide-slate-100">
          {renewalRows.map(({ member: m, diffDays }) => {
            const msg = `Dear ${m.fullName}, your WBC International membership (${m.membershipId || m.applicationRef}) ${
              diffDays < 0 ? `expired on ${m.expiryDate}` : `expires in ${diffDays} days (${m.expiryDate})`
            }. Renew securely at www.wbcportal.com/membership.`;
            const mailUrl = m.email ? buildFreeMailtoUrl(m.email, `Renewal Reminder — ${m.membershipId || m.applicationRef}`, msg) : '';
            const waUrl = m.whatsapp ? buildFreeWhatsAppUrl(m.whatsapp, msg) : '';
            return (
              <div key={m.uid} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-bold text-[#0a1b34]">{m.fullName}</div>
                  <div className="text-slate-500">
                    {m.membershipId || m.applicationRef} · Expiry: <strong>{m.expiryDate}</strong>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      diffDays < 0
                        ? 'bg-red-50 text-red-700'
                        : diffDays <= 7
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-sky-50 text-sky-700'
                    }`}
                  >
                    {diffDays < 0 ? `Expired (${Math.abs(diffDays)}d ago)` : `${diffDays}d left`}
                  </span>
                  {mailUrl && (
                    <a
                      href={mailUrl}
                      onClick={() => void handleLogReminder(m, 'email')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#0a1b34] text-[#ebd189] font-semibold rounded"
                    >
                      <Mail className="w-3 h-3" />
                      <span>Email</span>
                    </a>
                  )}
                  {waUrl && (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => void handleLogReminder(m, 'whatsapp')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-700 text-white font-semibold rounded"
                    >
                      <MessageCircle className="w-3 h-3" />
                      <span>WhatsApp</span>
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
