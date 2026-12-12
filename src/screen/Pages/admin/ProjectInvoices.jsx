import React, { useState } from 'react';
import { IoCheckmark, IoEyeOutline, IoReceiptOutline } from 'react-icons/io5';
import { packagesAPI } from '../../services/api';
import { INVOICE_STATUS, InvoiceModal, PaymentDetails, day, money } from '../client/InvoiceSheet';

const LABEL = { pending: 'Waiting for client', submitted: 'Check payment' };

/** Project invoices for the team: send, check the client's transfer, then confirm it or send it back */
export default function ProjectInvoices({ pkg, canManage, onAdd, onChanged, toast }) {
  const [view, setView] = useState(null);
  const [rejecting, setRejecting] = useState(null); // invoice id
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(null);
  // Newest first, but payments waiting for a check stay on top
  const list = [...(pkg.invoices || [])].reverse()
    .sort((a, b) => (b.status === 'submitted') - (a.status === 'submitted'));
  const open = list.find((i) => i._id === view);

  const act = async (inv, call, ok) => {
    setBusy(inv._id);
    try { await call(); toast(ok); setRejecting(null); setReason(''); } catch (e) { toast(e.response?.data?.message || 'Could not save this', 'error'); }
    await onChanged();
    setBusy(null);
  };
  const confirm = (inv) => {
    if (inv.status !== 'submitted' && !window.confirm(`The client has not sent payment details for ${inv.invoiceNo}. Mark ${money(inv.amount)} as received anyway?`)) return;
    act(inv, () => packagesAPI.adminConfirmPayment(pkg._id, { invoiceId: inv._id }), 'Payment confirmed. The client was told.');
  };
  const reject = (e, inv) => {
    e.preventDefault();
    if (!reason.trim()) { toast('Tell the client what is wrong', 'error'); return; }
    act(inv, () => packagesAPI.adminRejectPayment(pkg._id, { invoiceId: inv._id, reason }), 'Sent back to the client');
  };

  return (
    <div className="adm-detail-card pin">
      <div className="adm-dc-head">
        <h3>Invoices</h3>
        {canManage && <button type="button" className="adm-dc-btn" onClick={onAdd}>Send invoice</button>}
      </div>
      {list.length === 0 && <p className="adm-dc-empty">No invoices yet</p>}
      {list.map((inv) => {
        const s = INVOICE_STATUS[inv.status] || INVOICE_STATUS.pending;
        const off = busy === inv._id;
        const hot = inv.status === 'submitted';
        return (
          <div key={inv._id} className={`pin-item ${hot ? 'is-hot' : ''}`} style={{ '--c': s.color }}>
            <div className="pin-top">
              <span className="pin-ic"><IoReceiptOutline /></span>
              <div className="pin-main"><b>{inv.description || 'Project payment'}</b><span>{inv.invoiceNo}{inv.dueDate ? ` · due ${day(inv.dueDate)}` : ''}</span></div>
              <div className="pin-amt"><b>{money(inv.amount)}</b><span className="pz-status"><i />{LABEL[inv.status] || s.label}</span></div>
            </div>
            {hot && <PaymentDetails inv={inv} slipUrl={packagesAPI.adminSlipPath(pkg._id, inv)} />}
            {inv.rejectedAt && <p className="pin-back">Sent back {day(inv.rejectedAt)}: {inv.rejectReason}</p>}
            {rejecting === inv._id && hot ? (
              <form className="pin-reject" onSubmit={(e) => reject(e, inv)}>
                <input autoFocus value={reason} maxLength={300} onChange={(e) => setReason(e.target.value)} placeholder="What should the client fix?" aria-label="Reason for the client" />
                <button type="submit" className="pin-btn is-bad" disabled={off}>Send back</button>
                <button type="button" className="pin-btn" onClick={() => setRejecting(null)}>Cancel</button>
              </form>
            ) : (
              <div className="pin-acts">
                <button type="button" className="pin-btn" onClick={() => setView(inv._id)}><IoEyeOutline /> View</button>
                {canManage && hot && <button type="button" className="pin-btn is-bad" disabled={off} onClick={() => { setReason(''); setRejecting(inv._id); }}>Not received</button>}
                {canManage && inv.status !== 'paid' && <button type="button" className={`pin-btn ${hot ? 'is-ok' : ''}`} disabled={off} onClick={() => confirm(inv)}><IoCheckmark /> {hot ? 'Confirm payment' : 'Mark as paid'}</button>}
              </div>
            )}
          </div>
        );
      })}
      {open && (
        <InvoiceModal pkg={pkg} inv={open} client={pkg.userId} onClose={() => setView(null)}>
          {(open.transactionId || open.slip) && <><h3 className="ip-step">Payment details from the client</h3><PaymentDetails inv={open} slipUrl={packagesAPI.adminSlipPath(pkg._id, open)} /></>}
        </InvoiceModal>
      )}
    </div>
  );
}
