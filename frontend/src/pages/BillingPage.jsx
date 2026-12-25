import React, { useEffect, useState, useCallback } from 'react';
import { invoicesAPI, expensesAPI } from '../services/api';
import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { LoadingState, ErrorState, EmptyState } from '../components/common/StateFeedback';
import { useToast } from '../context/ToastContext';
import { exportToPDF, exportToExcel, INR } from '../utils/exportUtils';

const paymentModes = ['Cash', 'UPI', 'Bank Transfer', 'Cheque', 'Online'];
const expenseCategories = ['Fuel', 'Maintenance', 'Staff Salary', 'EMI', 'Insurance', 'Permit', 'Miscellaneous'];

const statusBadge = (status) => {
  const map = { Paid: '#15803d', Partial: '#d97706', Unpaid: '#dc2626', Cancelled: '#6b7280' };
  return <span style={{ background: map[status] || '#6b7280', color: '#fff', borderRadius: 20, padding: '2px 10px', fontSize: 12 }}>{status}</span>;
};

const thisMonth = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`; };

export default function BillingPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState('invoices');
  const [month, setMonth] = useState(thisMonth());

  // Invoices
  const [invoices, setInvoices] = useState([]);
  const [invLoading, setInvLoading] = useState(true);
  const [invError, setInvError] = useState(null);
  const [showInvAdd, setShowInvAdd] = useState(false);
  const [delInvId, setDelInvId] = useState(null);

  // Expenses
  const [expenses, setExpenses] = useState([]);
  const [expLoading, setExpLoading] = useState(true);
  const [expError, setExpError] = useState(null);
  const [showExpAdd, setShowExpAdd] = useState(false);
  const [delExpId, setDelExpId] = useState(null);

  const initInv = {
    customerName: '', customerContact: '', customerAddress: '',
    items: [{ description: '', quantity: 1, unitPrice: 0 }],
    taxPercent: 0, paidAmount: 0, paymentMode: 'Cash', notes: '', dueDate: '',
  };
  const [invForm, setInvForm] = useState(initInv);

  const initExp = { category: 'Fuel', description: '', amount: 0, date: new Date().toISOString().split('T')[0], paymentMode: 'Cash', vendor: '', notes: '' };
  const [expForm, setExpForm] = useState(initExp);
  const [saving, setSaving] = useState(false);

  const loadInvoices = useCallback(async () => {
    setInvLoading(true); setInvError(null);
    try { const r = await invoicesAPI.getAll({ month }); setInvoices(r.data?.data || []); }
    catch (e) { setInvError(e.message); }
    finally { setInvLoading(false); }
  }, [month]);

  const loadExpenses = useCallback(async () => {
    setExpLoading(true); setExpError(null);
    try { const r = await expensesAPI.getAll({ month }); setExpenses(r.data?.data || []); }
    catch (e) { setExpError(e.message); }
    finally { setExpLoading(false); }
  }, [month]);

  useEffect(() => { loadInvoices(); loadExpenses(); }, [loadInvoices, loadExpenses]);

  // Invoice calculations
  const invSubtotal = invForm.items.reduce((s, i) => s + (i.quantity * i.unitPrice), 0);
  const invTax = invSubtotal * (invForm.taxPercent / 100);
  const invTotal = invSubtotal + invTax;
  const invBalance = invTotal - invForm.paidAmount;

  const updateItem = (idx, field, val) => {
    const items = [...invForm.items];
    items[idx] = { ...items[idx], [field]: field === 'description' ? val : Number(val) };
    setInvForm({ ...invForm, items });
  };

  const saveInvoice = async () => {
    if (!invForm.customerName) return showToast('Enter customer name', 'error');
    setSaving(true);
    try {
      await invoicesAPI.create({ ...invForm, subtotal: invSubtotal, taxAmount: invTax, totalAmount: invTotal, balanceAmount: invBalance });
      showToast('Invoice created', 'success');
      setShowInvAdd(false); setInvForm(initInv); loadInvoices();
    } catch (e) { showToast(e.response?.data?.message || 'Error', 'error'); }
    finally { setSaving(false); }
  };

  const saveExpense = async () => {
    if (!expForm.description) return showToast('Enter description', 'error');
    setSaving(true);
    try {
      await expensesAPI.create(expForm);
      showToast('Expense added', 'success');
      setShowExpAdd(false); setExpForm(initExp); loadExpenses();
    } catch (e) { showToast(e.response?.data?.message || 'Error', 'error'); }
    finally { setSaving(false); }
  };

  const delInv = async () => {
    try { await invoicesAPI.delete(delInvId); showToast('Deleted', 'success'); setDelInvId(null); loadInvoices(); }
    catch { showToast('Error', 'error'); }
  };

  const delExp = async () => {
    try { await expensesAPI.delete(delExpId); showToast('Deleted', 'success'); setDelExpId(null); loadExpenses(); }
    catch { showToast('Error', 'error'); }
  };

  // P&L summary
  const totalIncome = invoices.reduce((s, i) => s + (i.paidAmount || 0), 0);
  const totalExpense = expenses.reduce((s, e) => s + (e.amount || 0), 0);
  const netProfit = totalIncome - totalExpense;

  const invCols = [
    { label: 'Invoice #', key: 'invoiceNumber' },
    { label: 'Customer', key: 'customerName' },
    { label: 'Total', key: 'totalAmount', render: v => INR(v) },
    { label: 'Paid', key: 'paidAmount', render: v => INR(v) },
    { label: 'Balance', key: 'balanceAmount', render: v => INR(v) },
    { label: 'Status', key: 'status', render: v => statusBadge(v) },
    { label: 'Date', key: 'createdAt', render: v => new Date(v).toLocaleDateString('en-IN') },
    { label: 'Actions', key: '_id', render: id => <button className="btn btn-sm btn-danger" onClick={() => setDelInvId(id)}>Delete</button> },
  ];

  const expCols = [
    { label: 'Date', key: 'date', render: v => new Date(v).toLocaleDateString('en-IN') },
    { label: 'Category', key: 'category' },
    { label: 'Description', key: 'description' },
    { label: 'Vendor', key: 'vendor' },
    { label: 'Amount', key: 'amount', render: v => INR(v) },
    { label: 'Mode', key: 'paymentMode' },
    { label: 'Actions', key: '_id', render: id => <button className="btn btn-sm btn-danger" onClick={() => setDelExpId(id)}>Delete</button> },
  ];

  return (
    <div>
      <PageHeader title="Billing & Cash Book" subtitle="Kit 5 — Invoices, expenses and monthly P&L statement" icon="🧾" />

      {/* P&L Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'Total Income', value: INR(totalIncome), color: '#15803d' },
          { label: 'Total Expenses', value: INR(totalExpense), color: '#dc2626' },
          { label: 'Net Profit', value: INR(netProfit), color: netProfit >= 0 ? '#15803d' : '#dc2626' },
        ].map(c => (
          <div key={c.label} style={{ background: '#fff', borderRadius: 10, padding: '14px 16px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', borderLeft: `4px solid ${c.color}` }}>
            <div style={{ fontSize: 11, color: '#666', textTransform: 'uppercase' }}>{c.label}</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: c.color }}>{c.value}</div>
          </div>
        ))}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <label style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>Month:</label>
          <input type="month" className="form-control" style={{ width: 180 }} value={month} onChange={e => setMonth(e.target.value)} />
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 16 }}>
        {['invoices', 'expenses'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            style={{ padding: '8px 20px', borderRadius: 6, border: 'none', cursor: 'pointer', textTransform: 'capitalize',
              background: tab === t ? '#0f294a' : '#f3f5f9', color: tab === t ? '#fff' : '#0f294a', fontWeight: tab === t ? 700 : 400 }}>
            {t === 'invoices' ? '🧾 Invoices' : '📊 Cash Book / Expenses'}
          </button>
        ))}
      </div>

      {tab === 'invoices' && (
        <>
          <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
            <button className="btn btn-primary" onClick={() => setShowInvAdd(true)}>+ New Invoice</button>
            <button className="btn btn-outline-secondary btn-sm" onClick={() => exportToExcel('invoices', invoices)}>Export Excel</button>
          </div>
          {invLoading ? <LoadingState /> : invError ? <ErrorState message={invError} onRetry={loadInvoices} /> :
            invoices.length === 0 ? <EmptyState message="No invoices for this month" /> :
            <DataTable columns={invCols} data={invoices} rowKey="_id" pageSize={15} />}
        </>
      )}

      {tab === 'expenses' && (
        <>
          <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
            <button className="btn btn-primary" onClick={() => setShowExpAdd(true)}>+ Add Expense</button>
            <button className="btn btn-outline-secondary btn-sm" onClick={() => exportToExcel('expenses', expenses)}>Export Excel</button>
          </div>
          {expLoading ? <LoadingState /> : expError ? <ErrorState message={expError} onRetry={loadExpenses} /> :
            expenses.length === 0 ? <EmptyState message="No expenses for this month" /> :
            <DataTable columns={expCols} data={expenses} rowKey="_id" pageSize={15} />}
        </>
      )}

      {/* Invoice Modal */}
      <Modal isOpen={showInvAdd} onClose={() => setShowInvAdd(false)} title="Create Invoice" size="lg">
        <div className="row mb-3">
          <div className="col-md-4">
            <label className="form-label">Customer Name *</label>
            <input className="form-control" value={invForm.customerName} onChange={e => setInvForm({ ...invForm, customerName: e.target.value })} />
          </div>
          <div className="col-md-4">
            <label className="form-label">Contact</label>
            <input className="form-control" value={invForm.customerContact} onChange={e => setInvForm({ ...invForm, customerContact: e.target.value })} />
          </div>
          <div className="col-md-4">
            <label className="form-label">Due Date</label>
            <input type="date" className="form-control" value={invForm.dueDate} onChange={e => setInvForm({ ...invForm, dueDate: e.target.value })} />
          </div>
        </div>
        <table className="table table-sm table-bordered mb-3">
          <thead><tr><th>Description</th><th>Qty</th><th>Unit Price (₹)</th><th>Amount</th><th></th></tr></thead>
          <tbody>
            {invForm.items.map((item, i) => (
              <tr key={i}>
                <td><input className="form-control form-control-sm" value={item.description} onChange={e => updateItem(i, 'description', e.target.value)} /></td>
                <td><input type="number" className="form-control form-control-sm" value={item.quantity} onChange={e => updateItem(i, 'quantity', e.target.value)} style={{ width: 70 }} /></td>
                <td><input type="number" className="form-control form-control-sm" value={item.unitPrice} onChange={e => updateItem(i, 'unitPrice', e.target.value)} /></td>
                <td><strong>{INR(item.quantity * item.unitPrice)}</strong></td>
                <td><button className="btn btn-sm btn-danger" onClick={() => setInvForm({ ...invForm, items: invForm.items.filter((_, j) => j !== i) })}>✕</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        <button className="btn btn-sm btn-outline-primary mb-3" onClick={() => setInvForm({ ...invForm, items: [...invForm.items, { description: '', quantity: 1, unitPrice: 0 }] })}>+ Add Line</button>
        <div className="row">
          <div className="col-md-4">
            <label className="form-label">Tax %</label>
            <input type="number" className="form-control" value={invForm.taxPercent} onChange={e => setInvForm({ ...invForm, taxPercent: Number(e.target.value) })} />
          </div>
          <div className="col-md-4">
            <label className="form-label">Amount Received (₹)</label>
            <input type="number" className="form-control" value={invForm.paidAmount} onChange={e => setInvForm({ ...invForm, paidAmount: Number(e.target.value) })} />
          </div>
          <div className="col-md-4">
            <label className="form-label">Payment Mode</label>
            <select className="form-control" value={invForm.paymentMode} onChange={e => setInvForm({ ...invForm, paymentMode: e.target.value })}>
              {paymentModes.map(m => <option key={m}>{m}</option>)}
            </select>
          </div>
        </div>
        <div style={{ background: '#f3f5f9', borderRadius: 8, padding: 14, marginTop: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal</span><strong>{INR(invSubtotal)}</strong></div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Tax ({invForm.taxPercent}%)</span><strong>{INR(invTax)}</strong></div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Total</span><strong>{INR(invTotal)}</strong></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#dc2626' }}><span>Balance Due</span><strong>{INR(invBalance)}</strong></div>
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 16 }}>
          <button className="btn btn-secondary" onClick={() => setShowInvAdd(false)}>Cancel</button>
          <button className="btn btn-primary" onClick={saveInvoice} disabled={saving}>{saving ? 'Saving…' : 'Create Invoice'}</button>
        </div>
      </Modal>

      {/* Expense Modal */}
      <Modal isOpen={showExpAdd} onClose={() => setShowExpAdd(false)} title="Add Expense" size="md">
        <div className="row">
          <div className="col-md-6 mb-3">
            <label className="form-label">Category</label>
            <select className="form-control" value={expForm.category} onChange={e => setExpForm({ ...expForm, category: e.target.value })}>
              {expenseCategories.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="col-md-6 mb-3">
            <label className="form-label">Date</label>
            <input type="date" className="form-control" value={expForm.date} onChange={e => setExpForm({ ...expForm, date: e.target.value })} />
          </div>
          <div className="col-md-12 mb-3">
            <label className="form-label">Description *</label>
            <input className="form-control" value={expForm.description} onChange={e => setExpForm({ ...expForm, description: e.target.value })} />
          </div>
          <div className="col-md-6 mb-3">
            <label className="form-label">Amount (₹)</label>
            <input type="number" className="form-control" value={expForm.amount} onChange={e => setExpForm({ ...expForm, amount: Number(e.target.value) })} />
          </div>
          <div className="col-md-6 mb-3">
            <label className="form-label">Payment Mode</label>
            <select className="form-control" value={expForm.paymentMode} onChange={e => setExpForm({ ...expForm, paymentMode: e.target.value })}>
              {paymentModes.map(m => <option key={m}>{m}</option>)}
            </select>
          </div>
          <div className="col-md-6 mb-3">
            <label className="form-label">Vendor</label>
            <input className="form-control" value={expForm.vendor} onChange={e => setExpForm({ ...expForm, vendor: e.target.value })} />
          </div>
          <div className="col-md-12 mb-3">
            <label className="form-label">Notes</label>
            <textarea className="form-control" rows={2} value={expForm.notes} onChange={e => setExpForm({ ...expForm, notes: e.target.value })} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button className="btn btn-secondary" onClick={() => setShowExpAdd(false)}>Cancel</button>
          <button className="btn btn-primary" onClick={saveExpense} disabled={saving}>{saving ? 'Saving…' : 'Add Expense'}</button>
        </div>
      </Modal>

      <ConfirmDialog open={!!delInvId} message="Delete this invoice?" onConfirm={delInv} onCancel={() => setDelInvId(null)} />
      <ConfirmDialog open={!!delExpId} message="Delete this expense?" onConfirm={delExp} onCancel={() => setDelExpId(null)} />
    </div>
  );
}
