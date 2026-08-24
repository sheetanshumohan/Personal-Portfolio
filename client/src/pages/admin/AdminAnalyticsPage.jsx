import React, { useState, useEffect } from 'react';
import { analyticsService } from '../../services/analyticsService.js';
import { Card } from '../../components/common/Card.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { Loader } from '../../components/common/Loader.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { 
  HiOutlineChartBar, 
  HiOutlineEye, 
  HiOutlineDocumentDownload, 
  HiOutlineMail, 
  HiOutlineExternalLink, 
  HiOutlineDeviceMobile,
  HiOutlineShieldCheck,
  HiOutlineClock
} from 'react-icons/hi';
import { FaGithub } from 'react-icons/fa';

export const AdminAnalyticsPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      try {
        const res = await analyticsService.getSummary();
        setData(res.data);
      } catch (err) {
        console.error('Failed to load analytics summary:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-3">
        <Loader size="xl" color="primary" />
        <p className="text-xs font-mono text-slate-400">Aggregating privacy-conscious telemetry...</p>
      </div>
    );
  }

  const maxViews = Math.max(...(data?.viewsOverTime?.map((v) => v.views) || [1]), 1);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="primary">Privacy-Preserving Telemetry</Badge>
            <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1">
              <HiOutlineShieldCheck className="w-3.5 h-3.5" />
              <span>Zero Cookies • Anonymized</span>
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Portfolio Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Real visitor interactions, project engagement, resume downloads, and conversion metrics.
          </p>
        </div>
      </div>

      {!data?.hasData ? (
        <EmptyState
          icon={<HiOutlineChartBar className="w-6 h-6" />}
          title="No visitor telemetry recorded yet"
          description="Analytics events will appear here in real-time as visitors explore your projects, view pages, and download your resume."
        />
      ) : (
        <div className="space-y-8">
          {/* 4 Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Total Page Views
                </span>
                <div className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
                  <HiOutlineEye className="w-5 h-5" />
                </div>
              </div>
              <div className="text-2xl font-bold text-slate-100">{data.totalViews}</div>
              <p className="text-xs text-slate-500 font-mono">Past 30 Days</p>
            </Card>

            <Card className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Resume Downloads
                </span>
                <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
                  <HiOutlineDocumentDownload className="w-5 h-5" />
                </div>
              </div>
              <div className="text-2xl font-bold text-slate-100">{data.resumeDownloads}</div>
              <p className="text-xs text-slate-500 font-mono">CV / Resume Interactions</p>
            </Card>

            <Card className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Contact Inquiries
                </span>
                <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
                  <HiOutlineMail className="w-5 h-5" />
                </div>
              </div>
              <div className="text-2xl font-bold text-slate-100">{data.contactSubmits}</div>
              <p className="text-xs text-emerald-400 font-mono">
                {data.conversionRate}% conversion rate
              </p>
            </Card>

            <Card className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  External Clicks
                </span>
                <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                  <HiOutlineExternalLink className="w-5 h-5" />
                </div>
              </div>
              <div className="text-2xl font-bold text-slate-100">
                {data.githubClicks + data.demoClicks}
              </div>
              <p className="text-xs text-slate-500 font-mono">
                {data.githubClicks} GitHub • {data.demoClicks} Demos
              </p>
            </Card>
          </div>

          {/* Views Over Time Chart & Top Projects */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Views Over Time (7-Day Bar Chart) */}
            <div className="lg:col-span-7 space-y-4">
              <Card className="p-6 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-200">
                    Page Views (Last 7 Days)
                  </h3>
                  <Badge variant="primary" size="sm">Active Pulse</Badge>
                </div>

                {/* SVG Bar Chart */}
                <div className="h-48 flex items-end justify-between gap-3 pt-6 pb-2 px-2 border-b border-slate-800">
                  {data.viewsOverTime?.map((item) => {
                    const heightPercent = Math.max(
                      Math.round((item.views / maxViews) * 100),
                      6
                    );
                    return (
                      <div
                        key={item.date}
                        className="flex-1 flex flex-col items-center gap-2 group h-full justify-end"
                      >
                        <span className="text-[10px] font-mono text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                          {item.views}
                        </span>
                        <div
                          style={{ height: `${heightPercent}%` }}
                          className="w-full max-w-[36px] bg-gradient-to-t from-blue-600 to-cyan-400 rounded-t-lg transition-all duration-500 hover:brightness-125"
                        />
                        <span className="text-[10px] font-mono text-slate-500 text-center truncate w-full">
                          {item.label.split(',')[0]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </div>

            {/* Top Projects */}
            <div className="lg:col-span-5 space-y-4">
              <Card className="p-6 space-y-4">
                <h3 className="text-sm font-bold text-slate-200">
                  Top Project Engagements
                </h3>

                {data.topProjects?.length === 0 ? (
                  <p className="text-xs text-slate-500">No project clicks recorded yet.</p>
                ) : (
                  <div className="divide-y divide-slate-800/80 space-y-3 pt-1">
                    {data.topProjects.map((p, idx) => (
                      <div key={p.slug} className="pt-2 flex items-center justify-between">
                        <div className="space-y-0.5">
                          <span className="text-xs font-bold text-slate-200 block truncate">
                            {p.slug}
                          </span>
                          <span className="text-[10px] font-mono text-slate-500">
                            {p.views} views • {p.demoClicks} demo clicks
                          </span>
                        </div>
                        <Badge variant="cyan" size="sm">{p.total} total</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          </div>

          {/* Device Breakdown & Recent Activity Log */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Device Breakdown */}
            <div className="lg:col-span-4 space-y-4">
              <Card className="p-6 space-y-4">
                <h3 className="text-sm font-bold text-slate-200">
                  Device Distribution
                </h3>

                <div className="space-y-3">
                  {Object.entries(data.deviceBreakdown || {}).map(([device, count]) => {
                    const pct = data.totalEvents > 0 ? Math.round((count / data.totalEvents) * 100) : 0;
                    return (
                      <div key={device} className="space-y-1">
                        <div className="flex justify-between text-xs font-medium text-slate-300 capitalize">
                          <span>{device}</span>
                          <span className="font-mono text-slate-400">{count} ({pct}%)</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-blue-500 rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </div>

            {/* Recent Live Activity Stream */}
            <div className="lg:col-span-8 space-y-4">
              <Card className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-200">
                    Live Event Stream
                  </h3>
                  <span className="text-xs font-mono text-slate-500">Real-time Events</span>
                </div>

                <div className="divide-y divide-slate-800/80 max-h-72 overflow-y-auto pr-2 space-y-2">
                  {data.recentActivity?.map((act) => (
                    <div key={act.id} className="pt-2 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            act.type === 'page_view'
                              ? 'default'
                              : act.type === 'resume_download'
                              ? 'cyan'
                              : act.type === 'contact_submit'
                              ? 'emerald'
                              : 'amber'
                          }
                          size="sm"
                        >
                          {act.type}
                        </Badge>
                        <span className="font-mono text-slate-300 truncate max-w-[200px] sm:max-w-xs">
                          {act.path} {act.target ? `(${act.target})` : ''}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 shrink-0">
                        {new Date(act.time).toLocaleTimeString()}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
