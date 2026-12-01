import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Calendar, Clock, CheckCircle2 } from 'lucide-react';
import { publicApi } from '../../services/marketplaceApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatINR } from '../../lib/utils';
import { Button, Card, Input, Select, Textarea, Badge } from '../../components/ui/primitives';

export default function ConsultationBookingPage() {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const toast = useToast();

  const { data: langsRes } = useQuery({ queryKey: ['languages'], queryFn: publicApi.getLanguages });
  const { data: projRes } = useQuery({ queryKey: ['all-projects-mini'], queryFn: () => publicApi.getProjects({ limit: 50 }) });
  const { data: slotsRes, refetch: refetchSlots } = useQuery({
    queryKey: ['consultation-slots'],
    queryFn: () => publicApi.getConsultationSlots(),
  });

  const [form, setForm] = useState({
    visitorName: user?.fullName || '',
    visitorEmail: user?.email || '',
    visitorMobile: user?.mobile || '',
    collegeName: user?.studentProfile?.collegeName || '',
    course: user?.studentProfile?.course || '',
    projectId: searchParams.get('projectId') || '',
    languageId: searchParams.get('languageId') || '',
    slotId: '',
    consultationType: 'PROJECT_EXPLANATION',
    preferredDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    preferredTime: '10:30 - 11:15 IST',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [createdBooking, setCreatedBooking] = useState(null);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        visitorName: prev.visitorName || user.fullName,
        visitorEmail: prev.visitorEmail || user.email,
        visitorMobile: prev.visitorMobile || user.mobile || '',
        collegeName: prev.collegeName || user.studentProfile?.collegeName || '',
        course: prev.course || user.studentProfile?.course || '',
      }));
    }
  }, [user]);

  const slots = slotsRes?.data || [];
  const languages = langsRes?.data || [];
  const projects = projRes?.data || [];

  const handleSelectSlot = (slot) => {
    setForm((prev) => ({
      ...prev,
      slotId: String(slot.id),
      preferredDate: slot.slotDate,
      preferredTime: `${slot.startTime.slice(0, 5)} - ${slot.endTime.slice(0, 5)} IST`,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        projectId: form.projectId ? Number(form.projectId) : null,
        languageId: form.languageId ? Number(form.languageId) : null,
        slotId: form.slotId ? Number(form.slotId) : null,
      };
      const res = await publicApi.bookConsultation(payload);
      setCreatedBooking(res.data);
      toast.success('Consultation booked!', `Reference Code: ${res.data.bookingCode}`);
      refetchSlots();
    } catch (err) {
      toast.error('Booking failed', err.response?.data?.message || 'Check your inputs and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <Badge variant="violet" className="mb-2">Optional Technical Guidance</Badge>
        <h1 className="text-3xl font-extrabold text-[#14213D]">Book a Project Consultation</h1>
        <p className="text-sm text-[#64748B] mt-1">
          Schedule a 1-on-1 session with a TechXSolutions Academy engineer for project explanation, code walkthrough, setup help, or viva prep.
        </p>
      </div>

      {createdBooking ? (
        <Card className="p-8 max-w-2xl mx-auto text-center space-y-4">
          <CheckCircle2 className="h-12 w-12 text-[#16A34A] mx-auto" />
          <h2 className="text-2xl font-bold text-[#14213D]">Consultation Request Recorded</h2>
          <p className="text-sm text-[#475569]">
            Booking Code: <span className="font-bold text-[#14213D]">{createdBooking.bookingCode}</span> • Date:{' '}
            <strong>{createdBooking.preferredDate}</strong> ({createdBooking.preferredTime})
          </p>
          <p className="text-xs text-[#64748B]">
            Charge: {formatINR(createdBooking.chargeAmount)} ({createdBooking.billingMode}) • Status: {createdBooking.status}
          </p>
          <Button variant="primary" onClick={() => setCreatedBooking(null)}>Book Another Session</Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7">
            <Card className="p-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Full Name"
                    required
                    value={form.visitorName}
                    onChange={(e) => setForm({ ...form, visitorName: e.target.value })}
                  />
                  <Input
                    label="Email Address"
                    type="email"
                    required
                    value={form.visitorEmail}
                    onChange={(e) => setForm({ ...form, visitorEmail: e.target.value })}
                  />
                  <Input
                    label="Mobile / WhatsApp"
                    required
                    value={form.visitorMobile}
                    onChange={(e) => setForm({ ...form, visitorMobile: e.target.value })}
                  />
                  <Input
                    label="College Name"
                    value={form.collegeName}
                    onChange={(e) => setForm({ ...form, collegeName: e.target.value })}
                  />
                  <Input
                    label="Course (e.g. BCA, MCA, B.Tech)"
                    value={form.course}
                    onChange={(e) => setForm({ ...form, course: e.target.value })}
                  />
                  <Select
                    label="Consultation Type"
                    value={form.consultationType}
                    onChange={(e) => setForm({ ...form, consultationType: e.target.value })}
                  >
                    <option value="PROJECT_EXPLANATION">Project explanation</option>
                    <option value="SOURCE_CODE_WALKTHROUGH">Source code walkthrough</option>
                    <option value="PROJECT_INSTALLATION">Project installation</option>
                    <option value="DATABASE_EXPLANATION">Database explanation</option>
                    <option value="TECHNICAL_ISSUE_ASSISTANCE">Technical issue assistance</option>
                    <option value="CUSTOMIZATION_GUIDANCE">Customization guidance</option>
                    <option value="VIVA_PREPARATION">Project presentation & viva preparation</option>
                  </Select>
                  <Select
                    label="Project (Optional)"
                    value={form.projectId}
                    onChange={(e) => setForm({ ...form, projectId: e.target.value })}
                  >
                    <option value="">General / Undecided</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>{p.title}</option>
                    ))}
                  </Select>
                  <Select
                    label="Programming Language"
                    value={form.languageId}
                    onChange={(e) => setForm({ ...form, languageId: e.target.value })}
                  >
                    <option value="">Select Language</option>
                    {languages.map((l) => (
                      <option key={l.id} value={l.id}>{l.name}</option>
                    ))}
                  </Select>
                  <Input
                    label="Preferred Date"
                    type="date"
                    required
                    value={form.preferredDate}
                    onChange={(e) => setForm({ ...form, preferredDate: e.target.value, slotId: '' })}
                  />
                  <Input
                    label="Preferred Time (IST)"
                    required
                    value={form.preferredTime}
                    onChange={(e) => setForm({ ...form, preferredTime: e.target.value, slotId: '' })}
                  />
                </div>

                <Textarea
                  label="Message / Questions"
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Share your college requirements or specific modules you want explained..."
                />

                <Button type="submit" variant="primary" size="lg" className="w-full" disabled={submitting}>
                  {submitting ? 'Booking Consultation...' : 'Confirm Consultation Booking'}
                </Button>
              </form>
            </Card>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <Card className="p-5">
              <h3 className="text-base font-bold text-[#14213D] mb-1">Available Admin-Configured Slots</h3>
              <p className="text-xs text-[#64748B] mb-4">Click a slot below to lock it directly (prevents double booking).</p>
              <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
                {slots.slice(0, 12).map((slot) => {
                  const isSelected = String(slot.id) === String(form.slotId);
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => handleSelectSlot(slot)}
                      className={`w-full text-left rounded-xl border p-3.5 transition-all flex items-center justify-between ${
                        isSelected ? 'border-[#2563EB] bg-[#EFF6FF]' : 'border-[#E2E8F0] hover:border-[#2563EB]'
                      }`}
                    >
                      <div>
                        <p className="text-xs font-bold text-[#14213D] flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-[#2563EB]" /> {slot.slotDate}
                        </p>
                        <p className="text-xs text-[#475569] mt-0.5 flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5" /> {slot.startTime.slice(0, 5)} – {slot.endTime.slice(0, 5)} IST ({slot.durationMinutes} min)
                        </p>
                      </div>
                      <Badge variant={isSelected ? 'blue' : 'default'}>{formatINR(slot.consultationFee)}</Badge>
                    </button>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
