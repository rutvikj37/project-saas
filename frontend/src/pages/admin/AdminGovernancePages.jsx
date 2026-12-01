import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus, Award, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { adminApi, publicApi } from '../../services/marketplaceApi';
import { useToast } from '../../context/ToastContext';
import { formatDateIST, formatINR } from '../../lib/utils';
import { Badge, Button, Card, Input, Select, Textarea } from '../../components/ui/primitives';
import { Modal } from '../../components/ui/overlays';
import { DataTable, LoadingSkeleton } from '../../components/shared/DataFeedback';

export function AdminSupportPage() {
  const toast = useToast();
  const { data, isLoading, refetch } = useQuery({ queryKey: ['admin-support'], queryFn: adminApi.getSupportTickets });
  const [active, setActive] = useState(null);
  const [reply, setReply] = useState('');
  const [status, setStatus] = useState('IN_PROGRESS');

  if (isLoading) return <LoadingSkeleton count={4} type="table" />;
  const tickets = data?.data || [];

  const handleUpdate = async (e) => {
    e.preventDefault();
    await adminApi.updateSupportTicket(active.id, { status, message: reply });
    toast.success('Support ticket updated');
    setReply('');
    setActive(null);
    refetch();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-extrabold text-[#14213D]">Support Tickets</h2>
      <DataTable
        data={tickets}
        columns={[
          { key: 'ticketNumber', label: 'Ticket #', render: (t) => <span className="font-bold">{t.ticketNumber}</span> },
          { key: 'student', label: 'Student', render: (t) => t.student?.fullName },
          { key: 'subject', label: 'Subject' },
          { key: 'category', label: 'Category', render: (t) => <Badge variant="default">{t.category}</Badge> },
          { key: 'status', label: 'Status', render: (t) => <Badge variant={t.status === 'RESOLVED' ? 'success' : 'blue'}>{t.status}</Badge> },
          {
            key: 'actions',
            label: 'Action',
            render: (t) => (
              <Button size="sm" variant="outline" onClick={() => { setActive(t); setStatus(t.status); }}>
                Reply / Update
              </Button>
            ),
          },
        ]}
      />
      <Modal open={Boolean(active)} onClose={() => setActive(null)} title={`${active?.ticketNumber} — ${active?.subject}`} maxWidth="max-w-lg">
        {active && (
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="max-h-56 overflow-y-auto space-y-2 p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              {(active.messages || []).map((m) => (
                <div key={m.id} className="text-xs border-b border-[#E2E8F0] pb-2 last:border-0">
                  <strong className="text-[#14213D]">{m.sender?.fullName || m.senderRole}: </strong>
                  <span>{m.message}</span>
                </div>
              ))}
            </div>
            <Select label="Update Status" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="OPEN">OPEN</option>
              <option value="IN_PROGRESS">IN_PROGRESS</option>
              <option value="WAITING_FOR_STUDENT">WAITING_FOR_STUDENT</option>
              <option value="RESOLVED">RESOLVED</option>
              <option value="CLOSED">CLOSED</option>
            </Select>
            <Textarea label="Reply Message" value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Type response to student..." />
            <Button type="submit" variant="primary" className="w-full">Save & Notify Student</Button>
          </form>
        )}
      </Modal>
    </div>
  );
}

