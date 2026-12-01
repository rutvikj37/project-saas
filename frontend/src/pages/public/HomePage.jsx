import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Search,
  ArrowRight,
  CheckCircle2,
  Code2,
  FileText,
  Video,
  Headphones,
  ShieldCheck,
  Star,
  ChevronDown,
  PhoneCall,
} from 'lucide-react';
import { publicApi } from '../../services/marketplaceApi';
import { Button, Card, Badge } from '../../components/ui/primitives';
import { ProjectCard, VideoPlayer } from '../../components/shared/MediaAndCards';
import { LoadingSkeleton } from '../../components/shared/DataFeedback';

export default function HomePage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLang, setSelectedLang] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  const { data: languagesRes } = useQuery({ queryKey: ['languages'], queryFn: publicApi.getLanguages });
  const { data: allProjectsRes, isLoading } = useQuery({
    queryKey: ['home-projects'],
    queryFn: () => publicApi.getProjects({ limit: 30, sort: 'newest' }),
  });
  const { data: testimonialsRes } = useQuery({ queryKey: ['testimonials'], queryFn: publicApi.getTestimonials });
  const { data: faqsRes } = useQuery({ queryKey: ['faqs'], queryFn: publicApi.getFaqs });

  const languages = languagesRes?.data || [];
  const projects = allProjectsRes?.data || [];
  const testimonials = testimonialsRes?.data || [];
  const faqs = faqsRes?.data || [];

  const featured = projects.filter((p) => p.isFeatured).slice(0, 4);
  const trending = projects.filter((p) => p.isTrending).slice(0, 4);
  const miniProjects = projects.filter((p) => p.projectType === 'MINI').slice(0, 4);
  const majorProjects = projects.filter((p) => p.projectType === 'MAJOR').slice(0, 4);
  const finalYearProjects = projects.filter((p) => p.projectType === 'FINAL_YEAR').slice(0, 4);
  const recentProjects = projects.slice(0, 4);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (selectedLang) params.set('language', selectedLang);
    navigate(`/projects?${params.toString()}`);
  };

  const renderSectionGrid = (title, subtitle, items, viewAllLink) => (
    <section className="py-12 border-t border-[#E2E8F0]/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
          <div>
            <h2 className="text-2xl font-extrabold text-[#14213D]">{title}</h2>
            <p className="text-sm text-[#64748B] mt-1">{subtitle}</p>
          </div>
          <Link to={viewAllLink} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:underline">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {isLoading ? (
          <LoadingSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  );

  return (
    <div>
      {/* HERO */}
      <section className="bg-[#14213D] text-white py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <Badge variant="violet" className="mb-4 bg-[#7C3AED]/20 border-[#7C3AED]/40 text-violet-200">
              TechXSolutions Academy • Gujarat & All India
            </Badge>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              Find Your Perfect College Project
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
              Explore ready-made software projects with source code, documentation, PPT presentations and optional expert technical guidance.
            </p>

            <form
              onSubmit={handleHeroSearch}
              className="mt-7 bg-white rounded-2xl p-2 shadow-elevated flex flex-col sm:flex-row gap-2"
            >
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search projects (e.g. CRM, Face Recognition, Hospital)..."
                  className="w-full h-11 pl-10 pr-3 text-sm text-[#0F172A] rounded-xl focus:outline-none"
                />
              </div>
              <select
                value={selectedLang}
                onChange={(e) => setSelectedLang(e.target.value)}
                className="h-11 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm text-[#0F172A] focus:outline-none sm:w-48"
              >
                <option value="">All Languages</option>
                {languages.map((l) => (
                  <option key={l.id} value={l.slug}>
                    {l.name}
                  </option>
                ))}
              </select>
              <Button type="submit" variant="primary" size="md" className="h-11 px-6">
                Search
              </Button>
            </form>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/projects">
                <Button variant="primary" size="lg">
                  Explore Projects <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/consultations/book">
                <Button variant="outline" size="lg" className="bg-transparent text-white border-slate-600 hover:bg-slate-800 hover:text-white">
                  Book Consultation
                </Button>
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap gap-5 text-xs text-slate-300">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-[#4ADE80]" /> BCA / MCA / B.Tech / BE / Diploma</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-[#4ADE80]" /> Instant Secure Downloads</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-[#4ADE80]" /> GST Invoice Included</span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <Card className="bg-[#1E293B] border-slate-700 p-4 overflow-hidden">
              <img
                src="/api/public/media/project-thumb/crm-system-react-node.svg"
                alt="Featured College Software Project Preview"
                className="w-full rounded-xl border border-slate-700"
              />
              <div className="mt-4 flex items-center justify-between text-white">
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-sky-300 font-semibold">Most Popular Final Year Stack</span>
                  <p className="text-sm font-bold mt-0.5">Enterprise CRM System (React + Node.js)</p>
                </div>
                <Link to="/projects/crm-system-react-node">
                  <Button size="sm" variant="primary">View</Button>
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* 1. POPULAR PROGRAMMING LANGUAGES */}
      <section className="py-14 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="text-2xl font-extrabold text-[#14213D]">Browse by Programming Language</h2>
              <p className="text-sm text-[#64748B] mt-1">17 academic & industry stacks tailored to Indian college curricula</p>
            </div>
            <Link to="/categories" className="text-sm font-semibold text-[#2563EB] hover:underline">
              All Categories
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
            {languages.map((lang) => (
              <Link
                key={lang.id}
                to={`/languages/${lang.slug}`}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 hover:border-[#2563EB] hover:bg-white hover:shadow-card transition-all"
              >
                <div className="flex items-center justify-between">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: lang.colorHex || '#2563EB' }}
                  />
                  <span className="text-[11px] font-semibold text-[#64748B]">{lang.projectCount} projects</span>
                </div>
                <p className="mt-2.5 text-sm font-bold text-[#14213D]">{lang.name}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 2. FEATURED PROJECTS */}
      {renderSectionGrid('Featured Projects', 'Hand-picked software projects with full documentation & demos', featured, '/projects?featured=true')}

      {/* 3. TRENDING */}
      {renderSectionGrid('Trending College Projects', 'Top downloaded projects across Gujarat & Indian colleges', trending, '/projects?sort=popular')}

      {/* 4. MINI */}
      {renderSectionGrid('Mini Projects', 'Clean, focused semester projects for BCA, Diploma & 2nd/3rd year students', miniProjects, '/projects?projectType=MINI')}

      {/* 5. MAJOR */}
      {renderSectionGrid('Major Projects', 'Multi-module software systems with ER diagrams & detailed reports', majorProjects, '/projects?projectType=MAJOR')}

      {/* 6. FINAL YEAR */}
      {renderSectionGrid('Final Year Projects', 'Production-style capstone projects ready for final external viva', finalYearProjects, '/projects?projectType=FINAL_YEAR')}

      {/* 7. RECENTLY ADDED */}
      {renderSectionGrid('Recently Added Projects', 'Newest additions to the TechX ProjectHub catalog', recentProjects, '/projects?sort=newest')}

      {/* 8. WHY CHOOSE TECHX PROJECTHUB */}
      <section className="py-14 bg-white border-t border-[#E2E8F0]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl font-extrabold text-[#14213D]">Why Choose TechX ProjectHub</h2>
            <p className="text-sm text-[#64748B] mt-2">
              Not a video course subscription — a transparent marketplace for ready-made college software projects with optional engineering guidance.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Code2, title: 'Clean Source Code', desc: 'Modular, well-commented codebases built to run smoothly on standard college laptops.' },
              { icon: FileText, title: 'Docs, ER & PPT Ready', desc: 'Includes abstract, formatted documentation, ER/architecture diagrams, and viva PPT slides.' },
              { icon: Headphones, title: 'Optional 1-on-1 Guidance', desc: 'Book live walkthrough sessions with TechXSolutions Academy engineers only when you need help.' },
              { icon: ShieldCheck, title: 'Secure Verified Payments', desc: 'INR pricing, Razorpay checkout, instant GST invoice, and private signed file downloads.' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title} className="p-6">
                  <div className="h-11 w-11 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mb-4">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-[#14213D]">{item.title}</h3>
                  <p className="text-xs text-[#64748B] mt-2 leading-relaxed">{item.desc}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. HOW IT WORKS */}
      <section id="how-it-works" className="py-14 border-t border-[#E2E8F0]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-10">
            <h2 className="text-2xl font-extrabold text-[#14213D]">How It Works</h2>
            <p className="text-sm text-[#64748B] mt-1">From discovery to college viva submission in 4 straightforward steps</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { step: '01', title: 'Discover & Preview', desc: 'Filter projects by programming language, category, or difficulty and review modules & demo videos.' },
              { step: '02', title: 'Choose Package Tier', desc: 'Pick Basic (files only), Guided (files + walkthrough), or Premium (3 sessions + deployment help).' },
              { step: '03', title: 'Pay & Download', desc: 'Complete Razorpay checkout in INR and unlock your source code, SQL, docs, and PPT immediately.' },
              { step: '04', title: 'Optional Guidance', desc: 'Schedule your consultation slot for code explanation, setup help, or viva preparation.' },
            ].map((s) => (
              <Card key={s.step} className="p-6">
                <span className="text-xs font-extrabold text-[#7C3AED]">STEP {s.step}</span>
                <h3 className="text-base font-bold text-[#14213D] mt-2">{s.title}</h3>
                <p className="text-xs text-[#64748B] mt-2 leading-relaxed">{s.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 10. THREE PRICING PACKAGE EXPLANATION */}
      <section className="py-14 bg-white border-t border-[#E2E8F0]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl font-extrabold text-[#14213D]">Three Transparent Project Packages</h2>
            <p className="text-sm text-[#64748B] mt-1">Exact pricing is configured per project — sample starting structure below</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { tier: 'BASIC', sample: 'From ₹799 – ₹1,499', desc: 'Source code, database SQL, documentation PDF, PPT presentation, and installation guide.', highlight: false },
              { tier: 'GUIDED', sample: 'From ₹1,999 – ₹3,499', desc: 'Everything in Basic plus live project explanation session, code walkthrough, setup guidance & support.', highlight: true },
              { tier: 'PREMIUM', sample: 'From ₹3,499 – ₹6,499', desc: 'Everything in Guided plus multiple consultations, architecture deep-dive, customization guidance & priority support.', highlight: false },
            ].map((pkg) => (
              <Card key={pkg.tier} className={`p-6 ${pkg.highlight ? 'border-2 border-[#2563EB] shadow-elevated' : ''}`}>
                <Badge variant={pkg.highlight ? 'blue' : 'default'}>{pkg.tier} PACKAGE</Badge>
                <p className="text-xl font-extrabold text-[#14213D] mt-3">{pkg.sample}</p>
                <p className="text-xs text-[#64748B] mt-2 leading-relaxed">{pkg.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 11. DEMO VIDEOS */}
      <section className="py-14 border-t border-[#E2E8F0]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 mb-6">
            <Video className="h-5 w-5 text-[#2563EB]" />
            <h2 className="text-2xl font-extrabold text-[#14213D]">Project Demonstration Previews</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <VideoPlayer
              video={{
                title: 'Enterprise CRM System (React + Node.js) — Live Walkthrough',
                videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
                thumbnailUrl: '/api/public/media/project-thumb/crm-system-react-node.svg',
                durationSeconds: 185,
              }}
            />
            <VideoPlayer
              video={{
                title: 'Face Recognition Attendance System (Python OpenCV) — Demo',
                videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
                thumbnailUrl: '/api/public/media/project-thumb/face-recognition-attendance-system-python.svg',
                durationSeconds: 160,
              }}
            />
          </div>
        </div>
      </section>

      {/* 12. STUDENT TESTIMONIALS */}
      <section className="py-14 bg-white border-t border-[#E2E8F0]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-extrabold text-[#14213D] mb-7">Genuine Student Feedback</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <Card key={t.id} className="p-6 flex flex-col justify-between">
                <div>
                  <div className="flex gap-1 text-[#F59E0B] mb-3">
                    {Array.from({ length: t.rating || 5 }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-[#334155] leading-relaxed">"{t.content}"</p>
                </div>
                <div className="mt-5 pt-4 border-t border-[#E2E8F0]">
                  <p className="text-sm font-bold text-[#14213D]">{t.studentName}</p>
                  <p className="text-xs text-[#64748B]">{t.course} • {t.collegeName}</p>
                  {t.projectTitle && <p className="text-[11px] font-medium text-[#2563EB] mt-1">{t.projectTitle}</p>}
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 13. FAQ */}
      <section className="py-14 border-t border-[#E2E8F0]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-6">
            <h2 className="text-2xl font-extrabold text-[#14213D]">Frequently Asked Questions</h2>
            <Link to="/faq" className="text-sm font-semibold text-[#2563EB] hover:underline">All FAQs</Link>
          </div>
          <div className="space-y-3">
            {faqs.slice(0, 5).map((item, idx) => (
              <Card key={idx} className="overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between text-left"
                >
                  <span className="text-sm font-bold text-[#14213D]">{item.question}</span>
                  <ChevronDown className={`h-4 w-4 text-[#64748B] transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === idx && (
                  <div className="px-5 pb-4 text-xs text-[#475569] leading-relaxed border-t border-[#E2E8F0] pt-3">
                    {item.answer}
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 14. CONTACT CTA */}
      <section className="py-14 bg-[#14213D] text-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-extrabold">Need Help Selecting a Project for Your Semester?</h2>
            <p className="text-sm text-slate-300 mt-1.5">
              Talk to our Ahmedabad technical team or book a consultation slot for project explanation and viva prep.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/consultations/book">
              <Button variant="primary" size="lg">Book Consultation</Button>
            </Link>
            <Link to="/contact">
              <Button variant="outline" size="lg" className="bg-transparent text-white border-slate-600 hover:bg-slate-800 hover:text-white">
                <PhoneCall className="h-4 w-4" /> Contact Us
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
