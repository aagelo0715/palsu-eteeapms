"use client";

import React, { useState, useEffect } from "react";
import { User, Program, AcademicYear, Role } from "@/lib/types";
import { ROLE_CONFIGS } from "@/components/PersonaSwitcher";
import {
  ShieldCheck,
  Users,
  GraduationCap,
  Calendar,
  Database,
  UserPlus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Sparkles,
  Server,
} from "lucide-react";

export default function AdminDashboardPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRole, setSelectedRole] = useState<string>("ALL");

  // New user form state with separated name fields & titles
  const [showAddModal, setShowAddModal] = useState(false);
  const [newUserPrefix, setNewUserPrefix] = useState("");
  const [newUserFirstName, setNewUserFirstName] = useState("");
  const [newUserMiddleName, setNewUserMiddleName] = useState("");
  const [newUserLastName, setNewUserLastName] = useState("");
  const [newUserNameExt, setNewUserNameExt] = useState("");
  const [newUserSuffixTitle, setNewUserSuffixTitle] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserRole, setNewUserRole] = useState<Role>("STUDENT");
  const [newUserDept, setNewUserDept] = useState("");
  const [newUserPhone, setNewUserPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  const fetchData = async () => {
    try {
      const [uRes, pRes, bRes] = await Promise.all([
        fetch("/api/users"),
        fetch("/api/programs"),
        fetch("/api/blocks"),
      ]);
      const [uData, pData, bData] = await Promise.all([
        uRes.json(),
        pRes.json(),
        bRes.json(),
      ]);

      if (uData.users) setUsers(uData.users);
      if (pData.programs) setPrograms(pData.programs);
      if (bData.academicYears) setAcademicYears(bData.academicYears);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prefixTitle: newUserPrefix || null,
          firstName: newUserFirstName,
          middleName: newUserMiddleName || null,
          lastName: newUserLastName,
          nameExtension: newUserNameExt || null,
          suffixTitle: newUserSuffixTitle || null,
          email: newUserEmail,
          role: newUserRole,
          department: newUserDept,
          phone: newUserPhone,
        }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setUsers([data.user, ...users]);
        setShowAddModal(false);
        setNewUserPrefix("");
        setNewUserFirstName("");
        setNewUserMiddleName("");
        setNewUserLastName("");
        setNewUserNameExt("");
        setNewUserSuffixTitle("");
        setNewUserEmail("");
        setNewUserDept("");
        setNewUserPhone("");
        setFeedback({ type: "success", msg: `User ${data.user.name} created successfully!` });
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("users-updated", { detail: { user: data.user } }));
        }
      } else {
        setFeedback({ type: "error", msg: data.error || "Failed to create user." });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteUser = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete user "${name}"?`)) return;
    try {
      const res = await fetch(`/api/users?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        setUsers(users.filter((u) => u.id !== id));
        setFeedback({ type: "success", msg: `User "${name}" deleted.` });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = selectedRole === "ALL" || u.role === selectedRole;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="rounded-2xl psu-gradient p-6 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-400/30 text-rose-200 text-xs font-semibold mb-2">
              <img src="/palsu-logo.png" alt="PalSU" className="w-4 h-4 object-contain" />
              <span>System Administrator Control Center</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Institutional System Administration
            </h1>
            <p className="text-blue-100/80 text-sm mt-1 max-w-2xl">
              Manage institutional user accounts, degree programs, academic blocks, role permissions, and academic records.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold text-sm shadow-md transition-all hover:scale-105"
            >
              <UserPlus className="w-4 h-4" />
              <span>Add User</span>
            </button>
          </div>
        </div>

        {/* Decorative corner glow */}
        <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Feedback Alert */}
      {feedback && (
        <div
          className={`flex items-center justify-between p-4 rounded-xl text-sm font-medium border ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-900 border-emerald-200"
              : "bg-rose-50 text-rose-900 border-rose-200"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600" />
            )}
            <span>{feedback.msg}</span>
          </div>
          <button
            onClick={() => setFeedback(null)}
            className="text-slate-400 hover:text-slate-600 text-xs font-bold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Total Users
            </span>
            <div className="p-2 rounded-lg bg-blue-50 text-blue-700">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">{users.length}</div>
          <div className="text-xs text-slate-500 mt-1">Across 5 permission roles</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Degree Programs
            </span>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-700">
              <GraduationCap className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">
            {programs.length} Active
          </div>
          <div className="text-xs text-slate-500 mt-1">CHED ETEEAP Authorized</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Academic Term
            </span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700">
              <Calendar className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">
            AY 2025-2026
          </div>
          <div className="text-xs text-emerald-600 font-semibold mt-1">
            ● Block 1 In Progress (Aug 31 – Oct 3)
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              System Status
            </span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="text-base font-black text-slate-900 mt-2">
            Active &amp; Operational
          </div>
          <div className="text-xs text-slate-500 mt-1">PalSU ETEEAP Services Online</div>
        </div>
      </div>

      {/* User Management Section */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden" id="users">
        <div className="p-5 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">User Management Directory</h2>
            <p className="text-xs text-slate-500">
              Create, inspect, and update roles across all 5 institutional tiers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-56"
            />
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="ALL">All Roles</option>
              <option value="SYSTEM_ADMIN">System Admin</option>
              <option value="ETEEAP_DIRECTOR">ETEEAP Director</option>
              <option value="OFFICE_STAFF">Office Staff</option>
              <option value="TEACHER">Teacher</option>
              <option value="STUDENT">Student</option>
            </select>
          </div>
        </div>

        {/* Users Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/80 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">User & Contact</th>
                <th className="px-4 py-3">Role Tier</th>
                <th className="px-4 py-3">Department / Track</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map((u) => {
                const cfg = ROLE_CONFIGS[u.role] || ROLE_CONFIGS.STUDENT;
                const Icon = cfg.icon;

                return (
                  <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            u.avatar ||
                            "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100"
                          }
                          alt={u.name}
                          className="w-9 h-9 rounded-full object-cover border border-slate-200"
                        />
                        <div>
                          <div className="font-semibold text-slate-900 flex items-center gap-1.5 flex-wrap">
                            {u.prefixTitle && (
                              <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
                                {u.prefixTitle}
                              </span>
                            )}
                            <span>{u.firstName && u.lastName ? `${u.firstName} ${u.middleName ? u.middleName + ' ' : ''}${u.lastName}` : u.name}</span>
                            {u.nameExtension && (
                              <span className="text-xs font-semibold text-slate-600">
                                {u.nameExtension}
                              </span>
                            )}
                            {u.suffixTitle && (
                              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                                {u.suffixTitle}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold border ${cfg.bg}`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {cfg.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {u.department || "General Academic Unit"}
                    </td>
                    <td className="px-4 py-3">
                      {u.enrollmentStatus ? (
                        <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          {u.enrollmentStatus}
                        </span>
                      ) : (
                        <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600">
                          Active Account
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDeleteUser(u.id, u.name)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-md hover:bg-rose-50 transition-colors"
                        title="Delete User"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Programs and Config Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="programs">
        {/* Programs Overview */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-blue-900" />
              <span>ETEEAP Degree Programs</span>
            </h3>
            <span className="text-xs text-slate-500 font-medium">3 Accredited</span>
          </div>
          <div className="space-y-3">
            {programs.map((p) => (
              <div
                key={p.id}
                className="p-3.5 rounded-lg border border-slate-100 bg-slate-50/70 hover:bg-slate-50 transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-blue-900">{p.code}</span>
                  <span className="text-xs font-semibold px-2 py-0.5 bg-blue-100 text-blue-800 rounded">
                    {p.totalUnits} Units
                  </span>
                </div>
                <p className="text-xs font-medium text-slate-800 mt-1">{p.title}</p>
                {p.description && (
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{p.description}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Institutional Records Management */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4" id="config">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Database className="w-5 h-5 text-emerald-700" />
              <span>ETEEAP Academic Records Storage</span>
            </h3>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              Synchronized
            </span>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Secure institutional data storage for degree curricula, candidate accreditation documents, equivalency evaluations, and official class rosters.
          </p>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Records Service:</span>
              <span className="font-semibold text-slate-800">PalSU Institutional Database</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Security Tier:</span>
              <span className="font-semibold text-slate-800">Role-Based Access Control</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Academic Term:</span>
              <span className="font-semibold text-slate-800">AY 2025-2026 (Block 1 Active: Aug 31 – Oct 3)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">System Status:</span>
              <span className="font-semibold text-slate-800">Online &amp; Operational</span>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={async () => {
                if (confirm("Restore default institutional records and reset state?")) {
                  await fetch("/api/reset", { method: "POST" });
                  window.location.reload();
                }
              }}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset &amp; Restore Default Records</span>
            </button>
          </div>
        </div>
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-lg text-slate-900 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-blue-900" />
                <span>Create Institutional User</span>
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddUser} className="mt-4 space-y-3.5">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <div className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                  Personal Legal Name &amp; Professional Titles
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Prefix / Title
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Atty., Engr., Dr."
                      value={newUserPrefix}
                      onChange={(e) => setNewUserPrefix(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      First Name <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Juan"
                      value={newUserFirstName}
                      onChange={(e) => setNewUserFirstName(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Middle Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Protacio"
                      value={newUserMiddleName}
                      onChange={(e) => setNewUserMiddleName(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Last Name <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Dela Cruz"
                      value={newUserLastName}
                      onChange={(e) => setNewUserLastName(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Name Ext.
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Jr., III"
                      value={newUserNameExt}
                      onChange={(e) => setNewUserNameExt(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Suffix / Title
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. CPA, MBA, PECE"
                      value={newUserSuffixTitle}
                      onChange={(e) => setNewUserSuffixTitle(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 font-medium"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Institutional Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="mclara@palsu.edu.ph"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Role Tier
                </label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value as Role)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="SYSTEM_ADMIN">System Admin</option>
                  <option value="ETEEAP_DIRECTOR">ETEEAP Director</option>
                  <option value="OFFICE_STAFF">Office Staff</option>
                  <option value="TEACHER">Teacher / Faculty</option>
                  <option value="STUDENT">Student / Candidate</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Department / Unit
                </label>
                <input
                  type="text"
                  placeholder="e.g. College of Business"
                  value={newUserDept}
                  onChange={(e) => setNewUserDept(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Phone Contact
                </label>
                <input
                  type="text"
                  placeholder="+63 917 ..."
                  value={newUserPhone}
                  onChange={(e) => setNewUserPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-blue-900 hover:bg-blue-800 text-white shadow-sm"
                >
                  {submitting ? "Creating..." : "Save User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
