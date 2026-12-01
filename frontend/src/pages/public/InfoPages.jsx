import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Mail, Phone, MapPin, MessageSquare, ShieldCheck, ShieldX, ChevronDown } from 'lucide-react';
import { publicApi } from '../../services/marketplaceApi';
import { useToast } from '../../context/ToastContext';
import { Badge, Button, Card, Input, Textarea } from '../../components/ui/primitives';
import { SearchInput, LoadingSkeleton } from '../../components/shared/DataFeedback';

export function AboutPage() {
  const { data, isLoading } = useQuery({ queryKey: ['page', 'about-us'], queryFn: () => publicApi.getPage('about-us') });
  const page = data?.data;
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 space-y-6">
      <Badge variant="blue">TechXSolutions Academy</Badge>
      <h1 className="text-3xl font-extrabold text-[#14213D]">{page?.title || 'About TechX ProjectHub'}</h1>
      {isLoading ? (
        <LoadingSkeleton count={1} type="table" />
      ) : (
        <Card className="p-8 prose-cms" dangerouslySetInnerHTML={{ __html: page?.content || '' }} />
      )}
      <Card className="p-6 bg-[#14213D] text-white flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold">Ready to explore our project catalog?</h3>
          <p className="text-xs text-slate-300 mt-1">Browse 20+ software projects across 17 languages.</p>
        </div>
        <Link to="/projects">
          <Button variant="primary">Explore Projects</Button>
        </Link>
      </Card>
    </div>
  );
}

