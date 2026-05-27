"use client";

import React, { useState, useEffect } from "react";
import { format, subDays, startOfDay } from "date-fns";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { GlassCard } from "@/components/ui/glass-card";

interface Submission {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  roleInterest: string;
  resumeUrl: string;
  status: "PENDING" | "REVIEWED";
  createdAt: string;
}

interface ChartProps {
  submissions: Submission[];
}

export function SubmissionsChart({ submissions }: ChartProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // 1. Compute past 7 days line-chart trends data
  const trendsData = React.useMemo(() => {
    const datesMap = new Map<string, number>();
    
    // Initialize past 7 days with 0
    for (let i = 6; i >= 0; i--) {
      const dateStr = format(subDays(new Date(), i), "MMM dd");
      datesMap.set(dateStr, 0);
    }

    // Populate with real data
    submissions.forEach((s) => {
      const dateStr = format(new Date(s.createdAt), "MMM dd");
      if (datesMap.has(dateStr)) {
        datesMap.set(dateStr, (datesMap.get(dateStr) || 0) + 1);
      }
    });

    return Array.from(datesMap.entries()).map(([date, count]) => ({
      date,
      "Submissions": count,
    }));
  }, [submissions]);

  // 2. Compute role interests pie-chart ratios
  const roleDistributionData = React.useMemo(() => {
    const distribution: Record<string, number> = {};
    submissions.forEach((s) => {
      distribution[s.roleInterest] = (distribution[s.roleInterest] || 0) + 1;
    });

    return Object.entries(distribution).map(([role, value]) => ({
      name: role,
      value,
    }));
  }, [submissions]);

  const PIE_COLORS = ["#E91E8C", "#9B59B6", "#4285F4", "#34A853"];

  if (!mounted) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[320px]">
        <div className="glass-effect rounded-2xl flex items-center justify-center">
          <p className="text-muted-foreground animate-pulse text-sm">Loading Trend charts...</p>
        </div>
        <div className="glass-effect rounded-2xl flex items-center justify-center">
          <p className="text-muted-foreground animate-pulse text-sm">Loading distribution ratios...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      
      {/* 1. Line Chart Trends */}
      <GlassCard className="bg-card/45 p-6 border-primary/10 shadow shadow-primary/5 flex flex-col h-[360px]" hoverEffect={false}>
        <div className="mb-4 text-left">
          <h3 className="text-base font-bold text-foreground font-heading">
            Application Submissions Trend
          </h3>
          <p className="text-xs text-muted-foreground">Volume of registrations over the past 7 days</p>
        </div>
        
        <div className="flex-grow w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(233,30,140,0.05)" />
              <XAxis dataKey="date" stroke="currentColor" className="text-xs text-muted-foreground" />
              <YAxis stroke="currentColor" className="text-xs text-muted-foreground" allowDecimals={false} />
              <Tooltip
                contentStyle={{
                  background: "var(--toast-bg)",
                  border: "1px solid var(--toast-border)",
                  borderRadius: "12px",
                  fontSize: "12px",
                  fontFamily: "var(--font-body)",
                }}
              />
              <Line
                type="monotone"
                dataKey="Submissions"
                stroke="#E91E8C"
                strokeWidth={3}
                activeDot={{ r: 6 }}
                dot={{ strokeWidth: 2, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      {/* 2. Pie Chart Roles */}
      <GlassCard className="bg-card/45 p-6 border-primary/10 shadow shadow-primary/5 flex flex-col h-[360px]" hoverEffect={false}>
        <div className="mb-4 text-left">
          <h3 className="text-base font-bold text-foreground font-heading">
            Role Interest Breakdown
          </h3>
          <p className="text-xs text-muted-foreground">Ratio of candidates seeking specific connect roles</p>
        </div>

        <div className="flex-grow w-full flex items-center justify-center">
          {roleDistributionData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={roleDistributionData}
                  cx="50%"
                  cy="45%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {roleDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "var(--toast-bg)",
                    border: "1px solid var(--toast-border)",
                    borderRadius: "12px",
                    fontSize: "12px",
                    fontFamily: "var(--font-body)",
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  iconType="circle"
                  iconSize={10}
                  className="text-xs text-muted-foreground font-semibold"
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-sm text-muted-foreground font-medium flex items-center justify-center h-full">
              No registration data available to map
            </div>
          )}
        </div>
      </GlassCard>

    </div>
  );
}
export default SubmissionsChart;
