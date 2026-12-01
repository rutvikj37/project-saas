import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ShoppingBag, Download, CalendarClock, LifeBuoy, ArrowRight, Bell } from 'lucide-react';
import { studentApi } from '../../services/marketplaceApi';
import { useAuth } from '../../context/AuthContext';
import { formatDateIST } from '../../lib/utils';
import { Badge, Button, Card } from '../../components/ui/primitives';
import { ProjectCard } from '../../components/shared/MediaAndCards';
import { LoadingSkeleton, EmptyState } from '../../components/shared/DataFeedback';

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['student-dashboard'],
    queryFn: studentApi.getDashboard,
  });

  if (isLoading) return <LoadingSkeleton count={4} />;

  const dash = data?.data || {};
  const stats = dash.stats || {};

  const kpis = [
    { label: 'Total Purchased Projects', value: stats.totalPurchasedProjects || 0, icon: ShoppingBag, to: '/student/purchases' },
    { label: 'Available Download Files', value: stats.availableDownloadFilesCount || 0, icon: Download, to: '/student/downloads' },
    { label: 'Upcoming Consultations', value: stats.upcomingConsultationsCount || 0, icon: CalendarClock, to: '/student/consultations' },
    { label: 'Open Support Tickets', value: stats.openSupportTicketsCount || 0, icon: LifeBuoy, to: '/student/support' },
  ];

  const handleMarkRead = async (id) => {
    await studentApi.markNotificationRead(id);
    refetch();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#14213D]">Welcome back, {user?.fullName}</h2>
          <p className="text-sm text-[#64748B]">
            {user?.studentProfile?.collegeName || 'Student Portal'} • {user?.studentProfile?.course || ''}
          </p>
        </div>
        <div className="flex gap-2.5">
          <Link to="/projects"><Button variant="primary" size="sm">Browse Projects</Button></Link>
          <Link to="/consultations/book"><Button variant="outline" size="sm">Book Consultation</Button></Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <Link key={k.label} to={k.to}>
              <Card className="p-5 hover:shadow-elevated transition-shadow">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#64748B]">{k.label}</span>
                  <div className="h-9 w-9 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <p className="text-3xl font-extrabold text-[#14213D] mt-3">{k.value}</p>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#14213D]">Recent Purchases</h3>
            <Link to="/student/purchases" className="text-xs font-semibold text-[#2563EB] hover:underline">View all</Link>
          </div>
          {!dash.recentPurchases?.length ? (
            <EmptyState
              title="No purchased projects yet"
              description="Explore ready-made software projects and unlock instant downloads."
              action={<Link to="/projects"><Button size="sm">Explore Catalog</Button></Link>}
            />
          ) : (
            <div className="space-y-3">
              {dash.recentPurchases.map((item) => (
                <Card key={item.id} className="p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-[#14213D]">{item.projectTitleSnapshot}</p>
                    <p className="text-xs text-[#64748B]">
                      {item.packageNameSnapshot} • Order {item.order?.orderNumber}
                    </p>
                  </div>
                  <Link to="/student/downloads">
                    <Button size="sm" variant="navy"><Download className="h-3.5 w-3.5" /> Downloads</Button>
                  </Link>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#14213D] flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#2563EB]" /> Recent Notifications
            </h3>
          </div>
          <Card className="divide-y divide-[#E2E8F0]">
            {!dash.notifications?.length ? (
              <p className="p-5 text-xs text-[#64748B]">No recent notifications.</p>
            ) : (
              dash.notifications.map((n) => (
                <div key={n.id} className="p-4 flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#0F172A]">{n.title}</span>
                      {!n.isRead && <Badge variant="blue">New</Badge>}
                    </div>
                    <p className="text-xs text-[#64748B] mt-1">{n.message}</p>
                    <span className="text-[11px] text-[#94A3B8] mt-1 block">{formatDateIST(n.createdAt, true)}</span>
                  </div>
                  {!n.isRead && (
                    <button onClick={() => handleMarkRead(n.id)} className="text-[11px] font-semibold text-[#2563EB] shrink-0">
                      Mark read
                    </button>
                  )}
                </div>
              ))
            )}
          </Card>
        </div>
      </div>

      {/* Recommended Projects */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-[#14213D]">Recommended Projects</h3>
          <Link to="/projects" className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline">
            Explore Marketplace <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {(dash.recommendedProjects || []).map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      </div>
    </div>
  );
}
