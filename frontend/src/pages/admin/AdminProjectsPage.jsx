import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus, Edit, Copy, Trash2, Upload, Eye } from 'lucide-react';
import { adminApi, publicApi } from '../../services/marketplaceApi';
import { useToast } from '../../context/ToastContext';
import { formatINR, formatBytes } from '../../lib/utils';
import { Badge, Button, Card, Input, Select, Textarea } from '../../components/ui/primitives';
import { Modal, ConfirmDialog } from '../../components/ui/overlays';
import { DataTable, LoadingSkeleton, SearchInput, FileUploader } from '../../components/shared/DataFeedback';

export function AdminProjectsPage() {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [editProject, setEditProject] = useState(null);
  const [filesProject, setFilesProject] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [uploadFile, setUploadFile] = useState(null);
  const [fileCategory, setFileCategory] = useState('SOURCE_CODE');
  const [minTier, setMinTier] = useState('BASIC');

  const { data: projectsRes, isLoading, refetch } = useQuery({
    queryKey: ['admin-projects', search, statusFilter],
    queryFn: () => adminApi.getProjects({ search, status: statusFilter, limit: 50 }),
  });
  const { data: catsRes } = useQuery({ queryKey: ['categories'], queryFn: publicApi.getCategories });
  const { data: langsRes } = useQuery({ queryKey: ['languages'], queryFn: publicApi.getLanguages });

  const projects = projectsRes?.data || [];
  const categories = catsRes?.data || [];
  const languages = langsRes?.data || [];

  const openCreateModal = () => {
    setEditProject({
      title: '',
      projectCode: `TXP-${Date.now().toString().slice(-5)}`,
      shortDescription: '',
      fullDescription: '',
      abstract: '',
      categoryId: categories[0]?.id || '',
      languageId: languages[0]?.id || '',
      difficulty: 'INTERMEDIATE',
      projectType: 'MAJOR',
      status: 'PUBLISHED',
      isFeatured: false,
      isTrending: false,
      problemStatement: '',
      databaseInfo: '',
      architectureSummary: '',
      hardwareRequirements: 'Intel i3 / 4GB RAM / 2GB Storage',
      softwareRequirements: 'Node.js / MySQL / VS Code',
      installationRequirements: 'Follow README.md steps',
      basicPrice: 999,
      guidedPrice: 2499,
      premiumPrice: 4999,
    });
  };

  const openEditModal = (p) => {
    const basic = p.packages?.find((pk) => pk.tier === 'BASIC');
    const guided = p.packages?.find((pk) => pk.tier === 'GUIDED');
    const premium = p.packages?.find((pk) => pk.tier === 'PREMIUM');
    setEditProject({
      ...p,
      basicPrice: basic?.price ?? 999,
      guidedPrice: guided?.price ?? 2499,
      premiumPrice: premium?.price ?? 4999,
    });
  };

  const handleSaveProject = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...editProject,
        packages: [
          { tier: 'BASIC', name: 'Basic Package', price: Number(editProject.basicPrice), includedConsultations: 0, supportDays: 7, certificateEligible: false, isPopular: false },
          { tier: 'GUIDED', name: 'Guided Package', price: Number(editProject.guidedPrice), includedConsultations: 1, supportDays: 30, certificateEligible: true, isPopular: true },
          { tier: 'PREMIUM', name: 'Premium Package', price: Number(editProject.premiumPrice), includedConsultations: 3, supportDays: 60, certificateEligible: true, isPopular: false },
        ],
      };
      if (editProject.id) {
        await adminApi.updateProject(editProject.id, payload);
        toast.success('Project updated');
      } else {
        await adminApi.createProject(payload);
        toast.success('Project created');
      }
      setEditProject(null);
      refetch();
    } catch (err) {
      toast.error('Save failed', err.response?.data?.message);
    }
  };

  const handleStatusChange = async (id, status) => {
    await adminApi.changeProjectStatus(id, status);
    toast.success(`Project status set to ${status}`);
    refetch();
  };

  const handleDuplicate = async (id) => {
    await adminApi.duplicateProject(id);
    toast.success('Project duplicated as draft');
    refetch();
  };

  const handleDelete = async () => {
    await adminApi.deleteProject(deleteTarget.id);
    toast.success('Project deleted');
    setDeleteTarget(null);
    refetch();
  };

  const handleFileUpload = async (e) => {
    e.preventDefault();
    if (!uploadFile || !filesProject) return;
    try {
      const fd = new FormData();
      fd.append('file', uploadFile);
      fd.append('fileCategory', fileCategory);
      fd.append('minPackageTier', minTier);
      await adminApi.uploadProjectFile(filesProject.id, fd);
      toast.success('File uploaded securely');
      setUploadFile(null);
      const updated = await refetch();
      const fresh = updated.data?.data?.find((x) => x.id === filesProject.id);
      if (fresh) setFilesProject(fresh);
    } catch (err) {
      toast.error('Upload failed', err.response?.data?.message);
    }
  };

  if (isLoading) return <LoadingSkeleton count={4} type="table" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#14213D]">Projects Catalog Management</h2>
          <p className="text-xs text-[#64748B]">Manage source projects, package pricing, publishing state, and deliverable files</p>
        </div>
        <Button variant="primary" onClick={openCreateModal}><Plus className="h-4 w-4" /> Add New Project</Button>
      </div>

      <Card className="p-4 flex flex-col sm:flex-row gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search title or code..." className="flex-1" />
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="sm:w-48">
          <option value="">All Statuses</option>
          <option value="PUBLISHED">Published</option>
          <option value="DRAFT">Draft</option>
          <option value="UNPUBLISHED">Unpublished</option>
          <option value="ARCHIVED">Archived</option>
        </Select>
      </Card>

      <DataTable
        data={projects}
        columns={[
          {
            key: 'title',
            label: 'Project',
            render: (p) => (
              <div>
                <p className="font-bold text-[#14213D]">{p.title}</p>
                <p className="text-xs text-[#64748B]">{p.projectCode} • {p.language?.name} • {p.category?.name}</p>
              </div>
            ),
          },
          {
            key: 'packages',
            label: 'Packages (B/G/P)',
            render: (p) => (
              <span className="text-xs font-medium">
                {p.packages?.map((pk) => formatINR(pk.price)).join(' / ') || '—'}
              </span>
            ),
          },
          { key: 'files', label: 'Files', render: (p) => <Badge variant="default">{p.files?.length || 0} files</Badge> },
          {
            key: 'status',
            label: 'Status',
            render: (p) => (
              <Select value={p.status} onChange={(e) => handleStatusChange(p.id, e.target.value)} className="h-8 text-xs w-36">
                <option value="DRAFT">DRAFT</option>
                <option value="PUBLISHED">PUBLISHED</option>
                <option value="UNPUBLISHED">UNPUBLISHED</option>
                <option value="ARCHIVED">ARCHIVED</option>
              </Select>
            ),
          },
          {
            key: 'actions',
            label: 'Actions',
            render: (p) => (
              <div className="flex flex-wrap gap-1.5">
                <Button size="sm" variant="outline" onClick={() => openEditModal(p)} title="Edit"><Edit className="h-3.5 w-3.5" /></Button>
                <Button size="sm" variant="outline" onClick={() => setFilesProject(p)} title="Manage Files"><Upload className="h-3.5 w-3.5" /></Button>
                <Button size="sm" variant="outline" onClick={() => handleDuplicate(p.id)} title="Duplicate"><Copy className="h-3.5 w-3.5" /></Button>
                <a href={`/projects/${p.slug}`} target="_blank" rel="noreferrer">
                  <Button size="sm" variant="ghost" title="Preview"><Eye className="h-3.5 w-3.5" /></Button>
                </a>
                <Button size="sm" variant="ghost" className="text-[#DC2626]" onClick={() => setDeleteTarget(p)}><Trash2 className="h-3.5 w-3.5" /></Button>
              </div>
            ),
          },
        ]}
      />

      {/* Create / Edit Project Modal */}
      <Modal open={Boolean(editProject)} onClose={() => setEditProject(null)} title={editProject?.id ? 'Edit Project' : 'Add New Project'} maxWidth="max-w-3xl">
        {editProject && (
          <form onSubmit={handleSaveProject} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Project Title" required value={editProject.title} onChange={(e) => setEditProject({ ...editProject, title: e.target.value })} />
              <Input label="Project Code" required value={editProject.projectCode} onChange={(e) => setEditProject({ ...editProject, projectCode: e.target.value })} />
              <Select label="Category" value={editProject.categoryId} onChange={(e) => setEditProject({ ...editProject, categoryId: e.target.value })}>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
              <Select label="Programming Language" value={editProject.languageId} onChange={(e) => setEditProject({ ...editProject, languageId: e.target.value })}>
                {languages.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </Select>
              <Select label="Project Type" value={editProject.projectType} onChange={(e) => setEditProject({ ...editProject, projectType: e.target.value })}>
                <option value="MINI">Mini Project</option>
                <option value="MAJOR">Major Project</option>
                <option value="FINAL_YEAR">Final Year Project</option>
              </Select>
              <Select label="Difficulty" value={editProject.difficulty} onChange={(e) => setEditProject({ ...editProject, difficulty: e.target.value })}>
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </Select>
            </div>

            <Input label="Short Description" required value={editProject.shortDescription} onChange={(e) => setEditProject({ ...editProject, shortDescription: e.target.value })} />
            <Textarea label="Full Description" rows={3} value={editProject.fullDescription || ''} onChange={(e) => setEditProject({ ...editProject, fullDescription: e.target.value })} />
            <Textarea label="Abstract" rows={2} value={editProject.abstract || ''} onChange={(e) => setEditProject({ ...editProject, abstract: e.target.value })} />

            <div className="grid grid-cols-3 gap-3 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <Input label="Basic Price (₹)" type="number" required value={editProject.basicPrice} onChange={(e) => setEditProject({ ...editProject, basicPrice: e.target.value })} />
              <Input label="Guided Price (₹)" type="number" required value={editProject.guidedPrice} onChange={(e) => setEditProject({ ...editProject, guidedPrice: e.target.value })} />
              <Input label="Premium Price (₹)" type="number" required value={editProject.premiumPrice} onChange={(e) => setEditProject({ ...editProject, premiumPrice: e.target.value })} />
            </div>

            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 text-xs font-semibold">
                <input type="checkbox" checked={Boolean(editProject.isFeatured)} onChange={(e) => setEditProject({ ...editProject, isFeatured: e.target.checked })} /> Featured
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold">
                <input type="checkbox" checked={Boolean(editProject.isTrending)} onChange={(e) => setEditProject({ ...editProject, isTrending: e.target.checked })} /> Trending
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setEditProject(null)}>Cancel</Button>
              <Button type="submit" variant="primary">Save Project</Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Project Files Upload Modal */}
      <Modal open={Boolean(filesProject)} onClose={() => setFilesProject(null)} title={`Deliverable Files — ${filesProject?.title}`} maxWidth="max-w-2xl">
        {filesProject && (
          <div className="space-y-5">
            <form onSubmit={handleFileUpload} className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Select label="File Category" value={fileCategory} onChange={(e) => setFileCategory(e.target.value)}>
                  <option value="SOURCE_CODE">Source Code ZIP</option>
                  <option value="DATABASE_SQL">Database SQL</option>
                  <option value="PPT">PPT Presentation</option>
                  <option value="ABSTRACT_PDF">Abstract PDF</option>
                  <option value="DOCUMENTATION_PDF">Documentation PDF</option>
                  <option value="INSTALLATION_GUIDE">Installation Guide</option>
                  <option value="README">README</option>
                  <option value="ARCHITECTURE_DIAGRAM">Architecture Diagram</option>
                </Select>
                <Select label="Minimum Package Tier" value={minTier} onChange={(e) => setMinTier(e.target.value)}>
                  <option value="BASIC">BASIC+</option>
                  <option value="GUIDED">GUIDED+</option>
                  <option value="PREMIUM">PREMIUM Only</option>
                </Select>
              </div>
              <FileUploader label="Select Deliverable Asset" selectedFile={uploadFile} onFileSelect={setUploadFile} />
              <Button type="submit" variant="primary" size="sm" disabled={!uploadFile}>Upload Securely</Button>
            </form>

            <div className="space-y-2">
              {(filesProject.files || []).map((f) => (
                <div key={f.id} className="flex items-center justify-between rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-xs">
                  <div>
                    <p className="font-semibold text-[#0F172A]">{f.fileName}</p>
                    <p className="text-[#64748B]">{f.fileCategory} • {f.minPackageTier} • {formatBytes(f.fileSizeBytes)}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-[#DC2626]"
                    onClick={async () => {
                      await adminApi.deleteProjectFile(f.id);
                      toast.success('File deleted');
                      const updated = await refetch();
                      setFilesProject(updated.data?.data?.find((x) => x.id === filesProject.id));
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Project"
        message={`Are you sure you want to archive/delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
      />
    </div>
  );
}

export function AdminTaxonomyPage({ type = 'categories' }) {
  const toast = useToast();
  const isCat = type === 'categories';
  const { data, isLoading, refetch } = useQuery({
    queryKey: [isCat ? 'categories' : 'languages'],
    queryFn: isCat ? publicApi.getCategories : publicApi.getLanguages,
  });

  const [editing, setEditing] = useState(null);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (isCat) {
        await adminApi.saveCategory(editing.id, editing);
      } else {
        await adminApi.saveLanguage(editing.id, editing);
      }
      toast.success(`${isCat ? 'Category' : 'Language'} saved`);
      setEditing(null);
      refetch();
    } catch (err) {
      toast.error('Save failed', err.response?.data?.message);
    }
  };

  if (isLoading) return <LoadingSkeleton count={3} type="table" />;
  const rows = data?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-extrabold text-[#14213D]">
          {isCat ? 'Project Categories' : 'Programming Languages'}
        </h2>
        <Button variant="primary" size="sm" onClick={() => setEditing({ name: '', description: '', colorHex: '#2563EB' })}>
          <Plus className="h-4 w-4" /> Add {isCat ? 'Category' : 'Language'}
        </Button>
      </div>

      <DataTable
        data={rows}
        columns={[
          { key: 'name', label: 'Name', render: (r) => <span className="font-bold text-[#14213D]">{r.name}</span> },
          { key: 'slug', label: 'Slug' },
          { key: 'projectCount', label: 'Projects', render: (r) => <Badge variant="blue">{r.projectCount || 0}</Badge> },
          {
            key: 'actions',
            label: 'Actions',
            render: (r) => (
              <Button size="sm" variant="outline" onClick={() => setEditing(r)}>
                <Edit className="h-3.5 w-3.5" /> Edit
              </Button>
            ),
          },
        ]}
      />

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={`${editing?.id ? 'Edit' : 'Add'} ${isCat ? 'Category' : 'Language'}`} maxWidth="max-w-md">
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            <Input label="Name" required value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            <Textarea label="Description" value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            {!isCat && (
              <Input label="Badge Color Hex" value={editing.colorHex || '#2563EB'} onChange={(e) => setEditing({ ...editing, colorHex: e.target.value })} />
            )}
            <Button type="submit" variant="primary" className="w-full">Save</Button>
          </form>
        )}
      </Modal>
    </div>
  );
}
