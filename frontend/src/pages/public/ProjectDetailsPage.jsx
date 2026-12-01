import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Heart,
  Layers,
  Check,
  X,
  Database,
  Cpu,
  FileText,
  Presentation,
  Code2,
  CalendarClock,
  ShieldAlert,
  GitCompare,
} from 'lucide-react';
import { publicApi, studentApi, paymentApi } from '../../services/marketplaceApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatINR, formatBytes, getApiOrigin } from '../../lib/utils';
import { Badge, Button, Card, Input, Tabs } from '../../components/ui/primitives';
import { Modal } from '../../components/ui/overlays';
import { ImageGallery, VideoPlayer, PricingCard, DocumentPreview } from '../../components/shared/MediaAndCards';
import { LoadingSkeleton, ErrorState } from '../../components/shared/DataFeedback';

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function ProjectDetailsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();
  const origin = getApiOrigin();

  const [activeTab, setActiveTab] = useState('overview');
  const [compareOpen, setCompareOpen] = useState(false);
  const [checkoutPkg, setCheckoutPkg] = useState(null);
  const [couponCode, setCouponCode] = useState('');
  const [billingState, setBillingState] = useState('Gujarat');
  const [busyBuy, setBusyBuy] = useState(false);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['project', slug],
    queryFn: () => publicApi.getProjectBySlug(slug),
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12">
        <LoadingSkeleton count={3} />
      </div>
    );
  }
  if (isError || !data?.data) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <ErrorState message="Project not found or unavailable." onRetry={refetch} />
      </div>
    );
  }

  const project = data.data;
  const packages = project.packages || [];
  const primaryVideo = project.videos?.[0];

  const handleToggleWishlist = async () => {
    if (!user) {
      toast.info('Sign in required', 'Please login as a student to save projects to your wishlist.');
      navigate('/login');
      return;
    }
    try {
      const res = await studentApi.toggleWishlist(project.id);
      toast.success(res.data.inWishlist ? 'Added to wishlist' : 'Removed from wishlist');
    } catch (err) {
      toast.error('Wishlist update failed', err.response?.data?.message);
    }
  };

  const handleAddToCart = async (pkg) => {
    if (!user) {
      toast.info('Sign in required', 'Please login as a student to add packages to cart.');
      navigate('/login');
      return;
    }
    try {
      await studentApi.addToCart({ projectId: project.id, packageId: pkg.id });
      toast.success('Added to cart', `${project.title} (${pkg.name}) saved.`);
    } catch (err) {
      toast.error('Could not add to cart', err.response?.data?.message);
    }
  };

  const handleStartBuy = (pkg) => {
    if (!user) {
      toast.info('Login to continue checkout', 'Create a free student account or sign in to buy.');
      navigate('/login');
      return;
    }
    setCheckoutPkg(pkg);
  };

  const handleConfirmOrderAndPay = async () => {
    if (!checkoutPkg) return;
    setBusyBuy(true);
    try {
      const res = await paymentApi.createOrder({
        projectId: project.id,
        packageId: checkoutPkg.id,
        couponCode: couponCode.trim() || undefined,
        billingState,
      });

      const { order, razorpay } = res.data;

      if (!razorpay.configured) {
        toast.info(
          'Razorpay Credentials Not Configured',
          `Pending order ${order.orderNumber} (₹${order.totalAmount}) created in database. Configure RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET in backend/.env to launch live Razorpay checkout.`
        );
        setCheckoutPkg(null);
        navigate('/student/orders');
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded) {
        toast.error('Razorpay SDK failed to load', 'Check internet connectivity.');
        return;
      }

      const rzp = new window.Razorpay({
        key: razorpay.keyId,
        amount: razorpay.amountPaise,
        currency: razorpay.currency,
        name: 'TechX ProjectHub',
        description: `${project.title} (${checkoutPkg.name})`,
        order_id: razorpay.razorpayOrderId,
        prefill: {
          name: user.fullName,
          email: user.email,
          contact: user.mobile || '',
        },
        handler: async (response) => {
          try {
            await paymentApi.verifyPayment({
              orderId: order.id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            toast.success('Payment verified!', 'Your project deliverables are now unlocked in My Downloads.');
            setCheckoutPkg(null);
            navigate('/student/downloads');
          } catch (verifyErr) {
            toast.error('Payment verification failed', verifyErr.response?.data?.message);
          }
        },
        theme: { color: '#2563EB' },
      });
      rzp.open();
    } catch (err) {
      toast.error('Checkout failed', err.response?.data?.message || 'Unable to create order');
    } finally {
      setBusyBuy(false);
    }
  };

  const groupedTech = (project.technologies || []).reduce((acc, t) => {
    acc[t.layer] = acc[t.layer] || [];
    acc[t.layer].push(t.name);
    return acc;
  }, {});

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Breadcrumb & Header */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <Badge variant="navy">{project.projectCode}</Badge>
            {project.language && <Badge variant="blue">{project.language.name}</Badge>}
            {project.category && <Badge variant="default">{project.category.name}</Badge>}
            <Badge variant="violet">{project.projectType?.replace('_', ' ')}</Badge>
            <Badge variant="success">{project.difficulty}</Badge>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#14213D]">{project.title}</h1>
          <p className="mt-3 text-base text-[#475569] leading-relaxed">{project.shortDescription}</p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Button variant="outline" onClick={handleToggleWishlist}>
            <Heart className="h-4 w-4 text-[#DC2626]" /> Add to Wishlist
          </Button>
          <Button variant="outline" onClick={() => setCompareOpen(true)}>
            <GitCompare className="h-4 w-4 text-[#2563EB]" /> Compare Packages
          </Button>
          <Link to={`/consultations/book?projectId=${project.id}&languageId=${project.languageId}`}>
            <Button variant="violet">
              <CalendarClock className="h-4 w-4" /> Book Consultation
            </Button>
          </Link>
        </div>
      </div>

      {/* Media & Quick Specs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          <ImageGallery images={project.images || []} />
          {primaryVideo && <VideoPlayer video={primaryVideo} />}
        </div>

        <div className="lg:col-span-5 space-y-5">
          <Card className="p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#14213D]">Technology Stack</h2>
            <div className="space-y-3">
              {Object.entries(groupedTech).map(([layer, names]) => (
                <div key={layer}>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">{layer}</span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {names.map((n) => (
                      <Badge key={n} variant="default">{n}</Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6 space-y-3">
            <h2 className="text-lg font-bold text-[#14213D]">Included Deliverables</h2>
            <ul className="space-y-2">
              {(project.deliverablesSummary || []).map((d, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-[#334155]">
                  <Check className="h-4 w-4 text-[#16A34A] shrink-0" /> {d}
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-6 space-y-2.5">
            <h2 className="text-base font-bold text-[#14213D]">Files Manifest (Unlocked After Purchase)</h2>
            <div className="space-y-2">
              {(project.files || []).map((f) => (
                <div key={f.id} className="flex items-center justify-between rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2 text-xs">
                  <div>
                    <p className="font-semibold text-[#0F172A]">{f.fileName}</p>
                    <p className="text-[11px] text-[#64748B]">
                      {f.fileCategory.replace('_', ' ')} • v{f.version} • {formatBytes(f.fileSizeBytes)}
                    </p>
                  </div>
                  <Badge variant="blue">{f.minPackageTier}+</Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Three Configurable Packages */}
      <section className="pt-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <h2 className="text-2xl font-extrabold text-[#14213D]">Choose Your Project Package</h2>
            <p className="text-sm text-[#64748B] mt-1">
              Packages, features, session limits, and exclusions are configured specifically for this project.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setCompareOpen(true)}>
            <GitCompare className="h-4 w-4" /> Compare All 3 Packages
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {packages.map((pkg) => (
            <PricingCard
              key={pkg.id}
              pkg={pkg}
              onBuy={handleStartBuy}
              onAddToCart={handleAddToCart}
            />
          ))}
        </div>
      </section>

      {/* Detailed Documentation Tabs */}
      <section className="space-y-6">
        <Tabs
          activeTab={activeTab}
          onChange={setActiveTab}
          tabs={[
            { id: 'overview', label: 'Abstract & Problem Statement' },
            { id: 'modules', label: 'Modules & Features' },
            { id: 'architecture', label: 'Database, Architecture & ER' },
            { id: 'requirements', label: 'System & Setup Requirements' },
          ]}
        />

        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-6 space-y-3">
              <h3 className="text-lg font-bold text-[#14213D]">Project Abstract</h3>
              <p className="text-sm text-[#334155] leading-relaxed whitespace-pre-line">{project.abstract}</p>
              <h4 className="text-base font-bold text-[#14213D] pt-2">Full Description</h4>
              <p className="text-sm text-[#334155] leading-relaxed whitespace-pre-line">{project.fullDescription}</p>
            </Card>
            <Card className="p-6 space-y-4">
              <div>
                <h3 className="text-lg font-bold text-[#14213D]">Problem Statement</h3>
                <p className="text-sm text-[#334155] mt-2 leading-relaxed">{project.problemStatement}</p>
              </div>
              <div>
                <h4 className="text-base font-bold text-[#14213D]">Project Objectives</h4>
                <ul className="mt-2 space-y-2">
                  {(project.objectives || []).map((obj, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-[#334155]">
                      <Check className="h-4 w-4 text-[#2563EB] shrink-0 mt-0.5" /> {obj}
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
          </div>
        )}

        {activeTab === 'modules' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-6">
              <h3 className="text-lg font-bold text-[#14213D] mb-4 flex items-center gap-2">
                <Layers className="h-5 w-5 text-[#2563EB]" /> Project Modules
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(project.modules || []).map((mod, idx) => (
                  <div key={idx} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-sm font-semibold text-[#14213D]">
                    {idx + 1}. {mod}
                  </div>
                ))}
              </div>
            </Card>
            <Card className="p-6">
              <h3 className="text-lg font-bold text-[#14213D] mb-4 flex items-center gap-2">
                <Code2 className="h-5 w-5 text-[#7C3AED]" /> Key Functional Features
              </h3>
              <ul className="space-y-2.5">
                {(project.keyFeatures || []).map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-[#334155]">
                    <Check className="h-4 w-4 text-[#16A34A] shrink-0 mt-0.5" /> {feat}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        )}

        {activeTab === 'architecture' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <DocumentPreview title="Database Information" summary={project.databaseInfo} />
              <DocumentPreview title="System Architecture" summary={project.architectureSummary} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {project.architectureDiagramUrl && (
                <Card className="p-4">
                  <p className="text-xs font-bold uppercase text-[#64748B] mb-2">System Architecture Preview</p>
                  <img
                    src={project.architectureDiagramUrl.startsWith('/') ? `${origin}${project.architectureDiagramUrl}` : project.architectureDiagramUrl}
                    alt="System Architecture"
                    className="w-full rounded-xl border border-[#E2E8F0]"
                  />
                </Card>
              )}
              {project.erDiagramUrl && (
                <Card className="p-4">
                  <p className="text-xs font-bold uppercase text-[#64748B] mb-2">ER Diagram Preview</p>
                  <img
                    src={project.erDiagramUrl.startsWith('/') ? `${origin}${project.erDiagramUrl}` : project.erDiagramUrl}
                    alt="ER Diagram"
                    className="w-full rounded-xl border border-[#E2E8F0]"
                  />
                </Card>
              )}
            </div>
          </div>
        )}

        {activeTab === 'requirements' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <DocumentPreview title="Hardware & Software Requirements" summary={`${project.hardwareRequirements}\n\n${project.softwareRequirements}`} />
            <DocumentPreview title="Documentation & PPT Info" summary={`${project.documentationInfo}\n\n${project.pptInfo}`} />
            <DocumentPreview title="Source Code & Installation" summary={`${project.sourceCodeInfo}\n\n${project.installationRequirements}`} />
          </div>
        )}
      </section>

      {/* Compare Packages Modal */}
      <Modal open={compareOpen} onClose={() => setCompareOpen(false)} title="Compare Project Packages" maxWidth="max-w-4xl">
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]">
                <th className="p-3 text-left font-bold text-[#14213D]">Feature / Entitlement</th>
                {packages.map((p) => (
                  <th key={p.id} className="p-3 text-center font-bold text-[#14213D]">
                    {p.name}
                    <span className="block text-base text-[#2563EB]">{formatINR(p.discountPrice || p.price)}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              <tr>
                <td className="p-3 font-medium">Live Consultation Sessions</td>
                {packages.map((p) => (
                  <td key={p.id} className="p-3 text-center font-semibold">{p.includedConsultations}</td>
                ))}
              </tr>
              <tr>
                <td className="p-3 font-medium">Technical Support Window</td>
                {packages.map((p) => (
                  <td key={p.id} className="p-3 text-center">{p.supportDays} Days</td>
                ))}
              </tr>
              <tr>
                <td className="p-3 font-medium">Service Completion Certificate Eligible</td>
                {packages.map((p) => (
                  <td key={p.id} className="p-3 text-center">
                    {p.certificateEligible ? <Check className="h-4 w-4 text-[#16A34A] mx-auto" /> : <X className="h-4 w-4 text-[#94A3B8] mx-auto" />}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 font-medium">Source Code, SQL, Docs & PPT</td>
                {packages.map((p) => (
                  <td key={p.id} className="p-3 text-center">
                    <Check className="h-4 w-4 text-[#16A34A] mx-auto" />
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </Modal>

      {/* Checkout Modal */}
      <Modal
        open={Boolean(checkoutPkg)}
        onClose={() => setCheckoutPkg(null)}
        title="Checkout & Razorpay Order"
        subtitle={checkoutPkg ? `${project.title} — ${checkoutPkg.name}` : ''}
        maxWidth="max-w-lg"
      >
        {checkoutPkg && (
          <div className="space-y-4">
            <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Package Price</span>
                <span className="font-semibold">{formatINR(checkoutPkg.discountPrice || checkoutPkg.price)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Estimated GST (18%)</span>
                <span className="font-semibold">{formatINR(Number(checkoutPkg.discountPrice || checkoutPkg.price) * 0.18)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E2E8F0] text-base font-extrabold text-[#14213D]">
                <span>Estimated Total</span>
                <span>{formatINR(Number(checkoutPkg.discountPrice || checkoutPkg.price) * 1.18)}</span>
              </div>
            </div>

            <Input
              label="Coupon Code (Optional — try GUJARAT10 or WELCOME200)"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              placeholder="Enter coupon code"
            />

            <Input
              label="Billing State (for CGST/SGST vs IGST)"
              value={billingState}
              onChange={(e) => setBillingState(e.target.value)}
            />

            <div className="flex items-start gap-2 rounded-xl bg-[#EFF6FF] p-3 text-xs text-[#1E40AF]">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                Project downloads are unlocked strictly after backend Razorpay signature or webhook verification.
              </span>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setCheckoutPkg(null)}>Cancel</Button>
              <Button variant="primary" onClick={handleConfirmOrderAndPay} disabled={busyBuy}>
                {busyBuy ? 'Creating Order...' : 'Proceed to Pay'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
