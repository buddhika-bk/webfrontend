import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  IoAlertCircle, IoCheckmark, IoCheckmarkCircle, IoClose, IoCloudUploadOutline, IoCopyOutline, IoPrintOutline, IoTimeOutline,
} from 'react-icons/io5';
import { packagesAPI } from '../../services/api';
import Attachments, { PendingFiles } from '../../../components/glass/Attachments';
import './payments.css';

export const money = (n) => `LKR ${Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
export const day = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
export const INVOICE_STATUS = {
  pending: { label: 'To pay', color: '#ff9f0a' },
  submitted: { label: 'Being checked', color: '#0a84ff' },
  paid: { label: 'Paid', color: '#30d158' },
  overdue: { label: 'Overdue', color: '#ff453a' },
};
const clientName = (u) => (u?.userType === 'business'
  ? u.businessDetails?.companyName
  : [u?.personalDetails?.firstName, u?.personalDetails?.lastName].filter(Boolean).join(' ')) || u?.email || 'Client';
const today = () => new Date().toLocaleDateString('en-CA'); // yyyy-mm-dd in local time

/** The printed invoice. Same sheet for the client and the project team. */
export function InvoicePaper({ pkg, inv, client }) {
  const s = INVOICE_STATUS[inv.status] || INVOICE_STATUS.pending;
  const paid = inv.status === 'paid';
  return (
    <article className="ip-paper" aria-label={`Invoice ${inv.invoiceNo}`}>
      <header>
        <div><div className="ip-brand">WebPoint<span>.lk</span></div><small>Digital systems that drive growth<br />070-7312180 · 071-6646377</small></div>
        <div className="ip-meta">
          <h2>INVOICE</h2>
          <b>{inv.invoiceNo}</b>
          <span className={`ip-status is-${inv.status}`}>{s.label}</span>
        </div>
      </header>
      <section className="ip-cols">
        <div>
          <h3>Bill to</h3>
          <p><b>{clientName(client)}</b>{client?.businessDetails?.contactPerson && <><br />{client.businessDetails.contactPerson}</>}<br />{client?.email}</p>
        </div>
        <div>
          <h3>Dates</h3>
          <p>Issued {day(inv.createdAt)}<br />{inv.dueDate ? <>Due <b>{day(inv.dueDate)}</b></> : 'Due on receipt'}{paid && <><br />Paid {day(inv.paidOn || inv.paidDate)}</>}</p>
        </div>
      </section>
      <table>
        <thead><tr><th>Description</th><th>Amount</th></tr></thead>
        <tbody><tr><td><b>{inv.description || 'Project payment'}</b><small>{pkg.projectTitle || pkg.title}</small></td><td>{money(inv.amount)}</td></tr></tbody>
        <tfoot>
          <tr><td>Total</td><td>{money(inv.amount)}</td></tr>
          <tr className="ip-balance"><td>{paid ? 'Balance' : 'Amount due'}</td><td>{money(paid ? 0 : inv.amount)}</td></tr>
        </tfoot>
      </table>
      {pkg.bank && !paid && (
        <section className="ip-bank">
          <h3>Pay by bank transfer</h3>
          <dl>
            <div><dt>Bank</dt><dd>{pkg.bank.bank}</dd></div>
            <div><dt>Account name</dt><dd>{pkg.bank.accountName}</dd></div>
            <div><dt>Account number</dt><dd>{pkg.bank.accountNumber}</dd></div>
            <div><dt>Reference</dt><dd>{inv.invoiceNo}</dd></div>
          </dl>
        </section>
      )}
      {paid && <p className="ip-thanks">Payment received. Thank you!{inv.transactionId ? ` Reference: ${inv.transactionId}` : ''}</p>}
    </article>
  );
}

function CopyRow({ label, value, big }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(value); setDone(true); setTimeout(() => setDone(false), 1600); } catch { /* the text can still be selected */ }
  };
  return (
    <div className={`ip-row ${big ? 'is-big' : ''}`}>
      <span><small>{label}</small><b>{value}</b></span>
      <button type="button" onClick={copy} aria-label={`Copy ${label.toLowerCase()}`}>{done ? <><IoCheckmark /> Copied</> : <><IoCopyOutline /> Copy</>}</button>
    </div>
  );
}

/** What the client sent: reference, date, note and slip */
export function PaymentDetails({ inv, slipUrl }) {
  return (
    <div className="ip-sent">
      <dl>
        <div><dt>Reference</dt><dd>{inv.transactionId || 'See the slip'}</dd></div>
        {inv.paidOn && <div><dt>Transfer date</dt><dd>{day(inv.paidOn)}</dd></div>}
        {inv.submittedAt && <div><dt>Sent</dt><dd>{day(inv.submittedAt)}</dd></div>}
        {inv.payNote && <div><dt>Note</dt><dd>{inv.payNote}</dd></div>}
      </dl>
      {inv.slip && <Attachments attachments={[{ ...inv.slip, _id: inv._id }]} urlFor={() => slipUrl} />}
    </div>
  );
}

/** Full-screen invoice with a side panel (pay form for clients, payment details for the team) */
export function InvoiceModal({ pkg, inv, client, onClose, children }) {
  const ref = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const before = document.activeElement;
    const overflow = document.body.style.overflow;
    const onKey = (e) => { if (e.key === 'Escape' && !document.querySelector('.att-viewer')) close.current(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    ref.current?.focus();
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = overflow; before?.focus?.(); };
  }, []);
  return createPortal(
    <div className="ip-bg" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="ip" role="dialog" aria-modal="true" aria-label={`Invoice ${inv.invoiceNo}`} tabIndex={-1} ref={ref}>
        <div className="ip-bar">
          <b>{inv.invoiceNo}</b>
          <button type="button" onClick={() => window.print()}><IoPrintOutline /> Print / save PDF</button>
          <button type="button" className="ip-x" onClick={onClose} aria-label="Close"><IoClose /></button>
        </div>
        <div className={`ip-body ${children ? '' : 'is-single'}`}>
          <InvoicePaper pkg={pkg} inv={inv} client={client} />
          {children && <aside className="ip-side">{children}</aside>}
        </div>
      </div>
    </div>, document.body,
  );
}

/** Client side: bank details, then send the reference and/or slip */
export default function PayInvoice({ pkg, inv, client, onClose, onSent }) {
  const [form, setForm] = useState({ transactionId: '', paidOn: today(), note: '' });
  const [slip, setSlip] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const set = (k) => (e) => { setErr(''); setForm((f) => ({ ...f, [k]: e.target.value })); };
  const canPay = inv.status === 'pending' || inv.status === 'overdue';

  const pick = (f) => {
    if (!f) return;
    if (!/\.(png|jpe?g|webp|pdf)$/i.test(f.name)) { setErr('The slip must be a photo (PNG, JPG, WEBP) or a PDF.'); return; }
    if (f.size > 15 * 1024 * 1024) { setErr('The slip must be 15 MB or smaller.'); return; }
    setErr(''); setSlip(f);
  };
  const send = async (e) => {
    e.preventDefault();
    if (!form.transactionId.trim() && !slip) { setErr('Enter the transfer reference or attach the payment slip.'); return; }
    const fd = new FormData();
    fd.append('invoiceId', inv._id);
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (slip) fd.append('files', slip);
    setBusy(true);
    try {
      await packagesAPI.submitPayRef(pkg._id, fd);
      await onSent();
    } catch (ex) {
      setErr(ex.response?.data?.message || 'Could not send your payment details. Please try again.');
    } finally { setBusy(false); }
  };

  return (
    <InvoiceModal pkg={pkg} inv={inv} client={client} onClose={onClose}>
      {inv.status === 'paid' && (
        <div className="ip-note is-ok"><IoCheckmarkCircle /><div><b>Payment confirmed</b><p>We received {money(inv.amount)}{inv.paidDate ? ` and confirmed it on ${day(inv.paidDate)}` : ''}. Thank you!</p></div></div>
      )}
      {inv.status === 'submitted' && (
        <div className="ip-note is-info" role="status"><IoTimeOutline /><div><b>We are checking your payment</b><p>Your project manager confirms it once the transfer shows in our account. You do not need to do anything else.</p></div></div>
      )}
      {!canPay && (inv.transactionId || inv.slip) && <PaymentDetails inv={inv} slipUrl={packagesAPI.mySlipPath(pkg._id, inv)} />}

      {canPay && (
        <>
          {inv.rejectedAt && <div className="ip-note is-bad" role="alert"><IoAlertCircle /><div><b>We could not confirm your last payment</b><p>{inv.rejectReason}</p></div></div>}
          <h3 className="ip-step"><i>1</i> Transfer {money(inv.amount)}</h3>
          <div className="ip-rows">
            <CopyRow label="Bank" value={pkg.bank.bank} />
            <CopyRow label="Account name" value={pkg.bank.accountName} />
            <CopyRow label="Account number" value={pkg.bank.accountNumber} big />
            <CopyRow label="Reference to use" value={inv.invoiceNo} />
          </div>
          <form onSubmit={send}>
            <h3 className="ip-step"><i>2</i> Tell us you paid</h3>
            <div className="ip-two">
              <label>Transfer reference<input value={form.transactionId} onChange={set('transactionId')} maxLength={80} placeholder="From your slip or bank app" /></label>
              <label>Transfer date<input type="date" value={form.paidOn} max={today()} onChange={set('paidOn')} /></label>
            </div>
            {slip ? <PendingFiles files={[slip]} onRemove={() => setSlip(null)} /> : (
              <label className="ip-drop" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files[0]); }}>
                <IoCloudUploadOutline /><span><b>Attach the payment slip</b><small>Photo or PDF, up to 15 MB</small></span>
                <input type="file" accept=".png,.jpg,.jpeg,.webp,.pdf" onChange={(e) => { pick(e.target.files[0]); e.target.value = ''; }} />
              </label>
            )}
            <label>Note (optional)<input value={form.note} onChange={set('note')} maxLength={500} placeholder="Anything we should know" /></label>
            {err && <p className="ip-err" role="alert">{err}</p>}
            <button type="submit" className="ip-send" disabled={busy}>{busy ? 'Sending…' : 'Send payment details'}</button>
            <p className="ip-hint">Add the reference, the slip, or both. We confirm as soon as the money arrives.</p>
          </form>
        </>
      )}
    </InvoiceModal>
  );
}
