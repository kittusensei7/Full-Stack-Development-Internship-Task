"use client";

import React, { useEffect, useState, useCallback } from "react";
import { SubmissionsTable } from "./submissions-table";
import { SubmissionsChart } from "./submissions-chart";
import { TableSkeleton, ChartSkeleton } from "@/components/ui/spinner";
import { GlassCard } from "@/components/ui/glass-card";
import { ClipboardList, AlertCircle, FileCheck2, Lightbulb, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";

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

export default function AdminDashboard() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch submissions from protected API endpoint
  const fetchSubmissions = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const response = await fetch("/api/admin/submissions");
      if (!response.ok) {
        throw new Error("Failed to load submissions. Please ensure you are authorized.");
      }
      const data = await response.json();
      setSubmissions(data.submissions || []);
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Unauthorized access.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  // Compute metric cards stats
  const metrics = React.useMemo(() => {
    const total = submissions.length;
    const pending = submissions.filter((s) => s.status === "PENDING").length;
    const reviewed = submissions.filter((s) => s.status === "REVIEWED").length;
    const mentors = submissions.filter((s) => s.roleInterest === "Mentor").length;

    return { total, pending, reviewed, mentors };
  }, [submissions]);

  return (
    <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-grow">
      {/* Visual Background Blurs */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 rounded-full bg-primary/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 rounded-full bg-secondary/5 blur-[120px] pointer-events-none" />

      <div className="space-y-10">
        
        {/* Header bar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-primary/10 pb-6">
          <div className="text-left">
            <h1 className="text-3xl font-heading font-extrabold text-gradient">
              Administrative Control Portal
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Monitor submissions, analyze applicant interest trends, and update candidate reviews.
            </p>
          </div>
          
          <button
            onClick={() => {
              fetchSubmissions(true);
              toast.success("Metrics and tables refreshed!");
            }}
            className="flex items-center gap-2 px-4 py-2.5 bg-secondary/10 hover:bg-secondary/20 text-secondary border border-secondary/15 rounded-xl text-xs font-bold transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-secondary/50"
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            Refresh Data
          </button>
        </div>

        {isLoading ? (
          /* SKELETON LOADER PANEL */
          <div className="space-y-10">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, idx) => (
                <GlassCard key={idx} className="bg-card/45 p-6 h-28 space-y-4" hoverEffect={false}>
                  <div className="animate-pulse flex items-center space-x-4">
                    <div className="rounded-full bg-muted h-10 w-10" />
                    <div className="flex-1 space-y-2 py-1">
                      <div className="h-4 bg-muted rounded w-3/4" />
                      <div className="h-4 bg-muted rounded w-1/2" />
                    </div>
                  </div>
                </GlassCard>
              ))}
            </div>
            <ChartSkeleton />
            <TableSkeleton />
          </div>
        ) : (
          /* LIVE DASHBOARD PANEL */
          <div className="space-y-10">
            
            {/* 1. METRICS CARDS */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Total submissions card */}
              <GlassCard className="bg-card/45 p-6 flex items-center gap-4 border-primary/10 shadow-sm" hoverEffect={true}>
                <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center flex-shrink-0 shadow shadow-primary/5">
                  <ClipboardList className="h-6 w-6" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Total</p>
                  <p className="text-2xl sm:text-3xl font-heading font-extrabold text-foreground mt-0.5">{metrics.total}</p>
                </div>
              </GlassCard>

              {/* Pending submissions card */}
              <GlassCard className="bg-card/45 p-6 flex items-center gap-4 border-primary/10 shadow-sm" hoverEffect={true}>
                <div className="h-12 w-12 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center flex-shrink-0 shadow shadow-amber-500/5">
                  <AlertCircle className="h-6 w-6" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Pending</p>
                  <p className="text-2xl sm:text-3xl font-heading font-extrabold text-foreground mt-0.5">{metrics.pending}</p>
                </div>
              </GlassCard>

              {/* Reviewed submissions card */}
              <GlassCard className="bg-card/45 p-6 flex items-center gap-4 border-primary/10 shadow-sm" hoverEffect={true}>
                <div className="h-12 w-12 rounded-xl bg-green-500/10 text-green-500 flex items-center justify-center flex-shrink-0 shadow shadow-green-500/5">
                  <FileCheck2 className="h-6 w-6" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Reviewed</p>
                  <p className="text-2xl sm:text-3xl font-heading font-extrabold text-foreground mt-0.5">{metrics.reviewed}</p>
                </div>
              </GlassCard>

              {/* Mentor applicants card */}
              <GlassCard className="bg-card/45 p-6 flex items-center gap-4 border-primary/10 shadow-sm" hoverEffect={true}>
                <div className="h-12 w-12 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center flex-shrink-0 shadow shadow-secondary/5">
                  <Lightbulb className="h-6 w-6" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Mentors</p>
                  <p className="text-2xl sm:text-3xl font-heading font-extrabold text-foreground mt-0.5">{metrics.mentors}</p>
                </div>
              </GlassCard>
            </div>

            {/* 2. RECHARTS GRAPHS PANEL */}
            <SubmissionsChart submissions={submissions} />

            {/* 3. SUBMISSIONS TABLE GRID */}
            <div className="space-y-4 text-left">
              <h2 className="text-xl font-heading font-bold text-foreground">
                Registered Applications List
              </h2>
              <SubmissionsTable initialSubmissions={submissions} onRefresh={() => fetchSubmissions(true)} />
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
