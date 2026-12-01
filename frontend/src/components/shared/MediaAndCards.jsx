import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { PlayCircle, ArrowRight, Check, X, FileText, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
import { Badge, Button, Card } from '../ui/primitives';
import { formatINR, getApiOrigin } from '../../lib/utils';

export function ProjectCard({ project }) {
  const origin = getApiOrigin();
  const thumb = project.thumbnailUrl?.startsWith('/') ? `${origin}${project.thumbnailUrl}` : project.thumbnailUrl;
  const starting = project.startingPrice ?? project.packages?.[0]?.discountPrice ?? project.packages?.[0]?.price ?? 0;

  return (
    <Card className="group overflow-hidden flex flex-col hover:shadow-elevated transition-shadow">
      <Link to={`/projects/${project.slug}`} className="relative block aspect-[16/9] bg-[#14213D] overflow-hidden">
        <img
          src={thumb}
          alt={project.title}
          className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {project.language && (
            <span
              className="px-2.5 py-1 rounded-full text-[11px] font-bold text-white shadow-sm"
              style={{ backgroundColor: project.language.colorHex || '#2563EB' }}
            >
              {project.language.name}
            </span>
          )}
          {project.demoAvailable && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/95 text-[#14213D]">
              <PlayCircle className="h-3 w-3 text-[#2563EB]" /> Demo
            </span>
          )}
        </div>
        {project.isFeatured && (
          <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#7C3AED] text-white">
            <Sparkles className="h-2.5 w-2.5" /> Featured
          </span>
        )}
      </Link>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-xs text-[#64748B] mb-2">
          <span>{project.category?.name || 'Software Project'}</span>
          <Badge variant={project.difficulty === 'ADVANCED' ? 'violet' : project.difficulty === 'BEGINNER' ? 'success' : 'blue'}>
            {project.difficulty}
          </Badge>
        </div>

        <Link to={`/projects/${project.slug}`}>
          <h3 className="text-base font-bold text-[#14213D] group-hover:text-[#2563EB] transition-colors line-clamp-2">
            {project.title}
          </h3>
        </Link>

        <p className="mt-2 text-xs text-[#64748B] line-clamp-2 flex-1">{project.shortDescription}</p>

        {project.technologies?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {project.technologies.slice(0, 3).map((t) => (
              <span key={t.id} className="rounded-md bg-[#F1F5F9] px-2 py-0.5 text-[11px] font-medium text-[#334155]">
                {t.name}
              </span>
            ))}
          </div>
        )}

        <div className="mt-4 pt-3.5 border-t border-[#E2E8F0] flex items-center justify-between">
          <div>
            <span className="text-[11px] text-[#64748B] block">Starting at</span>
            <span className="text-lg font-extrabold text-[#14213D]">{formatINR(starting)}</span>
          </div>
          <Link to={`/projects/${project.slug}`}>
            <Button size="sm" variant="navy">
              View Details <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  );
}

export function PricingCard({ pkg, onBuy, onAddToCart, selected = false, busy = false }) {
  const effectivePrice = Number(pkg.discountPrice || pkg.price);
  const hasDiscount = pkg.discountPrice && Number(pkg.discountPrice) < Number(pkg.price);

  return (
    <Card
      className={`p-6 flex flex-col relative transition-all ${
        pkg.isPopular ? 'border-2 border-[#2563EB] shadow-elevated' : selected ? 'border-2 border-[#7C3AED]' : ''
      }`}
    >
      {pkg.isPopular && (
        <span className="absolute -top-3 left-6 rounded-full bg-[#2563EB] px-3 py-0.5 text-[11px] font-bold text-white">
          Most Popular
        </span>
      )}
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#7C3AED]">{pkg.tier}</span>
          <h4 className="text-lg font-bold text-[#14213D] mt-0.5">{pkg.name}</h4>
        </div>
      </div>
      {pkg.tagline && <p className="text-xs text-[#64748B] mt-1">{pkg.tagline}</p>}

      <div className="mt-4 pb-4 border-b border-[#E2E8F0]">
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-extrabold text-[#14213D]">{formatINR(effectivePrice)}</span>
          {hasDiscount && (
            <span className="text-sm text-[#64748B] line-through">{formatINR(pkg.price)}</span>
          )}
          <span className="text-xs text-[#64748B]">+ GST</span>
        </div>
        <div className="mt-2 flex flex-wrap gap-2 text-xs text-[#475569]">
          <Badge variant="blue">{pkg.includedConsultations} Consultation{pkg.includedConsultations === 1 ? '' : 's'}</Badge>
          <Badge variant="default">{pkg.supportDays}d Support</Badge>
        </div>
      </div>

      <ul className="mt-4 space-y-2.5 flex-1">
        {(pkg.features || []).map((f) => (
          <li key={f.id || f.featureText} className="flex items-start gap-2 text-xs">
            {f.isIncluded !== false ? (
              <Check className="h-4 w-4 text-[#16A34A] shrink-0 mt-0.5" />
            ) : (
              <X className="h-4 w-4 text-[#94A3B8] shrink-0 mt-0.5" />
            )}
            <span className={f.isIncluded !== false ? 'text-[#0F172A]' : 'text-[#94A3B8] line-through'}>
              {f.featureText}
            </span>
          </li>
        ))}
      </ul>

      {Array.isArray(pkg.exclusions) && pkg.exclusions.length > 0 && (
        <div className="mt-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3">
          <p className="text-[11px] font-semibold text-[#64748B] uppercase">Exclusions</p>
          <ul className="mt-1 space-y-1">
            {pkg.exclusions.map((ex, i) => (
              <li key={i} className="text-[11px] text-[#64748B]">• {ex}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-5 space-y-2">
        <Button
          variant={pkg.isPopular ? 'primary' : 'navy'}
          className="w-full"
          disabled={busy}
          onClick={() => onBuy(pkg)}
        >
          {busy ? 'Preparing Order...' : 'Buy Now'}
        </Button>
        {onAddToCart && (
          <Button variant="outline" size="sm" className="w-full" onClick={() => onAddToCart(pkg)}>
            Add to Cart
          </Button>
        )}
      </div>
    </Card>
  );
}

export function ImageGallery({ images = [] }) {
  const [idx, setIdx] = useState(0);
  const origin = getApiOrigin();
  if (!images.length) return null;
  const active = images[idx] || images[0];
  const src = active.imageUrl?.startsWith('/') ? `${origin}${active.imageUrl}` : active.imageUrl;

  return (
    <div className="space-y-3">
      <div className="relative aspect-[16/9] rounded-2xl overflow-hidden border border-[#E2E8F0] bg-[#14213D]">
        <img src={src} alt={active.caption || 'Project preview'} className="w-full h-full object-cover" />
        {images.length > 1 && (
          <>
            <button
              onClick={() => setIdx((idx - 1 + images.length) % images.length)}
              className="absolute left-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/90 text-[#14213D] flex items-center justify-center shadow"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => setIdx((idx + 1) % images.length)}
              className="absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/90 text-[#14213D] flex items-center justify-center shadow"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
        {active.caption && (
          <div className="absolute bottom-3 left-3 rounded-lg bg-[#0F172A]/80 px-3 py-1 text-xs text-white">
            {active.caption}
          </div>
        )}
      </div>
      {images.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {images.map((img, i) => {
            const thumb = img.imageUrl?.startsWith('/') ? `${origin}${img.imageUrl}` : img.imageUrl;
            return (
              <button
                key={img.id || i}
                onClick={() => setIdx(i)}
                className={`h-16 w-28 shrink-0 rounded-lg overflow-hidden border-2 transition-all ${
                  i === idx ? 'border-[#2563EB]' : 'border-[#E2E8F0] opacity-75 hover:opacity-100'
                }`}
              >
                <img src={thumb} alt={img.caption || ''} className="h-full w-full object-cover" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function VideoPlayer({ video }) {
  if (!video) return null;
  const origin = getApiOrigin();
  const poster = video.thumbnailUrl?.startsWith('/') ? `${origin}${video.thumbnailUrl}` : video.thumbnailUrl;
  return (
    <Card className="overflow-hidden">
      <video controls preload="metadata" poster={poster} className="w-full aspect-video bg-[#0F172A]">
        <source src={video.videoUrl} type="video/mp4" />
        Your browser does not support video playback.
      </video>
      <div className="px-4 py-3 flex items-center justify-between">
        <span className="text-sm font-semibold text-[#14213D]">{video.title}</span>
        {video.durationSeconds && (
          <Badge variant="default">{Math.floor(video.durationSeconds / 60)}m {video.durationSeconds % 60}s</Badge>
        )}
      </div>
    </Card>
  );
}

export function DocumentPreview({ title, summary, items = [] }) {
  return (
    <Card className="p-5">
      <div className="flex items-center gap-2.5 mb-2">
        <div className="h-9 w-9 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
          <FileText className="h-5 w-5" />
        </div>
        <h4 className="text-sm font-bold text-[#14213D]">{title}</h4>
      </div>
      <p className="text-xs text-[#475569] leading-relaxed">{summary}</p>
      {items.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {items.map((item, idx) => (
            <li key={idx} className="text-xs text-[#334155] flex items-center gap-2">
              <Check className="h-3.5 w-3.5 text-[#16A34A]" /> {item}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