export function AdminCertificatesPage() {
  const toast = useToast();
  const { data, isLoading, refetch } = useQuery({ queryKey: ['admin-certificates'], queryFn: adminApi.getCertificates });
  const { data: studentsRes } = useQuery({ queryKey: ['admin-students-mini'], queryFn: () => adminApi.getStudents({ limit: 100 }) });
  const { data: projectsRes } = useQuery({ queryKey: ['admin-projects-mini'], queryFn: () => adminApi.getProjects({ limit: 100 }) });

  const [issueOpen, setIssueOpen] = useState(false);
  const [form, setForm] = useState({
    userId: '',
    projectId: '',
    orderId: '',
    consultationId: '',
    certificateType: 'PROJECT_EXPLANATION_CONSULTATION',
    serviceCompletedLabel: 'Project Explanation & Source Code Walkthrough Consultation',
  });

  if (isLoading) return <LoadingSkeleton count={3} type="table" />;
  const certs = data?.data || [];
  const students = studentsRes?.data || [];
  const projects = projectsRes?.data || [];

  const handleIssue = async (e) => {
    e.preventDefault();
    try {
      await adminApi.issueCertificate({
        ...form,
        userId: Number(form.userId),
        projectId: Number(form.projectId),
        orderId: form.orderId ? Number(form.orderId) : null,
        consultationId: form.consultationId ? Number(form.consultationId) : null,
      });
      toast.success('Service Certificate Issued');
      setIssueOpen(false);
      refetch();
    } catch (err) {
      toast.error('Cannot issue certificate', err.response?.data?.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-[#14213D]">Certificates Management</h2>
          <p className="text-xs text-[#64748B]">Issue company service certificates only after verified service completion (order/consultation proof required)</p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setIssueOpen(true)}><Plus className="h-4 w-4" /> Issue Certificate</Button>
      </div>

      <DataTable
        data={certs}
        columns={[
          { key: 'certificateCode', label: 'Code', render: (c) => <span className="font-bold">{c.certificateCode}</span> },
          { key: 'studentNameSnapshot', label: 'Student' },
          { key: 'projectNameSnapshot', label: 'Project' },
          { key: 'issueDate', label: 'Issued' },
          { key: 'status', label: 'Status', render: (c) => <Badge variant={c.status === 'ISSUED' ? 'success' : 'danger'}>{c.status}</Badge> },
          {
            key: 'actions',
            label: 'Action',
            render: (c) =>
              c.status === 'ISSUED' ? (
                <Button size="sm" variant="ghost" className="text-[#DC2626]" onClick={async () => { await adminApi.updateCertificateStatus(c.id, { status: 'REVOKED', revokedReason: 'Revoked by admin' }); refetch(); }}>
                  Revoke
                </Button>
              ) : (
                <Button size="sm" variant="outline" onClick={async () => { await adminApi.updateCertificateStatus(c.id, { status: 'ISSUED' }); refetch(); }}>
                  Reissue
                </Button>
              ),
          },
        ]}
      />

      <Modal open={issueOpen} onClose={() => setIssueOpen(false)} title="Issue Company Service Certificate" maxWidth="max-w-lg">
        <form onSubmit={handleIssue} className="space-y-4">
          <Select label="Student" required value={form.userId} onChange={(e) => setForm({ ...form, userId: e.target.value })}>
            <option value="">Select Student</option>
            {students.map((s) => <option key={s.id} value={s.id}>{s.fullName} ({s.email})</option>)}
          </Select>
          <Select label="Project" required value={form.projectId} onChange={(e) => setForm({ ...form, projectId: e.target.value })}>
            <option value="">Select Project</option>
            {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
          </Select>
          <Select label="Certificate Type" value={form.certificateType} onChange={(e) => setForm({ ...form, certificateType: e.target.value })}>
            <option value="PROJECT_EXPLANATION_CONSULTATION">Project Explanation Consultation Certificate</option>
            <option value="PROJECT_ASSISTANCE_COMPLETION">Project Assistance Completion Certificate</option>
            <option value="SERVICE_COMPLETION">Service Completion Certificate</option>
          </Select>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Paid Order ID (Proof)" type="number" value={form.orderId} onChange={(e) => setForm({ ...form, orderId: e.target.value })} placeholder="e.g. 1" />
            <Input label="Completed Consultation ID" type="number" value={form.consultationId} onChange={(e) => setForm({ ...form, consultationId: e.target.value })} placeholder="e.g. 1" />
          </div>
          <Input label="Service Completed Label" required value={form.serviceCompletedLabel} onChange={(e) => setForm({ ...form, serviceCompletedLabel: e.target.value })} />
          <Button type="submit" variant="primary" className="w-full"><Award className="h-4 w-4" /> Approve & Issue Certificate</Button>
        </form>
      </Modal>
    </div>
  );
}

export function AdminTeamPage() {
  const toast = useToast();
  const { data, isLoading, refetch } = useQuery({ queryKey: ['admin-team'], queryFn: adminApi.getTeam });
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ fullName: '', email: '', mobile: '', password: '', roleId: '', department: 'Engineering', designation: 'Technical Engineer', isAvailableForConsultation: true });

  if (isLoading) return <LoadingSkeleton count={3} type="table" />;
  const members = data?.data?.members || [];
  const roles = data?.data?.roles || [];

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await adminApi.createTeamMember(form);
      toast.success('Internal team member created');
      setOpen(false);
      refetch();
    } catch (err) {
      toast.error('Failed', err.response?.data?.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-[#14213D]">Internal Team & RBAC Roles</h2>
          <p className="text-xs text-[#64748B]">Employees operate via role-based Admin permissions (no separate mentor portal)</p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Add Team Member</Button>
      </div>

      <DataTable
        data={members}
        columns={[
          { key: 'fullName', label: 'Employee', render: (m) => <div><strong className="text-[#14213D]">{m.fullName}</strong><p className="text-xs text-[#64748B]">{m.email}</p></div> },
          { key: 'code', label: 'Emp Code', render: (m) => m.adminProfile?.employeeCode || '—' },
          { key: 'designation', label: 'Designation', render: (m) => m.adminProfile?.designation || '—' },
          { key: 'roles', label: 'RBAC Role', render: (m) => m.roles?.map((r) => <Badge key={r.id} variant="violet">{r.displayName}</Badge>) },
        ]}
      />

      <Modal open={open} onClose={() => setOpen(false)} title="Add Internal Admin Employee" maxWidth="max-w-lg">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input label="Full Name" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            <Input label="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <Input label="Mobile" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
            <Input label="Initial Password" type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <Input label="Department" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
            <Input label="Designation" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} />
          </div>
          <Select label="Assign Admin Role" required value={form.roleId} onChange={(e) => setForm({ ...form, roleId: e.target.value })}>
            <option value="">Select Role</option>
            {roles.map((r) => <option key={r.id} value={r.id}>{r.displayName}</option>)}
          </Select>
          <Button type="submit" variant="primary" className="w-full">Create Employee Account</Button>
        </form>
      </Modal>
    </div>
  );
}

export function AdminMarketingCmsPage({ section = 'cms' }) {
  const toast = useToast();
  const { data: couponsRes, refetch: refetchCoupons } = useQuery({ queryKey: ['admin-coupons'], queryFn: adminApi.getCoupons, enabled: section === 'coupons' });
  const { data: testRes, refetch: refetchTest } = useQuery({ queryKey: ['admin-testimonials'], queryFn: adminApi.getTestimonials, enabled: section === 'testimonials' });
  const { data: cmsRes, refetch: refetchCms } = useQuery({ queryKey: ['admin-cms'], queryFn: adminApi.getCms, enabled: section === 'cms' || section === 'notifications' });

  const [couponModal, setCouponModal] = useState(null);
  const [cmsPageEdit, setCmsPageEdit] = useState(null);

  if (section === 'coupons') {
    const coupons = couponsRes?.data || [];
    const saveCoupon = async (e) => {
      e.preventDefault();
      await adminApi.saveCoupon(couponModal.id, couponModal);
      toast.success('Coupon saved');
      setCouponModal(null);
      refetchCoupons();
    };
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-extrabold text-[#14213D]">Coupons & Discount Campaigns</h2>
          <Button size="sm" variant="primary" onClick={() => setCouponModal({ code: '', description: '', discountType: 'PERCENTAGE', discountValue: 10, minOrderAmount: 500, isActive: true })}>
            <Plus className="h-4 w-4" /> New Coupon
          </Button>
        </div>
        <DataTable
          data={coupons}
          columns={[
            { key: 'code', label: 'Code', render: (c) => <span className="font-bold text-[#2563EB]">{c.code}</span> },
            { key: 'discountValue', label: 'Discount', render: (c) => c.discountType === 'PERCENTAGE' ? `${c.discountValue}%` : formatINR(c.discountValue) },
            { key: 'usedCount', label: 'Used', render: (c) => `${c.usedCount} / ${c.usageLimit || '∞'}` },
            { key: 'isActive', label: 'Status', render: (c) => <Badge variant={c.isActive ? 'success' : 'default'}>{c.isActive ? 'ACTIVE' : 'INACTIVE'}</Badge> },
            { key: 'edit', label: 'Edit', render: (c) => <Button size="sm" variant="outline" onClick={() => setCouponModal(c)}>Edit</Button> },
          ]}
        />
        <Modal open={Boolean(couponModal)} onClose={() => setCouponModal(null)} title="Coupon Campaign" maxWidth="max-w-md">
          {couponModal && (
            <form onSubmit={saveCoupon} className="space-y-4">
              <Input label="Coupon Code" required value={couponModal.code} onChange={(e) => setCouponModal({ ...couponModal, code: e.target.value.toUpperCase() })} />
              <Select label="Discount Type" value={couponModal.discountType} onChange={(e) => setCouponModal({ ...couponModal, discountType: e.target.value })}>
                <option value="PERCENTAGE">Percentage (%)</option>
                <option value="FIXED">Fixed INR (₹)</option>
              </Select>
              <Input label="Discount Value" type="number" required value={couponModal.discountValue} onChange={(e) => setCouponModal({ ...couponModal, discountValue: e.target.value })} />
              <Input label="Min Order Amount (₹)" type="number" value={couponModal.minOrderAmount} onChange={(e) => setCouponModal({ ...couponModal, minOrderAmount: e.target.value })} />
              <Button type="submit" variant="primary" className="w-full">Save Coupon</Button>
            </form>
          )}
        </Modal>
      </div>
    );
  }

  if (section === 'testimonials') {
    const rows = testRes?.data || [];
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-extrabold text-[#14213D]">Student Testimonials</h2>
        <DataTable
          data={rows}
          columns={[
            { key: 'studentName', label: 'Student', render: (t) => <strong>{t.studentName}</strong> },
            { key: 'collegeName', label: 'College' },
            { key: 'projectTitle', label: 'Project' },
            { key: 'rating', label: 'Rating', render: (t) => `${t.rating}/5` },
            { key: 'isActive', label: 'Active', render: (t) => <Badge variant={t.isActive ? 'success' : 'default'}>{t.isActive ? 'Visible' : 'Hidden'}</Badge> },
          ]}
        />
      </div>
    );
  }

  if (section === 'notifications') {
    const templates = cmsRes?.data?.templates || [];
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-extrabold text-[#14213D]">Notification Templates</h2>
        <DataTable
          data={templates}
          columns={[
            { key: 'templateKey', label: 'Key', render: (t) => <span className="font-bold">{t.templateKey}</span> },
            { key: 'channel', label: 'Channel', render: (t) => <Badge variant="blue">{t.channel}</Badge> },
            { key: 'subject', label: 'Subject' },
            { key: 'isActive', label: 'Status', render: (t) => <Badge variant={t.isActive ? 'success' : 'default'}>{t.isActive ? 'Active' : 'Paused'}</Badge> },
          ]}
        />
      </div>
    );
  }

  // CMS Pages
  const pages = cmsRes?.data?.pages || [];
  const savePage = async (e) => {
    e.preventDefault();
    await adminApi.updateCmsPage(cmsPageEdit.id, { title: cmsPageEdit.title, content: cmsPageEdit.content });
    toast.success('CMS page saved');
    setCmsPageEdit(null);
    refetchCms();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-extrabold text-[#14213D]">Website CMS & Legal Pages</h2>
      <DataTable
        data={pages}
        columns={[
          { key: 'title', label: 'Page Title', render: (p) => <strong>{p.title}</strong> },
          { key: 'slug', label: 'Slug' },
          { key: 'pageType', label: 'Type', render: (p) => <Badge variant="default">{p.pageType}</Badge> },
          { key: 'edit', label: 'Action', render: (p) => <Button size="sm" variant="outline" onClick={() => setCmsPageEdit(p)}>Edit Content</Button> },
        ]}
      />
      <Modal open={Boolean(cmsPageEdit)} onClose={() => setCmsPageEdit(null)} title={`Edit CMS Page: ${cmsPageEdit?.slug}`} maxWidth="max-w-3xl">
        {cmsPageEdit && (
          <form onSubmit={savePage} className="space-y-4">
            <Input label="Title" value={cmsPageEdit.title} onChange={(e) => setCmsPageEdit({ ...cmsPageEdit, title: e.target.value })} />
            <Textarea label="HTML Content" rows={10} value={cmsPageEdit.content} onChange={(e) => setCmsPageEdit({ ...cmsPageEdit, content: e.target.value })} />
            <Button type="submit" variant="primary">Save & Publish</Button>
          </form>
        )}
      </Modal>
    </div>
  );
}

export function AdminSettingsPage() {
  const toast = useToast();
  const { data, isLoading, refetch } = useQuery({ queryKey: ['admin-settings'], queryFn: adminApi.getSettings });
  const [edits, setEdits] = useState({});

  if (isLoading) return <LoadingSkeleton count={3} type="table" />;

  const settings = data?.data?.settings || [];
  const status = data?.data?.integrationsStatus || {};

  const handleSave = async () => {
    const payload = Object.entries(edits).map(([settingKey, settingValue]) => ({ settingKey, settingValue }));
    await adminApi.updateSettings(payload);
    toast.success('Platform settings updated');
    setEdits({});
    refetch();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-[#14213D]">Platform & Integration Settings</h2>
          <p className="text-xs text-[#64748B]">Secrets stay securely in environment variables; configure business/GST rules here.</p>
        </div>
        {Object.keys(edits).length > 0 && (
          <Button variant="primary" onClick={handleSave}>Save Modified Settings</Button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <span className="text-xs text-[#64748B] block">Razorpay Gateway</span>
          <Badge variant={status.razorpayConfigured ? 'success' : 'warning'} className="mt-2">
            {status.razorpayConfigured ? 'Configured (.env)' : 'Awaiting .env Keys'}
          </Badge>
        </Card>
        <Card className="p-4">
          <span className="text-xs text-[#64748B] block">SMTP Email</span>
          <Badge variant={status.smtpConfigured ? 'success' : 'warning'} className="mt-2">
            {status.smtpConfigured ? 'Configured' : 'Console Fallback'}
          </Badge>
        </Card>
        <Card className="p-4">
          <span className="text-xs text-[#64748B] block">Storage Adapter</span>
          <Badge variant="blue" className="mt-2">{status.storageDriver?.toUpperCase()} ({status.s3Configured ? 'S3 Ready' : 'Protected Local'})</Badge>
        </Card>
        <Card className="p-4">
          <span className="text-xs text-[#64748B] block">WhatsApp Cloud API</span>
          <Badge variant={status.whatsappEnabled ? 'success' : 'default'} className="mt-2">
            {status.whatsappEnabled ? 'Enabled' : 'Disabled'}
          </Badge>
        </Card>
      </div>

      <Card className="p-6 space-y-4">
        {settings.map((s) => (
          <div key={s.settingKey} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center border-b border-[#E2E8F0] pb-3 last:border-0">
            <div className="md:col-span-5">
              <p className="text-sm font-bold text-[#14213D]">{s.settingKey}</p>
              <p className="text-xs text-[#64748B]">{s.description}</p>
            </div>
            <div className="md:col-span-7">
              <Input
                value={edits[s.settingKey] !== undefined ? edits[s.settingKey] : s.settingValue || ''}
                onChange={(e) => setEdits({ ...edits, [s.settingKey]: e.target.value })}
              />
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}
