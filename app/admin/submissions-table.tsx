"use client";

import React, { useState, useMemo } from "react";
import { format } from "date-fns";
import {
  Search,
  Filter,
  ArrowUpDown,
  Download,
  CheckCircle2,
  AlertCircle,
  Trash2,
  ExternalLink,
  Eye,
} from "lucide-react";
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

interface TableProps {
  initialSubmissions: Submission[];
  onRefresh: () => void;
}

export function SubmissionsTable({ initialSubmissions, onRefresh }: TableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortField, setSortField] = useState<"name" | "createdAt" | "status">("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Toggle status between pending and reviewed
  const handleToggleStatus = async (id: string, currentStatus: "PENDING" | "REVIEWED") => {
    const nextStatus = currentStatus === "PENDING" ? "REVIEWED" : "PENDING";
    const loadingToast = toast.loading("Updating status...");
    
    try {
      const response = await fetch(`/api/admin/submissions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (!response.ok) throw new Error("Status update failed");

      toast.success("Submission status updated!", { id: loadingToast });
      onRefresh();
    } catch (error) {
      toast.error("Failed to update status", { id: loadingToast });
    }
  };

  // Delete submission
  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this submission? This action is permanent.")) return;
    const loadingToast = toast.loading("Deleting record...");

    try {
      const response = await fetch(`/api/admin/submissions/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Deletion failed");

      toast.success("Record deleted successfully!", { id: loadingToast });
      onRefresh();
    } catch (error) {
      toast.error("Failed to delete record", { id: loadingToast });
    }
  };

  // Export as CSV
  const handleExportCSV = () => {
    if (initialSubmissions.length === 0) {
      toast.error("No submissions available to export");
      return;
    }

    const headers = ["ID", "Name", "Email", "Phone", "Message", "Role Interest", "Resume URL", "Status", "Created At"];
    const rows = initialSubmissions.map((s) => [
      s.id,
      `"${s.name.replace(/"/g, '""')}"`,
      s.email,
      s.phone,
      `"${s.message.replace(/"/g, '""')}"`,
      s.roleInterest,
      s.resumeUrl,
      s.status,
      format(new Date(s.createdAt), "yyyy-MM-dd HH:mm:ss"),
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `she_can_submissions_${format(new Date(), "yyyy_MM_dd")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success("CSV spreadsheet exported!");
  };

  // Sorting Handler
  const handleSort = (field: "name" | "createdAt" | "status") => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  // Filtered and Sorted Array mapping
  const processedSubmissions = useMemo(() => {
    return initialSubmissions
      .filter((s) => {
        const matchesSearch =
          s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.message.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesRole = roleFilter === "" || s.roleInterest === roleFilter;
        const matchesStatus = statusFilter === "" || s.status === statusFilter;

        return matchesSearch && matchesRole && matchesStatus;
      })
      .sort((a, b) => {
        let valA: any = a[sortField];
        let valB: any = b[sortField];

        if (sortField === "createdAt") {
          valA = new Date(a.createdAt).getTime();
          valB = new Date(b.createdAt).getTime();
        }

        if (valA < valB) return sortOrder === "asc" ? -1 : 1;
        if (valA > valB) return sortOrder === "asc" ? 1 : -1;
        return 0;
      });
  }, [initialSubmissions, searchTerm, roleFilter, statusFilter, sortField, sortOrder]);

  return (
    <div className="space-y-6">
      {/* Search and Filters panel */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-center">
        {/* Search */}
        <div className="relative sm:col-span-2">
          <Search className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by name, email, keywords..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-primary/10 bg-background/50 focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Role Filter */}
        <div>
          <select
            className="w-full px-3 py-2.5 rounded-xl border border-primary/10 bg-background/50 focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm transition-all"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="">All Roles</option>
            <option value="Mentee">Mentee</option>
            <option value="Mentor">Mentor</option>
            <option value="Volunteer">Volunteer</option>
            <option value="Technical Trainer">Trainer</option>
          </select>
        </div>

        {/* Status Filter */}
        <div>
          <select
            className="w-full px-3 py-2.5 rounded-xl border border-primary/10 bg-background/50 focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm transition-all"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="REVIEWED">Reviewed</option>
          </select>
        </div>
      </div>

      {/* Action Header bar */}
      <div className="flex justify-between items-center bg-primary/5 p-4 rounded-xl border border-primary/10">
        <span className="text-sm font-semibold text-muted-foreground">
          Showing {processedSubmissions.length} of {initialSubmissions.length} record(s)
        </span>
        <button
          onClick={handleExportCSV}
          className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-xl text-xs font-bold transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </button>
      </div>

      {/* Submissions Table layout */}
      <div className="border border-primary/10 rounded-2xl overflow-hidden glass-effect bg-card/25 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-primary/5 border-b border-primary/10 text-muted-foreground font-semibold">
                <th className="p-4 cursor-pointer hover:text-primary transition-colors" onClick={() => handleSort("name")}>
                  <span className="flex items-center gap-1">
                    Candidate Info
                    <ArrowUpDown className="h-3.5 w-3.5" />
                  </span>
                </th>
                <th className="p-4">Contact Detail</th>
                <th className="p-4">Role Interest</th>
                <th className="p-4 cursor-pointer hover:text-primary transition-colors" onClick={() => handleSort("createdAt")}>
                  <span className="flex items-center gap-1">
                    Date Submitted
                    <ArrowUpDown className="h-3.5 w-3.5" />
                  </span>
                </th>
                <th className="p-4 cursor-pointer hover:text-primary transition-colors" onClick={() => handleSort("status")}>
                  <span className="flex items-center gap-1">
                    Status
                    <ArrowUpDown className="h-3.5 w-3.5" />
                  </span>
                </th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/5">
              {processedSubmissions.length > 0 ? (
                processedSubmissions.map((s) => (
                  <tr key={s.id} className="hover:bg-primary/5 transition-colors">
                    {/* Candidate */}
                    <td className="p-4">
                      <div className="font-bold text-foreground">{s.name}</div>
                      <div className="text-xs text-muted-foreground">{s.email}</div>
                    </td>
                    
                    {/* Contacts */}
                    <td className="p-4 text-xs font-medium text-foreground/80">
                      <div>{s.phone}</div>
                    </td>

                    {/* Role */}
                    <td className="p-4">
                      <span className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-secondary/15 text-secondary border border-secondary/10">
                        {s.roleInterest}
                      </span>
                    </td>

                    {/* Submitted Date */}
                    <td className="p-4 text-xs text-muted-foreground">
                      {format(new Date(s.createdAt), "MMM dd, yyyy • hh:mm a")}
                    </td>

                    {/* Status Toggle */}
                    <td className="p-4">
                      <button
                        onClick={() => handleToggleStatus(s.id, s.status)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all border ${
                          s.status === "REVIEWED"
                            ? "bg-green-500/10 text-green-600 border-green-500/20"
                            : "bg-amber-500/10 text-amber-600 border-amber-500/20"
                        }`}
                        title="Click to toggle review state"
                      >
                        {s.status === "REVIEWED" ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Reviewed
                          </>
                        ) : (
                          <>
                            <AlertCircle className="h-3.5 w-3.5 animate-pulse" />
                            Pending
                          </>
                        )}
                      </button>
                    </td>

                    {/* Action buttons */}
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-2">
                        {/* Open Resume */}
                        <a
                          href={s.resumeUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="p-2 bg-primary/5 border border-primary/10 hover:border-primary/20 hover:bg-primary/10 text-primary rounded-xl transition-all"
                          title="Open Resume"
                        >
                          <Eye className="h-4 w-4" />
                        </a>
                        
                        {/* Delete candidate */}
                        <button
                          onClick={() => handleDelete(s.id)}
                          className="p-2 bg-destructive/5 border border-destructive/10 hover:border-destructive/20 hover:bg-destructive/10 text-destructive rounded-xl transition-all"
                          title="Delete Record"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-muted-foreground font-medium">
                    No submissions match your search parameters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
export default SubmissionsTable;
