import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Download, Eye, Plus, Trash2, FileDown } from 'lucide-react';
import { adminApi } from '../../services/marketplaceApi';
import { getAccessToken } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDateIST, formatINR, getApiOrigin } from '../../lib/utils';
import { Badge, Button, Card, Input, Select, Textarea } from '../../components/ui/primitives';
import { Modal } from '../../components/ui/overlays';
import { DataTable, LoadingSkeleton, SearchInput } from '../../components/shared/DataFeedback';

export function AdminStudentsPage() {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-students', search],
    queryFn: () => adminApi.getStudents({ search, limit: 50 }),
  });

  const { data: detailRes } = useQuery({
    queryKey: ['admin-student-detail', selectedStudentId],
    queryFn: () => adminApi.getStudentDetails(selectedStudentId),
    enabled: Boolean(selectedStudentId),
  });

  if (isLoading) return <LoadingSkeleton count={4} type="table" />;
  const students = data?.data || [];

  const handleToggleStatus = async (s) => {
    const next = s.status === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED';
    await adminApi.updateStudentStatus(s.id, next);
    toast.success(`Student ${next === 'ACTIVE' ? 'reactivated' : 'suspended'}`);
    refetch();
  };

  const handleExportCsv = () => {
    const header = 'ID,Name,Email,Mobile,College,Course,Status\n';
    const body = students
      .map(
        (s) =>
          `${s.id},"${s.fullName}","${s.email}","${s.mobile || ''}","${s.studentProfile?.collegeName || ''}","${s.studentProfile?.course || ''}",${s.status}`
      )
      .join('\n');
    const blob = new Blob([header + body], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'techx-students.csv';
    a.click();
  };

  const d = detailRes?.data;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#14213D]">Student Management</h2>
          <p className="text-xs text-[#64748B]">Search students, inspect full purchase/consultation history, or suspend accounts</p>
        </div>
        <Button variant="outline" size="sm" onClick={handleExportCsv}>
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      <SearchInput value={search} onChange={setSearch} placeholder="Search student name or email..." className="max-w-md" />

      <DataTable
        data={students}
        columns={[
          {
            key: 'fullName',
            label: 'Student',
            render: (s) => (
              <div>
                <p className="font-bold text-[#14213D]">{s.fullName}</p>
                <p className="text-xs text-[#64748B]">{s.email} • {s.mobile}</p>
              </div>
            ),
          },
          {
            key: 'college',
            label: 'College & Course',
            render: (s) => (
              <span className="text-xs">
                {s.studentProfile?.collegeName || '—'} ({s.studentProfile?.course || '—'})
              </span>
            ),
          },
          {
            key: 'status',
            label: 'Status',
            render: (s) => <Badge variant={s.status === 'ACTIVE' ? 'success' : 'danger'}>{s.status}</Badge>,
          },
          {
            key: 'actions',
            label: 'Actions',
            render: (s) => (
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setSelectedStudentId(s.id)}>
                  <Eye className="h-3.5 w-3.5" /> 360° View
                </Button>
                <Button size="sm" variant="ghost" onClick={() => handleToggleStatus(s)}>
                  {s.status === 'SUSPENDED' ? 'Reactivate' : 'Suspend'}
                </Button>
              </div>
            ),
          },
        ]}
      />

      <Modal open={Boolean(selectedStudentId)} onClose={() => setSelectedStudentId(null)} title="Student 360° Profile" maxWidth="max-w-3xl">
        {d && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Card className="p-3"><span className="text-xs text-[#64748B] block">Total Spent</span><strong>{formatINR(d.totalSpent)}</strong></Card>
              <Card className="p-3"><span className="text-xs text-[#64748B] block">Orders</span><strong>{d.orders.length}</strong></Card>
              <Card className="p-3"><span className="text-xs text-[#64748B] block">Consultations</span><strong>{d.consultations.length}</strong></Card>
              <Card className="p-3"><span className="text-xs text-[#64748B] block">Certificates</span><strong>{d.certificates.length}</strong></Card>
            </div>
            <div>
              <h4 className="font-bold text-[#14213D] mb-2">Recent Orders</h4>
              {d.orders.map((o) => (
                <div key={o.id} className="flex justify-between py-2 border-b border-[#E2E8F0] text-xs">
                  <span>{o.orderNumber} ({o.items?.map((i) => i.projectTitleSnapshot).join(', ')})</span>
                  <span className="font-bold">{formatINR(o.totalAmount)} ({o.status})</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export function AdminFinancePage({ tab = 'orders' }) {
  const toast = useToast();
  const origin = getApiOrigin();
  const { data: ordersRes, isLoading: l1 } = useQuery({ queryKey: ['admin-orders'], queryFn: adminApi.getOrders, enabled: tab === 'orders' });
  const { data: paymentsRes, isLoading: l2 } = useQuery({ queryKey: ['admin-payments'], queryFn: adminApi.getPayments, enabled: tab === 'payments' });
  const { data: refundsRes, isLoading: l3, refetch: refetchRefunds } = useQuery({ queryKey: ['admin-refunds'], queryFn: adminApi.getRefunds, enabled: tab === 'refunds' });
  const { data: reportsRes, isLoading: l4 } = useQuery({ queryKey: ['admin-reports'], queryFn: adminApi.getReports, enabled: tab === 'reports' });

  const [refundTarget, setRefundTarget] = useState(null);
  const [refundStatus, setRefundStatus] = useState('APPROVED');
  const [adminNotes, setAdminNotes] = useState('');

  if (l1 || l2 || l3 || l4) return <LoadingSkeleton count={4} type="table" />;

  const handleDownloadInvoice = async (order) => {
    const token = getAccessToken();
    const res = await fetch(`${origin}/api/admin/orders/${order.id}/invoice`, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) return toast.error('Invoice unavailable');
    const blob = await res.blob();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${order.invoice?.invoiceNumber || order.orderNumber}.pdf`;
    a.click();
  };

  if (tab === 'orders') {
    const orders = ordersRes?.data || [];
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-extrabold text-[#14213D]">Orders Management</h2>
        <DataTable
          data={orders}
          columns={[
            { key: 'orderNumber', label: 'Order ID', render: (o) => <span className="font-bold">{o.orderNumber}</span> },
            { key: 'student', label: 'Student', render: (o) => `${o.student?.fullName} (${o.student?.email})` },
            { key: 'items', label: 'Projects', render: (o) => o.items?.map((i) => `${i.projectTitleSnapshot} [${i.packageTier}]`).join(', ') },
            { key: 'totalAmount', label: 'Amount', render: (o) => formatINR(o.totalAmount) },
            { key: 'status', label: 'Status', render: (o) => <Badge variant={o.status === 'PAID' ? 'success' : 'warning'}>{o.status}</Badge> },
            {
              key: 'invoice',
              label: 'Invoice',
              render: (o) =>
                o.invoice ? (
                  <Button size="sm" variant="outline" onClick={() => handleDownloadInvoice(o)}>
                    <FileDown className="h-3.5 w-3.5" /> PDF
                  </Button>
                ) : '—',
            },
          ]}
        />
      </div>
    );
  }

  if (tab === 'payments') {
    const payments = paymentsRes?.data || [];
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-extrabold text-[#14213D]">Payment Transactions</h2>
        <DataTable
          data={payments}
          columns={[
            { key: 'order', label: 'Order', render: (p) => p.order?.orderNumber },
            { key: 'user', label: 'Student', render: (p) => p.user?.fullName },
            { key: 'razorpayPaymentId', label: 'Gateway Payment ID', render: (p) => p.razorpayPaymentId || p.razorpayOrderId || '—' },
            { key: 'verifiedVia', label: 'Verified Via', render: (p) => p.verifiedVia || '—' },
            { key: 'amount', label: 'Amount', render: (p) => formatINR(p.amount) },
            { key: 'status', label: 'Status', render: (p) => <Badge variant={p.status === 'CAPTURED' ? 'success' : 'default'}>{p.status}</Badge> },
          ]}
        />
      </div>
    );
  }

  if (tab === 'refunds') {
    const refunds = refundsRes?.data || [];
    const submitRefund = async (e) => {
      e.preventDefault();
      await adminApi.processRefund(refundTarget.id, { status: refundStatus, adminNotes });
      toast.success('Refund updated');
      setRefundTarget(null);
      refetchRefunds();
    };
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-extrabold text-[#14213D]">Refund Requests</h2>
        <DataTable
          data={refunds}
          columns={[
            { key: 'order', label: 'Order', render: (r) => r.order?.orderNumber },
            { key: 'student', label: 'Student', render: (r) => r.student?.fullName },
            { key: 'amount', label: 'Amount', render: (r) => formatINR(r.amount) },
            { key: 'reason', label: 'Reason' },
            { key: 'status', label: 'Status', render: (r) => <Badge variant={r.status === 'PROCESSED' ? 'success' : 'warning'}>{r.status}</Badge> },
            {
              key: 'actions',
              label: 'Action',
              render: (r) => (
                <Button size="sm" variant="outline" onClick={() => { setRefundTarget(r); setRefundStatus(r.status); setAdminNotes(r.adminNotes || ''); }}>
                  Review
                </Button>
              ),
            },
          ]}
        />
        <Modal open={Boolean(refundTarget)} onClose={() => setRefundTarget(null)} title="Process Refund Request" maxWidth="max-w-md">
          <form onSubmit={submitRefund} className="space-y-4">
            <Select label="Decision" value={refundStatus} onChange={(e) => setRefundStatus(e.target.value)}>
              <option value="UNDER_REVIEW">Under Review</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
              <option value="PROCESSED">Processed (Revokes Access)</option>
            </Select>
            <Textarea label="Admin Notes" value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} />
            <Button type="submit" variant="primary" className="w-full">Save Decision</Button>
          </form>
        </Modal>
      </div>
    );
  }

  // Reports
  const gst = reportsRes?.data?.gstSummary || {};
  const paidOrders = reportsRes?.data?.paidOrders || [];
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-extrabold text-[#14213D]">GST & Revenue Reports</h2>
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="p-4"><span className="text-xs text-[#64748B] block">Taxable Sales</span><strong className="text-lg">{formatINR(gst.taxableAmount)}</strong></Card>
        <Card className="p-4"><span className="text-xs text-[#64748B] block">CGST</span><strong className="text-lg">{formatINR(gst.cgstAmount)}</strong></Card>
        <Card className="p-4"><span className="text-xs text-[#64748B] block">SGST</span><strong className="text-lg">{formatINR(gst.sgstAmount)}</strong></Card>
        <Card className="p-4"><span className="text-xs text-[#64748B] block">IGST</span><strong className="text-lg">{formatINR(gst.igstAmount)}</strong></Card>
        <Card className="p-4 bg-[#14213D] text-white"><span className="text-xs text-slate-300 block">Gross Revenue</span><strong className="text-lg">{formatINR(gst.grossRevenue)}</strong></Card>
      </div>
      <DataTable
        data={paidOrders}
        columns={[
          { key: 'invoice', label: 'Invoice #', render: (o) => o.invoice?.invoiceNumber || '—' },
          { key: 'orderNumber', label: 'Order #' },
          { key: 'student', label: 'Student', render: (o) => o.student?.fullName },
          { key: 'taxableAmount', label: 'Taxable', render: (o) => formatINR(o.taxableAmount) },
          { key: 'taxAmount', label: 'GST', render: (o) => formatINR(o.taxAmount) },
          { key: 'totalAmount', label: 'Total', render: (o) => formatINR(o.totalAmount) },
          { key: 'paidAt', label: 'Paid Date', render: (o) => formatDateIST(o.paidAt) },
        ]}
      />
    </div>
  );
}

export function AdminConsultationsPage({ mode = 'bookings' }) {
  const toast = useToast();
  const { data: consRes, isLoading: l1, refetch: refetchCons } = useQuery({ queryKey: ['admin-consultations'], queryFn: adminApi.getConsultations, enabled: mode === 'bookings' });
  const { data: slotsRes, isLoading: l2, refetch: refetchSlots } = useQuery({ queryKey: ['admin-slots'], queryFn: adminApi.getSlots, enabled: mode === 'slots' });
  const { data: teamRes } = useQuery({ queryKey: ['admin-team'], queryFn: adminApi.getTeam });

  const [editing, setEditing] = useState(null);
  const [slotModal, setSlotModal] = useState(false);
  const [slotForm, setSlotForm] = useState({ slotDate: '', startTime: '11:00', endTime: '11:45', durationMinutes: 45, consultationFee: 499, assignedAdminId: '' });

  if (l1 || l2) return <LoadingSkeleton count={4} type="table" />;
  const team = teamRes?.data?.members || [];

  if (mode === 'slots') {
    const slots = slotsRes?.data || [];
    const handleCreateSlot = async (e) => {
      e.preventDefault();
      await adminApi.createSlot({
        ...slotForm,
        assignedAdminId: slotForm.assignedAdminId ? Number(slotForm.assignedAdminId) : null,
      });
      toast.success('Consultation slot created');
      setSlotModal(false);
      refetchSlots();
    };
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-extrabold text-[#14213D]">Consultation Slots</h2>
          <Button variant="primary" size="sm" onClick={() => setSlotModal(true)}><Plus className="h-4 w-4" /> Add Slot</Button>
        </div>
        <DataTable
          data={slots}
          columns={[
            { key: 'slotDate', label: 'Date' },
            { key: 'time', label: 'Time (IST)', render: (s) => `${s.startTime.slice(0, 5)} - ${s.endTime.slice(0, 5)}` },
            { key: 'assignedAdmin', label: 'Employee', render: (s) => s.assignedAdmin?.fullName || 'Unassigned' },
            { key: 'consultationFee', label: 'Charge', render: (s) => formatINR(s.consultationFee) },
            { key: 'bookedCount', label: 'Bookings', render: (s) => `${s.bookedCount} / ${s.maxBookings}` },
            {
              key: 'actions',
              label: 'Action',
              render: (s) => (
                <Button size="sm" variant="ghost" className="text-[#DC2626]" onClick={async () => { await adminApi.deleteSlot(s.id); refetchSlots(); }}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              ),
            },
          ]}
        />
        <Modal open={slotModal} onClose={() => setSlotModal(false)} title="Create Consultation Slot" maxWidth="max-w-md">
          <form onSubmit={handleCreateSlot} className="space-y-4">
            <Input label="Slot Date" type="date" required value={slotForm.slotDate} onChange={(e) => setSlotForm({ ...slotForm, slotDate: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <Input label="Start Time" type="time" required value={slotForm.startTime} onChange={(e) => setSlotForm({ ...slotForm, startTime: e.target.value })} />
              <Input label="End Time" type="time" required value={slotForm.endTime} onChange={(e) => setSlotForm({ ...slotForm, endTime: e.target.value })} />
            </div>
            <Input label="Consultation Fee (₹)" type="number" value={slotForm.consultationFee} onChange={(e) => setSlotForm({ ...slotForm, consultationFee: e.target.value })} />
            <Select label="Assign Internal Employee" value={slotForm.assignedAdminId} onChange={(e) => setSlotForm({ ...slotForm, assignedAdminId: e.target.value })}>
              <option value="">Any Available Employee</option>
              {team.map((m) => <option key={m.id} value={m.id}>{m.fullName}</option>)}
            </Select>
            <Button type="submit" variant="primary" className="w-full">Save Slot</Button>
          </form>
        </Modal>
      </div>
    );
  }

  const consultations = consRes?.data || [];
  const handleSaveBooking = async (e) => {
    e.preventDefault();
    await adminApi.updateConsultation(editing.id, {
      status: editing.status,
      meetingUrl: editing.meetingUrl,
      internalNotes: editing.internalNotes,
      assignedAdminId: editing.assignedAdminId || undefined,
    });
    toast.success('Consultation updated');
    setEditing(null);
    refetchCons();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-extrabold text-[#14213D]">Consultation Bookings</h2>
      <DataTable
        data={consultations}
        columns={[
          { key: 'bookingCode', label: 'Code', render: (c) => <span className="font-bold">{c.bookingCode}</span> },
          { key: 'visitorName', label: 'Student / Visitor', render: (c) => `${c.visitorName} (${c.visitorEmail})` },
          { key: 'consultationType', label: 'Type', render: (c) => c.consultationType.replace(/_/g, ' ') },
          { key: 'schedule', label: 'Date & Time', render: (c) => `${c.preferredDate} • ${c.preferredTime}` },
          { key: 'status', label: 'Status', render: (c) => <Badge variant={c.status === 'COMPLETED' ? 'success' : 'blue'}>{c.status}</Badge> },
          {
            key: 'actions',
            label: 'Manage',
            render: (c) => (
              <Button size="sm" variant="outline" onClick={() => setEditing({ ...c, assignedAdminId: c.assignments?.[0]?.adminUserId || '' })}>
                Manage
              </Button>
            ),
          },
        ]}
      />
      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={`Manage Consultation ${editing?.bookingCode}`} maxWidth="max-w-lg">
        {editing && (
          <form onSubmit={handleSaveBooking} className="space-y-4">
            <Select label="Status" value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value })}>
              <option value="PENDING">PENDING</option>
              <option value="CONFIRMED">CONFIRMED</option>
              <option value="ASSIGNED">ASSIGNED</option>
              <option value="RESCHEDULED">RESCHEDULED</option>
              <option value="COMPLETED">COMPLETED</option>
              <option value="CANCELLED">CANCELLED</option>
              <option value="REJECTED">REJECTED</option>
            </Select>
            <Select label="Assign Internal Employee" value={editing.assignedAdminId} onChange={(e) => setEditing({ ...editing, assignedAdminId: e.target.value })}>
              <option value="">Select Employee</option>
              {team.map((m) => <option key={m.id} value={m.id}>{m.fullName} ({m.adminProfile?.designation})</option>)}
            </Select>
            <Input label="Meeting URL (Google Meet / Zoom)" value={editing.meetingUrl || ''} onChange={(e) => setEditing({ ...editing, meetingUrl: e.target.value })} placeholder="https://meet.google.com/..." />
            <Textarea label="Internal Notes" value={editing.internalNotes || ''} onChange={(e) => setEditing({ ...editing, internalNotes: e.target.value })} />
            <Button type="submit" variant="primary" className="w-full">Save Changes</Button>
          </form>
        )}
      </Modal>
    </div>
  );
}
