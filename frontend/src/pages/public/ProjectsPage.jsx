import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { SlidersHorizontal, RotateCcw } from 'lucide-react';
import { publicApi } from '../../services/marketplaceApi';
import { Button, Card, Input, Select } from '../../components/ui/primitives';
import { ProjectCard } from '../../components/shared/MediaAndCards';
import { SearchInput, Pagination, LoadingSkeleton, EmptyState, ErrorState } from '../../components/shared/DataFeedback';

export default function ProjectsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    language: searchParams.get('language') || '',
    category: searchParams.get('category') || '',
    difficulty: searchParams.get('difficulty') || '',
    projectType: searchParams.get('projectType') || '',
    technology: searchParams.get('technology') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    sort: searchParams.get('sort') || 'newest',
    page: Number(searchParams.get('page') || 1),
  });

  useEffect(() => {
    const next = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== '' && v !== null && v !== undefined) next.set(k, String(v));
    });
    setSearchParams(next, { replace: true });
  }, [filters, setSearchParams]);

  const { data: langsRes } = useQuery({ queryKey: ['languages'], queryFn: publicApi.getLanguages });
  const { data: catsRes } = useQuery({ queryKey: ['categories'], queryFn: publicApi.getCategories });
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['projects', filters],
    queryFn: () => publicApi.getProjects({ ...filters, limit: 12 }),
  });

  const languages = langsRes?.data || [];
  const categories = catsRes?.data || [];
  const projects = data?.data || [];
  const meta = data?.meta || { total: 0, page: 1, totalPages: 1 };

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: key === 'page' ? value : 1 }));
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      language: '',
      category: '',
      difficulty: '',
      projectType: '',
      technology: '',
      maxPrice: '',
      sort: 'newest',
      page: 1,
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-[#14213D]">Explore Software Projects</h1>
          <p className="text-sm text-[#64748B] mt-1">
            {meta.total} ready-made college software projects with source code, documentation & PPT
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={filters.sort} onChange={(e) => updateFilter('sort', e.target.value)} className="w-48">
            <option value="newest">Sort: Newest First</option>
            <option value="popular">Sort: Most Popular</option>
            <option value="price_asc">Sort: Price Low to High</option>
            <option value="price_desc">Sort: Price High to Low</option>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Filter Sidebar */}
        <aside className="lg:col-span-3">
          <Card className="p-5 space-y-4 sticky top-20">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-sm font-bold text-[#14213D]">
                <SlidersHorizontal className="h-4 w-4 text-[#2563EB]" /> Filters
              </span>
              <button onClick={resetFilters} className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline">
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
            </div>

            <SearchInput
              value={filters.search}
              onChange={(v) => updateFilter('search', v)}
              placeholder="Project name or code..."
            />

            <Select label="Programming Language" value={filters.language} onChange={(e) => updateFilter('language', e.target.value)}>
              <option value="">All Languages</option>
              {languages.map((l) => (
                <option key={l.id} value={l.slug}>
                  {l.name} ({l.projectCount})
                </option>
              ))}
            </Select>

            <Select label="Category" value={filters.category} onChange={(e) => updateFilter('category', e.target.value)}>
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name} ({c.projectCount})
                </option>
              ))}
            </Select>

            <Select label="Project Type" value={filters.projectType} onChange={(e) => updateFilter('projectType', e.target.value)}>
              <option value="">All Types</option>
              <option value="MINI">Mini Project</option>
              <option value="MAJOR">Major Project</option>
              <option value="FINAL_YEAR">Final Year Project</option>
            </Select>

            <Select label="Difficulty" value={filters.difficulty} onChange={(e) => updateFilter('difficulty', e.target.value)}>
              <option value="">All Levels</option>
              <option value="BEGINNER">Beginner</option>
              <option value="INTERMEDIATE">Intermediate</option>
              <option value="ADVANCED">Advanced</option>
            </Select>

            <Input
              label="Technology Keyword"
              value={filters.technology}
              onChange={(e) => updateFilter('technology', e.target.value)}
              placeholder="e.g. React, OpenCV, MySQL"
            />

            <Input
              label="Max Starting Price (₹)"
              type="number"
              value={filters.maxPrice}
              onChange={(e) => updateFilter('maxPrice', e.target.value)}
              placeholder="e.g. 1500"
            />
          </Card>
        </aside>

        {/* Results */}
        <div className="lg:col-span-9">
          {isLoading ? (
            <LoadingSkeleton count={6} />
          ) : isError ? (
            <ErrorState onRetry={refetch} />
          ) : !projects.length ? (
            <EmptyState
              title="No matching projects found"
              description="Try clearing a filter or searching by a broader keyword."
              action={<Button variant="outline" onClick={resetFilters}>Clear All Filters</Button>}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {projects.map((p) => (
                  <ProjectCard key={p.id} project={p} />
                ))}
              </div>
              <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={(p) => updateFilter('page', p)} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
