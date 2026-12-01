import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { publicApi } from '../../services/marketplaceApi';
import { Badge, Card, Select } from '../../components/ui/primitives';
import { ProjectCard } from '../../components/shared/MediaAndCards';
import { LoadingSkeleton, EmptyState } from '../../components/shared/DataFeedback';

export default function CategoryPage({ mode = 'languages' }) {
  const { slug } = useParams();
  const [difficulty, setDifficulty] = useState('');
  const [sort, setSort] = useState('newest');

  const { data: langsRes } = useQuery({ queryKey: ['languages'], queryFn: publicApi.getLanguages });
  const { data: catsRes } = useQuery({ queryKey: ['categories'], queryFn: publicApi.getCategories });

  const languages = langsRes?.data || [];
  const categories = catsRes?.data || [];

  const activeLang = mode === 'language' ? languages.find((l) => l.slug === slug) : null;
  const activeCat = mode === 'category' ? categories.find((c) => c.slug === slug) : null;

  const { data: projectsRes, isLoading } = useQuery({
    queryKey: ['category-projects', mode, slug, difficulty, sort],
    queryFn: () =>
      publicApi.getProjects({
        ...(mode === 'language' && slug ? { language: slug } : {}),
        ...(mode === 'category' && slug ? { category: slug } : {}),
        ...(difficulty ? { difficulty } : {}),
        sort,
        limit: 24,
      }),
  });

  const projects = projectsRes?.data || [];
  const featured = projects.filter((p) => p.isFeatured).slice(0, 3);

  const pageTitle = activeLang?.name || activeCat?.name || 'All Categories & Programming Languages';
  const pageDesc =
    activeLang?.description ||
    activeCat?.description ||
    'Browse ready-made academic software projects organized by technology stack and project scope.';

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header Banner */}
      <Card className="p-8 bg-[#14213D] text-white border-none">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <Badge variant="violet" className="bg-[#7C3AED]/20 border-[#7C3AED]/40 text-violet-200 mb-3">
              {mode === 'language' ? 'Programming Language' : 'Project Category'}
            </Badge>
            <h1 className="text-3xl font-extrabold">{pageTitle}</h1>
            <p className="mt-2 text-sm text-slate-300 leading-relaxed">{pageDesc}</p>
            {activeLang?.relatedTechnologies?.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {activeLang.relatedTechnologies.map((tech) => (
                  <span key={tech} className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-sky-200">
                    {tech}
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="rounded-2xl bg-white/10 px-6 py-4 text-center">
            <span className="text-3xl font-extrabold block">{projects.length}</span>
            <span className="text-xs text-slate-300">Available Projects</span>
          </div>
        </div>
      </Card>

      {/* Related Categories / Languages Strip */}
      <div>
        <h2 className="text-sm font-bold uppercase tracking-wider text-[#64748B] mb-3">
          {mode === 'language' ? 'Switch Programming Language' : 'Browse Project Categories'}
        </h2>
        <div className="flex flex-wrap gap-2">
          {(mode === 'language' ? languages : categories).map((item) => (
            <Link
              key={item.id}
              to={mode === 'language' ? `/languages/${item.slug}` : `/categories/${item.slug}`}
              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                item.slug === slug
                  ? 'bg-[#2563EB] text-white border-[#2563EB]'
                  : 'bg-white text-[#334155] border-[#E2E8F0] hover:border-[#2563EB]'
              }`}
            >
              {item.name} ({item.projectCount})
            </Link>
          ))}
        </div>
      </div>

      {/* Featured in Category */}
      {featured.length > 0 && (
        <div>
          <h2 className="text-xl font-extrabold text-[#14213D] mb-4">Featured in {pageTitle}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featured.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        </div>
      )}

      {/* Filter & Full Grid */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <h2 className="text-xl font-extrabold text-[#14213D]">All {pageTitle} Projects</h2>
          <div className="flex items-center gap-3">
            <Select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="w-40">
              <option value="">All Difficulty</option>
              <option value="BEGINNER">Beginner</option>
              <option value="INTERMEDIATE">Intermediate</option>
              <option value="ADVANCED">Advanced</option>
            </Select>
            <Select value={sort} onChange={(e) => setSort(e.target.value)} className="w-44">
              <option value="newest">Newest First</option>
              <option value="popular">Most Popular</option>
              <option value="price_asc">Price: Low to High</option>
            </Select>
          </div>
        </div>

        {isLoading ? (
          <LoadingSkeleton count={6} />
        ) : !projects.length ? (
          <EmptyState title="No projects published in this category yet" description="Check back soon or explore another language." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
