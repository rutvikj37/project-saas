import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Download, FolderArchive, ShieldCheck, History, ExternalLink } from 'lucide-react';
import { studentApi } from '../../services/marketplaceApi';
import { useToast } from '../../context/ToastContext';
import { formatBytes, formatDateIST, getApiOrigin } from '../../lib/utils';
import { Badge, Button, Card } from '../../components/ui/primitives';
import { DataTable, EmptyState, LoadingSkeleton, SearchInput } from '../../components/shared/DataFeedback';

export function StudentPurchasesPage() {
  const [search, setSearch] = useState('');
  const { data, isLoading } = useQuery({ queryKey: ['student-purchases'], queryFn: studentApi.getPurchases });

  if (isLoading) return <LoadingSkeleton count={3} />;

  const purchases = (data?.data || []).filter((p) =>
    p.project.title.toLowerCase().includes(search.toLowerCase()) ||
    p.orderNumber.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#14213D]">My Purchases</h2>
          <p className="text-xs text-[#64748B]">All verified project packages unlocked in your account</p>
        </div>
        <SearchInput value={search} onChange={setSearch} placeholder="Filter by project or order..." className="sm:w-72" />
      </div>

      {!purchases.length ? (
        <EmptyState
          title="No purchased projects"
          description="Browse our marketplace to purchase your college software project."
          action={<Link to="/projects"><Button size="sm">Browse Projects</Button></Link>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {purchases.map((p) => (
            <Card key={p.orderItemId} className="p-5 flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="success">PAID</Badge>
                    <Badge variant="blue">{p.packageTier}</Badge>
                  </div>
                  <h3 className="text-base font-bold text-[#14213D]">{p.project.title}</h3>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Order: {p.orderNumber} • {formatDateIST(p.purchasedAt)}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0]">
                <span className="text-xs font-medium text-[#475569]">{p.files.length} files unlocked</span>
                <div className="flex gap-2">
                  <Link to={`/projects/${p.project.slug}`}>
                    <Button size="sm" variant="outline"><ExternalLink className="h-3.5 w-3.5" /> Details</Button>
                  </Link>
                  <Link to="/student/downloads">
                    <Button size="sm" variant="primary"><Download className="h-3.5 w-3.5" /> Download</Button>
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export function StudentDownloadsPage() {
  const toast = useToast();
  const origin = getApiOrigin();
  const { data, isLoading, refetch } = useQuery({ queryKey: ['student-downloads'], queryFn: studentApi.getDownloads });

  if (isLoading) return <LoadingSkeleton count={3} />;

  const purchases = data?.data?.purchases || [];
  const history = data?.data?.history || [];

  const handleFileDownload = async (fileId) => {
    try {
      const res = await studentApi.requestFileDownload(fileId);
      const url = `${origin}${res.data.downloadUrl}`;
      window.open(url, '_blank');
      toast.success('Download started', `${res.data.fileName} (valid ${res.data.expiresInSeconds}s)`);
      setTimeout(refetch, 1200);
    } catch (err) {
      toast.error('Download denied', err.response?.data?.message || 'Unable to generate signed download link');
    }
  };

  const handleBundleDownload = async (orderItemId) => {
    try {
      const res = await studentApi.requestBundleDownload(orderItemId);
      const url = `${origin}${res.data.downloadUrl}`;
      window.open(url, '_blank');
      toast.success('ZIP Bundle ready', res.data.fileName);
      setTimeout(refetch, 1200);
    } catch (err) {
      toast.error('Bundle failed', err.response?.data?.message);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-extrabold text-[#14213D]">Project Download Center</h2>
        <p className="text-xs text-[#64748B] mt-1 flex items-center gap-1.5">
          <ShieldCheck className="h-4 w-4 text-[#16A34A]" /> Short-lived signed download URLs verified against your paid order & package entitlement.
        </p>
      </div>

      {!purchases.length ? (
        <EmptyState
          title="No unlocked project files"
          description="Files appear here immediately after Razorpay payment verification."
          action={<Link to="/projects"><Button size="sm">Explore Projects</Button></Link>}
        />
      ) : (
        <div className="space-y-6">
          {purchases.map((p) => (
            <Card key={p.orderItemId} className="p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-[#14213D]">{p.project.title}</h3>
                    <Badge variant="violet">{p.packageName}</Badge>
                  </div>
                  <p className="text-xs text-[#64748B] mt-0.5">Order {p.orderNumber}</p>
                </div>
                <Button variant="navy" size="sm" onClick={() => handleBundleDownload(p.orderItemId)}>
                  <FolderArchive className="h-4 w-4" /> Download All as ZIP
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {p.files.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0F172A] truncate">{file.fileName}</p>
                      <p className="text-[11px] text-[#64748B]">
                        {file.fileCategory.replace(/_/g, ' ')} • v{file.version} • {formatBytes(file.fileSizeBytes)}
                      </p>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => handleFileDownload(file.id)}>
                      <Download className="h-3.5 w-3.5" /> Get
                    </Button>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}

      <div className="space-y-3">
        <h3 className="text-lg font-bold text-[#14213D] flex items-center gap-2">
          <History className="h-4 w-4 text-[#2563EB]" /> Recent Download History
        </h3>
        <DataTable
          data={history}
          emptyTitle="No downloads recorded yet"
          columns={[
            { key: 'project', label: 'Project', render: (r) => r.project?.title || '—' },
            { key: 'file', label: 'File / Bundle', render: (r) => r.file?.fileName || 'Complete Package ZIP' },
            { key: 'downloadType', label: 'Type', render: (r) => <Badge variant="default">{r.downloadType}</Badge> },
            { key: 'downloadedAt', label: 'Downloaded (IST)', render: (r) => formatDateIST(r.downloadedAt, true) },
          ]}
        />
      </div>
    </div>
  );
}
