import React from 'react';
import { Search, ChevronLeft, ChevronRight, Inbox, AlertCircle, UploadCloud, RefreshCw } from 'lucide-react';
import { Button, Card } from '../ui/primitives';

export function SearchInput({ value, onChange, placeholder = 'Search...', className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-10 rounded-xl border border-[#E2E8F0] bg-white pl-10 pr-4 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
      />
    </div>
  );
}

export function DataTable({ columns, data = [], keyField = 'id', emptyTitle = 'No records found', emptyDescription = '' }) {
  if (!data.length) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]">
              {columns.map((col) => (
                <th key={col.key} className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {data.map((row) => (
              <tr key={row[keyField]} className="hover:bg-[#F8FAFC]/80 transition-colors">
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3.5 text-sm text-[#0F172A] align-middle">
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export function Pagination({ page, totalPages, onPageChange }) {
  if (!totalPages || totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between pt-4">
      <span className="text-xs font-medium text-[#64748B]">
        Page {page} of {totalPages}
      </span>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          <ChevronLeft className="h-4 w-4" /> Prev
        </Button>
        <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
          Next <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon = Inbox, title = 'Nothing here yet', description = '', action = null }) {
  return (
    <Card className="p-10 text-center flex flex-col items-center justify-center">
      <div className="h-12 w-12 rounded-2xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mb-3">
        <Icon className="h-6 w-6" />
      </div>
      <h4 className="text-base font-semibold text-[#0F172A]">{title}</h4>
      {description && <p className="text-sm text-[#64748B] mt-1 max-w-md">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </Card>
  );
}

export function LoadingSkeleton({ count = 3, type = 'card' }) {
  if (type === 'table') {
    return (
      <Card className="p-5 space-y-3">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="h-10 rounded-lg bg-[#E2E8F0]/60 animate-pulse" />
        ))}
      </Card>
    );
  }
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <Card key={i} className="overflow-hidden">
          <div className="h-44 bg-[#E2E8F0]/70 animate-pulse" />
          <div className="p-5 space-y-3">
            <div className="h-4 w-1/3 bg-[#E2E8F0]/70 rounded animate-pulse" />
            <div className="h-5 w-3/4 bg-[#E2E8F0]/70 rounded animate-pulse" />
            <div className="h-4 w-full bg-[#E2E8F0]/50 rounded animate-pulse" />
          </div>
        </Card>
      ))}
    </div>
  );
}

export function ErrorState({ message = 'Something went wrong while loading data.', onRetry = null }) {
  return (
    <Card className="p-8 text-center border-[#FECACA] bg-[#FEF2F2]/40">
      <AlertCircle className="h-8 w-8 text-[#DC2626] mx-auto mb-2" />
      <p className="text-sm font-medium text-[#991B1B]">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="mt-3">
          <RefreshCw className="h-3.5 w-3.5" /> Retry
        </Button>
      )}
    </Card>
  );
}

export function FileUploader({ label = 'Upload File', accept, onFileSelect, selectedFile }) {
  return (
    <div>
      {label && <label className="block text-xs font-semibold text-[#334155] mb-1.5">{label}</label>}
      <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-5 cursor-pointer hover:border-[#2563EB] transition-colors">
        <UploadCloud className="h-6 w-6 text-[#2563EB] mb-1.5" />
        <span className="text-sm font-medium text-[#0F172A]">
          {selectedFile ? selectedFile.name : 'Click to choose file'}
        </span>
        <span className="text-xs text-[#64748B] mt-0.5">
          {selectedFile ? `${(selectedFile.size / 1024).toFixed(1)} KB` : 'ZIP, PDF, PPTX, SQL, PNG, JPG'}
        </span>
        <input
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => onFileSelect(e.target.files?.[0] || null)}
        />
      </label>
    </div>
  );
}