export function ContactPage() {
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', mobile: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await publicApi.submitContact(form);
      toast.success('Inquiry sent!', 'Our Ahmedabad support team will reply shortly.');
      setForm({ name: '', email: '', mobile: '', subject: '', message: '' });
    } catch (err) {
      toast.error('Failed to send message', err.response?.data?.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-[#14213D]">Contact TechX ProjectHub</h1>
        <p className="text-sm text-[#64748B] mt-1">Questions about a project, custom consultation, or college group inquiry? Reach out below.</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <Card className="p-6 space-y-4">
            <h3 className="text-base font-bold text-[#14213D]">TechXSolutions Academy</h3>
            <div className="space-y-3 text-sm text-[#475569]">
              <p className="flex items-start gap-3"><MapPin className="h-4 w-4 text-[#2563EB] shrink-0 mt-1" /> 402, TechX Tower, SG Highway, Ahmedabad, Gujarat 380054, India</p>
              <p className="flex items-center gap-3"><Mail className="h-4 w-4 text-[#2563EB]" /> support@techxprojecthub.in</p>
              <p className="flex items-center gap-3"><Phone className="h-4 w-4 text-[#2563EB]" /> +91 98250 12345</p>
              <p className="flex items-center gap-3"><MessageSquare className="h-4 w-4 text-[#16A34A]" /> WhatsApp Support: +91 98250 12345 (10 AM – 7 PM IST)</p>
            </div>
          </Card>
        </div>
        <div className="lg:col-span-7">
          <Card className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Your Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                <Input label="Email Address" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Mobile Number" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
                <Input label="Subject" required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
              </div>
              <Textarea label="Message" required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
              <Button type="submit" variant="primary" disabled={sending}>
                {sending ? 'Sending...' : 'Send Message'}
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}

export function FaqPage() {
  const [search, setSearch] = useState('');
  const [openIdx, setOpenIdx] = useState(0);
  const { data } = useQuery({ queryKey: ['faqs'], queryFn: publicApi.getFaqs });
  const faqs = (data?.data || []).filter(
    (f) =>
      f.question.toLowerCase().includes(search.toLowerCase()) ||
      f.answer.toLowerCase().includes(search.toLowerCase()) ||
      f.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-[#14213D]">Frequently Asked Questions</h1>
        <p className="text-sm text-[#64748B] mt-1">Search answers about purchases, source code, downloads, Razorpay, refunds, and certificates.</p>
      </div>
      <SearchInput value={search} onChange={setSearch} placeholder="Search FAQs (e.g. Razorpay, refund, certificate, PPT)..." />
      <div className="space-y-3">
        {faqs.map((item, idx) => (
          <Card key={idx} className="overflow-hidden">
            <button onClick={() => setOpenIdx(openIdx === idx ? -1 : idx)} className="w-full px-5 py-4 flex items-center justify-between text-left">
              <div>
                <span className="text-[11px] font-bold uppercase text-[#7C3AED]">{item.category}</span>
                <p className="text-sm font-bold text-[#14213D]">{item.question}</p>
              </div>
              <ChevronDown className={`h-4 w-4 text-[#64748B] transition-transform ${openIdx === idx ? 'rotate-180' : ''}`} />
            </button>
            {openIdx === idx && (
              <div className="px-5 pb-4 text-sm text-[#475569] border-t border-[#E2E8F0] pt-3">{item.answer}</div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}

export function LegalPage() {
  const { slug } = useParams();
  const { data, isLoading } = useQuery({ queryKey: ['legal', slug], queryFn: () => publicApi.getPage(slug) });
  const page = data?.data;
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 space-y-6">
      <Badge variant="default">Legal & Compliance</Badge>
      <h1 className="text-3xl font-extrabold text-[#14213D]">{page?.title || 'Policy'}</h1>
      {isLoading ? (
        <LoadingSkeleton count={1} type="table" />
      ) : (
        <Card className="p-8 prose-cms" dangerouslySetInnerHTML={{ __html: page?.content || '<p>Policy unavailable.</p>' }} />
      )}
    </div>
  );
}

export function VerifyCertificatePage() {
  const { certificateCode: paramCode } = useParams();
  const [code, setCode] = useState(paramCode || '');
  const [lookupCode, setLookupCode] = useState(paramCode || '');

  const { data, isFetching, isError, error } = useQuery({
    queryKey: ['verify-cert', lookupCode],
    queryFn: () => publicApi.verifyCertificate(lookupCode),
    enabled: Boolean(lookupCode),
    retry: false,
  });

  const handleVerify = (e) => {
    e.preventDefault();
    if (code.trim()) setLookupCode(code.trim().toUpperCase());
  };

  const cert = data?.data;

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 space-y-6">
      <div className="text-center">
        <Badge variant="blue" className="mb-2">Public Verification Registry</Badge>
        <h1 className="text-3xl font-extrabold text-[#14213D]">Verify Service Certificate</h1>
        <p className="text-sm text-[#64748B] mt-1">Enter a TechXSolutions Academy certificate code (e.g. TXPH-CERT-2026-0001).</p>
      </div>

      <Card className="p-6">
        <form onSubmit={handleVerify} className="flex flex-col sm:flex-row gap-3">
          <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="TXPH-CERT-2026-0001" required />
          <Button type="submit" variant="navy" disabled={isFetching} className="shrink-0">
            {isFetching ? 'Verifying...' : 'Verify'}
          </Button>
        </form>
      </Card>

      {isError && (
        <Card className="p-6 border-[#FECACA] bg-[#FEF2F2] text-center">
          <ShieldX className="h-10 w-10 text-[#DC2626] mx-auto mb-2" />
          <p className="font-bold text-[#991B1B]">Certificate Not Found</p>
          <p className="text-xs text-[#B91C1C] mt-1">{error?.response?.data?.message || 'No matching record exists.'}</p>
        </Card>
      )}

      {cert && (
        <Card className={`p-6 space-y-4 ${cert.isValid ? 'border-[#BBF7D0]' : 'border-[#FECACA]'}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              {cert.isValid ? (
                <ShieldCheck className="h-8 w-8 text-[#16A34A]" />
              ) : (
                <ShieldX className="h-8 w-8 text-[#DC2626]" />
              )}
              <div>
                <h2 className="text-lg font-bold text-[#14213D]">{cert.certificateCode}</h2>
                <Badge variant={cert.isValid ? 'success' : 'danger'}>{cert.status}</Badge>
              </div>
            </div>
            <span className="text-xs text-[#64748B]">Issued: {cert.issueDate}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm pt-2 border-t border-[#E2E8F0]">
            <div><span className="text-xs text-[#64748B] block">Student Name</span><strong>{cert.studentName}</strong></div>
            <div><span className="text-xs text-[#64748B] block">Project</span><strong>{cert.projectName}</strong></div>
            <div><span className="text-xs text-[#64748B] block">Service Completed</span><strong>{cert.serviceCompleted}</strong></div>
            <div><span className="text-xs text-[#64748B] block">Issued By</span><strong>{cert.companyName}</strong></div>
          </div>

          <p className="text-xs text-[#64748B] bg-[#F8FAFC] p-3 rounded-xl border border-[#E2E8F0]">
            {cert.disclaimerText}
          </p>
        </Card>
      )}
    </div>
  );
}
