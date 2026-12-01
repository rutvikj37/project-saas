import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { FileDown, Award, ExternalLink, RotateCcw } from 'lucide-react';
import { studentApi } from '../../services/marketplaceApi';
import { getAccessToken } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDateIST, formatINR, getApiOrigin } from '../../lib/utils';
import { Badge, Button, Card, Input, Textarea } from '../../components/ui/primitives';
import { Modal } from '../../components/ui/overlays';
import { DataTable, EmptyState, LoadingSkeleton } from '../../components/shared/DataFeedback';
import { ProjectCard } from '../../components/shared/MediaAndCards';

async function downloadAuthenticatedBlob(url, filename) {
  const token = getAccessToken();
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error('Download failed');
  const blob = await res.blob();
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function StudentOrdersPage() {
  const toast = useToast();
  const origin = getApiOrigin();
  const { data: ordersRes, isLoading, refetch } = useQuery({ queryKey: ['student-orders'], queryFn: studentApi.getOrders });
  const { data: paymentsRes } = useQuery({ queryKey: ['student-payments'], queryFn: studentApi.getPayments });

  const [refundOrder, setRefundOrder] = useState(null);
  const [reason, setReason] = useState('');

  if (isLoading) return <LoadingSkeleton count={3} />;
  const orders = ordersRes?.data || [];
  const payments = paymentsRes?.data || [];

  const handleDownloadInvoice = async (order) => {
    try {
      await downloadAuthenticatedBlob(`${origin}/api/student/orders/${order.id}/invoice`, `${order.invoice.invoiceNumber}.pdf`);
    } catch (_) {
      toast.error('Unable to download invoice PDF');
    }
  };

  const handleRefundSubmit = async (e) => {
    e.preventDefault();
    try {
      await studentApi.requestRefund(refundOrder.id, reason);
      toast.success('Refund request submitted');
      setRefundOrder(null);
      setReason('');
      refetch();
    } catch (err) {
      toast.error('Refund failed', err.response?.data?.message);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-extrabold text-[#14213D]">Orders & Payments</h2>
        <p className="text-xs text-[#64748B]">View order breakdown, Razorpay transaction IDs, download GST invoices, or request refunds</p>
      </div>

      <DataTable
        data={orders}
        emptyTitle="No orders yet"
        columns={[
          { key: 'orderNumber', label: 'Order ID', render: (o) => <span className="font-bold text-[#14213D]">{o.orderNumber}</span> },
          {
            key: 'items',
            label: 'Project & Package',
            render: (o) => o.items?.map((i) => `${i.projectTitleSnapshot} (${i.packageTier})`).join(', ') || '—',
          },
          { key: 'totalAmount', label: 'Total', render: (o) => <span className="font-bold">{formatINR(o.totalAmount)}</span> },
          {
            key: 'status',
            label: 'Status',
            render: (o) => <Badge variant={o.status === 'PAID' ? 'success' : o.status === 'FAILED' ? 'danger' : 'warning'}>{o.status}</Badge>,
          },
          { key: 'createdAt', label: 'Date (IST)', render: (o) => formatDateIST(o.createdAt) },
          {
            key: 'actions',
            label: 'Actions',
            render: (o) => (
              <div className="flex flex-wrap gap-2">
                {o.invoice && (
                  <Button size="sm" variant="outline" onClick={() => handleDownloadInvoice(o)}>
                    <FileDown className="h-3.5 w-3.5" /> Invoice
                  </Button>
                )}
                {o.status === 'PAID' && !o.refundRequests?.length && (
                  <Button size="sm" variant="ghost" onClick={() => setRefundOrder(o)}>
                    <RotateCcw className="h-3.5 w-3.5" /> Refund
                  </Button>
                )}
              </div>
            ),
          },
        ]}
      />

      <div className="space-y-3">
        <h3 className="text-lg font-bold text-[#14213D]">Payment Transactions</h3>
        <DataTable
          data={payments}
          emptyTitle="No payment transactions"
          columns={[
            { key: 'order', label: 'Order', render: (p) => p.order?.orderNumber || '—' },
            { key: 'razorpayPaymentId', label: 'Payment ID', render: (p) => p.razorpayPaymentId || p.razorpayOrderId || '—' },
            { key: 'paymentMethod', label: 'Method', render: (p) => p.paymentMethod || 'Razorpay' },
            { key: 'amount', label: 'Amount', render: (p) => formatINR(p.amount) },
            { key: 'status', label: 'Status', render: (p) => <Badge variant={p.status === 'CAPTURED' ? 'success' : 'default'}>{p.status}</Badge> },
          ]}
        />
      </div>

      <Modal open={Boolean(refundOrder)} onClose={() => setRefundOrder(null)} title={`Request Refund (${refundOrder?.orderNumber})`} maxWidth="max-w-md">
        <form onSubmit={handleRefundSubmit} className="space-y-4">
          <Textarea label="Reason for Refund Request" required value={reason} onChange={(e) => setReason(e.target.value)} />
          <Button type="submit" variant="primary" className="w-full">Submit Refund Request</Button>
        </form>
      </Modal>
    </div>
  );
}

export function StudentCertificatesPage() {
  const toast = useToast();
  const origin = getApiOrigin();
  const { data, isLoading } = useQuery({ queryKey: ['student-certificates'], queryFn: studentApi.getCertificates });

  if (isLoading) return <LoadingSkeleton count={2} />;
  const certs = data?.data || [];

  const handleDownloadPdf = async (cert) => {
    try {
      await downloadAuthenticatedBlob(`${origin}/api/student/certificates/${cert.id}/pdf`, `${cert.certificateCode}.pdf`);
    } catch (_) {
      toast.error('Failed to download certificate PDF');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#14213D]">My Certificates</h2>
        <p className="text-xs text-[#64748B]">
          Company-issued service completion certificates by TechXSolutions Academy (not university/government accredited qualifications).
        </p>
      </div>

      {!certs.length ? (
        <EmptyState
          icon={Award}
          title="No certificates issued yet"
          description="Certificates are issued by Admin after eligible consultations or guided project assistance services are genuinely completed."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {certs.map((c) => (
            <Card key={c.id} className="p-6 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <Badge variant={c.status === 'ISSUED' ? 'success' : 'danger'}>{c.status}</Badge>
                  <h3 className="text-base font-bold text-[#14213D] mt-2">{c.serviceCompletedLabel}</h3>
                  <p className="text-xs text-[#64748B] mt-0.5">Project: {c.projectNameSnapshot}</p>
                </div>
                <Award className="h-7 w-7 text-[#7C3AED]" />
              </div>
              <p className="text-xs text-[#475569]">
                Certificate ID: <strong>{c.certificateCode}</strong> • Issued: {c.issueDate}
              </p>
              <p className="text-[11px] text-[#64748B] bg-[#F8FAFC] p-2.5 rounded-lg border border-[#E2E8F0]">
                {c.disclaimerText}
              </p>
              <div className="flex gap-2 pt-1">
                <Button size="sm" variant="primary" onClick={() => handleDownloadPdf(c)}>
                  <FileDown className="h-3.5 w-3.5" /> Download PDF
                </Button>
                <Link to={`/verify-certificate/${c.certificateCode}`}>
                  <Button size="sm" variant="outline"><ExternalLink className="h-3.5 w-3.5" /> Verify Link</Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export function StudentWishlistPage() {
  const { data, isLoading } = useQuery({ queryKey: ['student-wishlist'], queryFn: studentApi.getWishlist });
  if (isLoading) return <LoadingSkeleton count={3} />;
  const items = data?.data || [];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-extrabold text-[#14213D]">Saved Wishlist</h2>
      {!items.length ? (
        <EmptyState
          title="Your wishlist is empty"
          description="Save projects while browsing to compare packages later."
          action={<Link to="/projects"><Button size="sm">Explore Projects</Button></Link>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((w) => (
            <ProjectCard key={w.id} project={w.project} />
          ))}
        </div>
      )}
    </div>
  );
}

export function StudentProfilePage() {
  const toast = useToast();
  const { data, isLoading, refetch } = useQuery({ queryKey: ['student-profile'], queryFn: studentApi.getProfile });
  const [form, setForm] = useState({
    fullName: '',
    mobile: '',
    collegeName: '',
    course: '',
    academicYear: '',
    city: '',
    state: 'Gujarat',
    billingAddress: '',
    gstin: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const u = data?.data;
    if (u) {
      setForm({
        fullName: u.fullName || '',
        mobile: u.mobile || '',
        collegeName: u.studentProfile?.collegeName || '',
        course: u.studentProfile?.course || '',
        academicYear: u.studentProfile?.academicYear || '',
        city: u.studentProfile?.city || '',
        state: u.studentProfile?.state || 'Gujarat',
        billingAddress: u.studentProfile?.billingAddress || '',
        gstin: u.studentProfile?.gstin || '',
      });
    }
  }, [data]);

  if (isLoading) return <LoadingSkeleton count={1} type="table" />;

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await studentApi.updateProfile(form);
      toast.success('Profile updated');
      refetch();
    } catch (err) {
      toast.error('Update failed', err.response?.data?.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <h2 className="text-2xl font-extrabold text-[#14213D]">Student Profile & Billing Info</h2>
      <Card className="p-6">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            <Input label="Mobile Number" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
            <Input label="College Name" value={form.collegeName} onChange={(e) => setForm({ ...form, collegeName: e.target.value })} />
            <Input label="Course" value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} />
            <Input label="Academic Year" value={form.academicYear} onChange={(e) => setForm({ ...form, academicYear: e.target.value })} />
            <Input label="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            <Input label="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
            <Input label="GSTIN (Optional)" value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value })} />
          </div>
          <Textarea label="Billing Address" value={form.billingAddress} onChange={(e) => setForm({ ...form, billingAddress: e.target.value })} />
          <Button type="submit" variant="primary" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</Button>
        </form>
      </Card>
    </div>
  );
}

export function StudentSettingsPage() {
  const toast = useToast();
  const { data, isLoading, refetch } = useQuery({ queryKey: ['student-profile'], queryFn: studentApi.getProfile });
  const [prefs, setPrefs] = useState({ emailEnabled: true, whatsappEnabled: false, inAppEnabled: true });

  useEffect(() => {
    const p = data?.data?.notificationPreferences;
    if (p) setPrefs({ emailEnabled: p.emailEnabled, whatsappEnabled: p.whatsappEnabled, inAppEnabled: p.inAppEnabled });
  }, [data]);

  if (isLoading) return <LoadingSkeleton count={1} type="table" />;

  const savePrefs = async () => {
    await studentApi.updateProfile({ notificationPreferences: prefs });
    toast.success('Notification preferences saved');
    refetch();
  };

  return (
    <div className="max-w-2xl space-y-6">
      <h2 className="text-2xl font-extrabold text-[#14213D]">Account & Notification Settings</h2>
      <Card className="p-6 space-y-4">
        {[
          { key: 'emailEnabled', label: 'Email Notifications (Order confirmations, invoices, consultations)' },
          { key: 'inAppEnabled', label: 'In-App Notifications (Dashboard alerts)' },
          { key: 'whatsappEnabled', label: 'WhatsApp Updates (Where configured & consented)' },
        ].map((item) => (
          <label key={item.key} className="flex items-center justify-between py-2 border-b border-[#E2E8F0] last:border-0">
            <span className="text-sm font-medium text-[#0F172A]">{item.label}</span>
            <input
              type="checkbox"
              checked={Boolean(prefs[item.key])}
              onChange={(e) => setPrefs({ ...prefs, [item.key]: e.target.checked })}
              className="h-4 w-4 accent-[#2563EB]"
            />
          </label>
        ))}
        <Button variant="primary" onClick={savePrefs}>Save Notification Preferences</Button>
      </Card>
    </div>
  );
}
