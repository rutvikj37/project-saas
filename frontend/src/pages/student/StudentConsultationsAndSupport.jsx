import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Video, Calendar, MessageSquare, Plus, Send } from 'lucide-react';
import { studentApi } from '../../services/marketplaceApi';
import { useToast } from '../../context/ToastContext';
import { formatDateIST, formatINR } from '../../lib/utils';
import { Badge, Button, Card, Input, Select, Textarea } from '../../components/ui/primitives';
import { Modal } from '../../components/ui/overlays';
import { EmptyState, LoadingSkeleton, FileUploader } from '../../components/shared/DataFeedback';

export function StudentConsultationsPage() {
  const toast = useToast();
  const { data, isLoading, refetch } = useQuery({ queryKey: ['student-consultations'], queryFn: studentApi.getConsultations });
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [nextDate, setNextDate] = useState('');
  const [nextTime, setNextTime] = useState('');
  const [feedbackTarget, setFeedbackTarget] = useState(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [rating, setRating] = useState('5');

  if (isLoading) return <LoadingSkeleton count={3} />;
  const rows = data?.data || [];

  const handleCancel = async (id) => {
    try {
      await studentApi.cancelConsultation(id);
      toast.success('Consultation cancelled');
      refetch();
    } catch (err) {
      toast.error('Cannot cancel', err.response?.data?.message);
    }
  };

  const handleReschedule = async (e) => {
    e.preventDefault();
    try {
      await studentApi.rescheduleConsultation(rescheduleTarget.id, { preferredDate: nextDate, preferredTime: nextTime });
      toast.success('Consultation rescheduled');
      setRescheduleTarget(null);
      refetch();
    } catch (err) {
      toast.error('Reschedule failed', err.response?.data?.message);
    }
  };

  const handleFeedback = async (e) => {
    e.preventDefault();
    try {
      await studentApi.submitFeedback(feedbackTarget.id, { feedback: feedbackText, rating: Number(rating) });
      toast.success('Feedback submitted');
      setFeedbackTarget(null);
      setFeedbackText('');
      refetch();
    } catch (err) {
      toast.error('Failed', err.response?.data?.message);
    }
  };

  const statusColor = (s) => {
    if (s === 'COMPLETED' || s === 'CONFIRMED') return 'success';
    if (s === 'CANCELLED' || s === 'REJECTED') return 'danger';
    if (s === 'ASSIGNED' || s === 'RESCHEDULED') return 'blue';
    return 'warning';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#14213D]">My Consultations</h2>
          <p className="text-xs text-[#64748B]">Track project explanation sessions, meeting links, reschedules, and feedback</p>
        </div>
        <Link to="/consultations/book"><Button variant="primary" size="sm"><Plus className="h-4 w-4" /> Book Consultation</Button></Link>
      </div>

      {!rows.length ? (
        <EmptyState
          title="No consultations booked yet"
          description="Book an optional consultation for project explanation, setup guidance, or viva prep."
          action={<Link to="/consultations/book"><Button size="sm">Book Now</Button></Link>}
        />
      ) : (
        <div className="space-y-4">
          {rows.map((c) => (
            <Card key={c.id} className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-[#14213D]">{c.bookingCode}</span>
                  <Badge variant={statusColor(c.status)}>{c.status}</Badge>
                  <Badge variant="default">{c.billingMode}</Badge>
                  {Number(c.chargeAmount) > 0 && <Badge variant="blue">{formatINR(c.chargeAmount)}</Badge>}
                </div>
                <p className="text-sm font-semibold text-[#0F172A]">
                  {c.consultationType.replace(/_/g, ' ')} {c.project ? `• ${c.project.title}` : ''}
                </p>
                <p className="text-xs text-[#64748B] flex items-center gap-2">
                  <Calendar className="h-3.5 w-3.5" /> {c.preferredDate} • {c.preferredTime} ({c.durationMinutes} min)
                </p>
                {c.meetingUrl && (
                  <a href={c.meetingUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline pt-1">
                    <Video className="h-3.5 w-3.5" /> Join Meeting Link
                  </a>
                )}
              </div>

              <div className="flex flex-wrap gap-2 shrink-0">
                {!['COMPLETED', 'CANCELLED', 'REJECTED'].includes(c.status) && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setRescheduleTarget(c);
                        setNextDate(c.preferredDate);
                        setNextTime(c.preferredTime);
                      }}
                    >
                      Reschedule
                    </Button>
                    <Button size="sm" variant="ghost" className="text-[#DC2626]" onClick={() => handleCancel(c.id)}>
                      Cancel
                    </Button>
                  </>
                )}
                {c.status === 'COMPLETED' && !c.studentFeedback && (
                  <Button size="sm" variant="violet" onClick={() => setFeedbackTarget(c)}>
                    Leave Feedback
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={Boolean(rescheduleTarget)} onClose={() => setRescheduleTarget(null)} title="Reschedule Consultation" maxWidth="max-w-md">
        <form onSubmit={handleReschedule} className="space-y-4">
          <Input label="New Date" type="date" required value={nextDate} onChange={(e) => setNextDate(e.target.value)} />
          <Input label="New Time (IST)" required value={nextTime} onChange={(e) => setNextTime(e.target.value)} />
          <Button type="submit" variant="primary" className="w-full">Confirm Reschedule</Button>
        </form>
      </Modal>

      <Modal open={Boolean(feedbackTarget)} onClose={() => setFeedbackTarget(null)} title="Consultation Feedback" maxWidth="max-w-md">
        <form onSubmit={handleFeedback} className="space-y-4">
          <Select label="Rating" value={rating} onChange={(e) => setRating(e.target.value)}>
            <option value="5">5 - Excellent</option>
            <option value="4">4 - Good</option>
            <option value="3">3 - Average</option>
            <option value="2">2 - Needs Improvement</option>
            <option value="1">1 - Poor</option>
          </Select>
          <Textarea label="Your Feedback" required value={feedbackText} onChange={(e) => setFeedbackText(e.target.value)} />
          <Button type="submit" variant="primary" className="w-full">Submit Feedback</Button>
        </form>
      </Modal>
    </div>
  );
}

export function StudentSupportPage() {
  const toast = useToast();
  const { data, isLoading, refetch } = useQuery({ queryKey: ['student-support'], queryFn: studentApi.getSupportTickets });
  const { data: purchasesRes } = useQuery({ queryKey: ['student-purchases'], queryFn: studentApi.getPurchases });

  const [createOpen, setCreateOpen] = useState(false);
  const [activeTicket, setActiveTicket] = useState(null);
  const [form, setForm] = useState({ subject: '', projectId: '', category: 'INSTALLATION', description: '', priority: 'MEDIUM' });
  const [attachment, setAttachment] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [replyFile, setReplyFile] = useState(null);

  if (isLoading) return <LoadingSkeleton count={3} />;
  const tickets = data?.data || [];
  const purchases = purchasesRes?.data || [];

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v) fd.append(k, v);
      });
      if (attachment) fd.append('attachment', attachment);
      await studentApi.createSupportTicket(fd);
      toast.success('Support ticket created');
      setCreateOpen(false);
      setForm({ subject: '', projectId: '', category: 'INSTALLATION', description: '', priority: 'MEDIUM' });
      setAttachment(null);
      refetch();
    } catch (err) {
      toast.error('Failed to create ticket', err.response?.data?.message);
    }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !activeTicket) return;
    try {
      const fd = new FormData();
      fd.append('message', replyText);
      if (replyFile) fd.append('attachment', replyFile);
      await studentApi.replySupportTicket(activeTicket.id, fd);
      toast.success('Reply sent');
      setReplyText('');
      setReplyFile(null);
      const updated = await refetch();
      const fresh = updated.data?.data?.find((t) => t.id === activeTicket.id);
      if (fresh) setActiveTicket(fresh);
    } catch (err) {
      toast.error('Reply failed', err.response?.data?.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#14213D]">Support Tickets</h2>
          <p className="text-xs text-[#64748B]">Raise requests for downloads, setup, documentation, PPT, or payments</p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" /> New Ticket
        </Button>
      </div>

      {!tickets.length ? (
        <EmptyState title="No support tickets" description="Need help with installation or downloads? Create a support ticket." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-3">
            {tickets.map((t) => (
              <Card
                key={t.id}
                onClick={() => setActiveTicket(t)}
                className={`p-4 cursor-pointer transition-all ${activeTicket?.id === t.id ? 'border-2 border-[#2563EB]' : 'hover:border-[#2563EB]'}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#64748B]">{t.ticketNumber}</span>
                  <Badge variant={t.status === 'RESOLVED' || t.status === 'CLOSED' ? 'success' : 'blue'}>{t.status}</Badge>
                </div>
                <h4 className="text-sm font-bold text-[#14213D] mt-1">{t.subject}</h4>
                <p className="text-xs text-[#64748B] mt-1">{t.category} • {formatDateIST(t.createdAt)}</p>
              </Card>
            ))}
          </div>

          <div className="lg:col-span-7">
            {activeTicket ? (
              <Card className="p-5 flex flex-col h-[540px]">
                <div className="border-b border-[#E2E8F0] pb-3 mb-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-[#14213D]">{activeTicket.subject}</h3>
                    <Badge variant="blue">{activeTicket.status}</Badge>
                  </div>
                  <p className="text-xs text-[#64748B] mt-0.5">{activeTicket.ticketNumber} • {activeTicket.category}</p>
                </div>

                <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                  {(activeTicket.messages || []).map((m) => (
                    <div
                      key={m.id}
                      className={`rounded-xl p-3.5 text-xs ${
                        m.senderRole === 'STUDENT' ? 'bg-[#EFF6FF] ml-6' : 'bg-[#F8FAFC] border border-[#E2E8F0] mr-6'
                      }`}
                    >
                      <div className="flex justify-between font-bold text-[#14213D] mb-1">
                        <span>{m.sender?.fullName || m.senderRole}</span>
                        <span className="font-normal text-[#64748B]">{formatDateIST(m.createdAt, true)}</span>
                      </div>
                      <p className="text-[#334155] whitespace-pre-line">{m.message}</p>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleReply} className="pt-3 mt-3 border-t border-[#E2E8F0] space-y-2.5">
                  <Textarea rows={2} placeholder="Write a reply..." value={replyText} onChange={(e) => setReplyText(e.target.value)} required />
                  <div className="flex items-center justify-between gap-3">
                    <input type="file" onChange={(e) => setReplyFile(e.target.files?.[0] || null)} className="text-xs text-[#64748B]" />
                    <Button type="submit" size="sm" variant="primary"><Send className="h-3.5 w-3.5" /> Reply</Button>
                  </div>
                </form>
              </Card>
            ) : (
              <EmptyState icon={MessageSquare} title="Select a ticket" description="Click a support ticket on the left to view conversation messages." />
            )}
          </div>
        </div>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Support Request">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input label="Subject" required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              <option value="PAYMENT">Payment</option>
              <option value="PROJECT_DOWNLOAD">Project Download</option>
              <option value="SOURCE_CODE">Source Code</option>
              <option value="DOCUMENTATION">Documentation</option>
              <option value="PPT">PPT</option>
              <option value="INSTALLATION">Installation</option>
              <option value="CONSULTATION">Consultation</option>
              <option value="OTHER">Other</option>
            </Select>
            <Select label="Related Project (Optional)" value={form.projectId} onChange={(e) => setForm({ ...form, projectId: e.target.value })}>
              <option value="">None</option>
              {purchases.map((p) => (
                <option key={p.project.id} value={p.project.id}>{p.project.title}</option>
              ))}
            </Select>
          </div>
          <Textarea label="Description" required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <FileUploader label="Attachment (Optional)" selectedFile={attachment} onFileSelect={setAttachment} />
          <Button type="submit" variant="primary" className="w-full">Submit Support Ticket</Button>
        </form>
      </Modal>
    </div>
  );
}
