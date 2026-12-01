import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { IndianRupee, ShoppingCart, Users, FolderCode, CalendarClock, LifeBuoy, Award } from 'lucide-react';
import { adminApi } from '../../services/marketplaceApi';
import { formatINR, formatDateIST } from '../../lib/utils';
import { Badge, Card } from '../../components/ui/primitives';
import { DataTable, LoadingSkeleton } from '../../components/shared/DataFeedback';

const COLORS = ['#14213D', '#2563EB', '#7C3AED', '#16A34A', '#F59E0B'];

export default function AdminDashboardPage() {
  const { data, isLoading } = useQuery({ queryKey: ['admin-dashboard'], queryFn: adminApi.getDashboard });
  if (isLoading) return <LoadingSkeleton count={4} />;

  const d = data?.data || {};
  const k = d.kpis || {};
  const charts = d.charts || {};
  const tables = d.tables || {};

  const kpiCards = [
    { label: 'Total Revenue', value: formatINR(k.totalRevenue), sub: `This month: ${formatINR(k.monthlyRevenue)}`, icon: IndianRupee },
    { label: 'Orders & Payments', value: k.totalOrders || 0, sub: `${k.successfulPayments || 0} paid • ${k.pendingPayments || 0} pending`, icon: ShoppingCart },
    { label: 'Students', value: k.totalStudents || 0, sub: `+${k.newStudents || 0} this month`, icon: Users },
    { label: 'Published Projects', value: `${k.publishedProjects || 0} / ${k.totalProjects || 0}`, sub: 'Catalog items', icon: FolderCode },
    { label: 'Consultations', value: k.totalConsultations || 0, sub: `${k.pendingConsultations || 0} pending`, icon: CalendarClock },
    { label: 'Open Support Tickets', value: k.openSupportTickets || 0, sub: 'Active student requests', icon: LifeBuoy },
    { label: 'Certificates Issued', value: k.certificatesIssued || 0, sub: 'Verified service completions', icon: Award },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-extrabold text-[#14213D]">Admin Overview</h2>
        <p className="text-xs text-[#64748B]">Real-time marketplace metrics, revenue analytics, and pending operations</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label} className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#64748B]">{card.label}</span>
                <div className="h-8 w-8 rounded-lg bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="text-2xl font-extrabold text-[#14213D] mt-2">{card.value}</p>
              <p className="text-[11px] text-[#64748B] mt-1">{card.sub}</p>
            </Card>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <h3 className="text-sm font-bold text-[#14213D] mb-4">Project Sales by Programming Language</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.salesByLanguage || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="sales" fill="#2563EB" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-bold text-[#14213D] mb-4">Monthly Revenue Trend (INR)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts.monthlyRevenue || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="revenue" stroke="#7C3AED" strokeWidth={2.5} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-bold text-[#14213D] mb-4">Best-Selling Projects</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.bestSellingProjects || []} layout="vertical" margin={{ left: 30 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" width={140} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="sales" fill="#14213D" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-bold text-[#14213D] mb-4">Package-Wise Sales Distribution</h3>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={charts.packageWiseSales || []} dataKey="count" nameKey="tier" cx="50%" cy="50%" outerRadius={85} label>
                  {(charts.packageWiseSales || []).map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#14213D]">Recent Orders</h3>
            <Link to="/admin/orders" className="text-xs font-semibold text-[#2563EB] hover:underline">Manage all</Link>
          </div>
          <DataTable
            data={tables.recentOrders || []}
            columns={[
              { key: 'orderNumber', label: 'Order', render: (o) => <span className="font-semibold">{o.orderNumber}</span> },
              { key: 'student', label: 'Student', render: (o) => o.student?.fullName || '—' },
              { key: 'totalAmount', label: 'Total', render: (o) => formatINR(o.totalAmount) },
              { key: 'status', label: 'Status', render: (o) => <Badge variant={o.status === 'PAID' ? 'success' : 'warning'}>{o.status}</Badge> },
            ]}
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#14213D]">Recent Audit Activity</h3>
          </div>
          <DataTable
            data={tables.recentActivities || []}
            columns={[
              { key: 'action', label: 'Action', render: (a) => <Badge variant="blue">{a.action}</Badge> },
              { key: 'actor', label: 'Actor', render: (a) => a.actor?.fullName || 'System' },
              { key: 'entityType', label: 'Entity' },
              { key: 'createdAt', label: 'Time (IST)', render: (a) => formatDateIST(a.createdAt, true) },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
