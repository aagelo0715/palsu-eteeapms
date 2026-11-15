"use client";

import React, { useState, useMemo } from "react";
import { Course, Program } from "@/lib/types";
import {
  GitBranch,
  Layers,
  Search,
  Filter,
  CheckCircle2,
  ChevronRight,
  Info,
  Edit2,
  X,
  Sparkles,
  Link2,
  ArrowRight,
  BookOpen
} from "lucide-react";

interface PrerequisiteGraphViewProps {
  program: Program | null;
  courses: Course[];
  allCourses: Course[];
  onUpdatePrerequisite?: (courseId: string, newPrereqId: string | null) => Promise<void>;
}

export default function PrerequisiteGraphView({
  program,
  courses,
  allCourses,
  onUpdatePrerequisite,
}: PrerequisiteGraphViewProps) {
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterYear, setFilterYear] = useState<string>("ALL");
  const [isEditingPrereq, setIsEditingPrereq] = useState(false);
  const [newPrereqSelection, setNewPrereqSelection] = useState<string>("");
  const [isSavingPrereq, setIsSavingPrereq] = useState(false);

  // Parse lecture vs lab units from unitsDisplay (e.g. "3/1" -> 3 Lec, 1 Lab)
  const parseLecLab = (c: Course) => {
    const total = c.units || 0;
    if (c.unitsDisplay && c.unitsDisplay.includes("/")) {
      const parts = c.unitsDisplay.split("/");
      const lec = parseFloat(parts[0]) || 0;
      const lab = parseFloat(parts[1]) || 0;
      return { lec, lab, total };
    }
    return { lec: total, lab: 0, total };
  };

  // Group courses by Year Level
  const yearLevels = useMemo(() => {
    const levels = [
      "First Year",
      "Second Year",
      "Third Year",
      "Fourth Year",
      "Fifth Year",
    ];
    const grouped: Record<string, Course[]> = {};
    levels.forEach((lvl) => (grouped[lvl] = []));
    const other: Course[] = [];

    courses.forEach((c) => {
      if (c.yearLevel && grouped[c.yearLevel]) {
        grouped[c.yearLevel].push(c);
      } else {
        other.push(c);
      }
    });

    return { grouped, other };
  }, [courses]);

  // Selected course details & dependency chain
  const selectedCourse = useMemo(() => {
    if (!selectedCourseId) return null;
    return courses.find((c) => c.id === selectedCourseId) || null;
  }, [selectedCourseId, courses]);

  // Compute ancestor chain (prerequisites up to root)
  const ancestorIds = useMemo(() => {
    if (!selectedCourse) return new Set<string>();
    const ancestors = new Set<string>();
    let currentPrereqId = selectedCourse.prerequisiteCourseId;
    while (currentPrereqId) {
      ancestors.add(currentPrereqId);
      const nextPrereq = allCourses.find((c) => c.id === currentPrereqId);
      currentPrereqId = nextPrereq?.prerequisiteCourseId || null;
    }
    return ancestors;
  }, [selectedCourse, allCourses]);

  // Compute descendant chain (courses requiring this course)
  const descendantIds = useMemo(() => {
    if (!selectedCourse) return new Set<string>();
    const descendants = new Set<string>();
    const queue = [selectedCourse.id];

    while (queue.length > 0) {
      const currentId = queue.shift()!;
      courses.forEach((c) => {
        if (c.prerequisiteCourseId === currentId && !descendants.has(c.id)) {
          descendants.add(c.id);
          queue.push(c.id);
        }
      });
    }
    return descendants;
  }, [selectedCourse, courses]);

  // Filtered courses
  const filteredCourses = useMemo(() => {
    return courses.filter((c) => {
      const matchesSearch =
        c.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.title.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesYear = filterYear === "ALL" || c.yearLevel === filterYear;
      return matchesSearch && matchesYear;
    });
  }, [courses, searchQuery, filterYear]);

  // Save prerequisite change
  const handleSavePrerequisite = async () => {
    if (!selectedCourse || !onUpdatePrerequisite) return;
    setIsSavingPrereq(true);
    try {
      await onUpdatePrerequisite(
        selectedCourse.id,
        newPrereqSelection === "NONE" ? null : newPrereqSelection
      );
      setIsEditingPrereq(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSavingPrereq(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Visual Graph Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-white border border-slate-200">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search course code or title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 font-medium focus:ring-2 focus:ring-blue-500 w-56"
            />
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-slate-400 font-semibold">Year:</span>
            <select
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
            >
              <option value="ALL">All Year Levels</option>
              <option value="First Year">First Year</option>
              <option value="Second Year">Second Year</option>
              <option value="Third Year">Third Year</option>
              <option value="Fourth Year">Fourth Year</option>
              {program?.code === "BSPetE" && <option value="Fifth Year">Fifth Year</option>}
            </select>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-blue-600 inline-block" />
            <span className="text-slate-600">Selected Node</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-amber-500 inline-block" />
            <span className="text-slate-600">Prerequisite (Upstream)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" />
            <span className="text-slate-600">Unlocked (Downstream)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-slate-300 inline-block" />
            <span className="text-slate-500">Neutral</span>
          </div>
        </div>
      </div>

      {/* Main Graph Grid with Side Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Visual Graph Canvas / Year Columns (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-inner overflow-x-auto min-h-[500px]">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-amber-400" />
                <span className="text-white">
                  Curriculum Dependency Tracks for {program?.code}
                </span>
              </div>
              <span className="text-[11px] text-slate-400">
                Click any subject node to trace dependency chain
              </span>
            </div>

            {/* Columns by Year Level */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              {Object.entries(yearLevels.grouped)
                .filter(([_, list]) => list.length > 0)
                .map(([yearLevel, yearCourses]) => (
                  <div key={yearLevel} className="space-y-3">
                    <div className="px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700 text-center">
                      <span className="text-xs font-black text-amber-300 tracking-wide uppercase">
                        {yearLevel}
                      </span>
                      <span className="text-[10px] text-slate-400 block">
                        {yearCourses.length} Subjects
                      </span>
                    </div>

                    <div className="space-y-2">
                      {yearCourses.map((c) => {
                        const isSelected = selectedCourseId === c.id;
                        const isAncestor = ancestorIds.has(c.id);
                        const isDescendant = descendantIds.has(c.id);
                        const { lec, lab, total } = parseLecLab(c);

                        let nodeBorder = "border-slate-800 hover:border-slate-600 bg-slate-800/60";
                        let badgeBg = "bg-slate-700 text-slate-300";
                        if (isSelected) {
                          nodeBorder = "border-blue-500 bg-blue-950/80 ring-2 ring-blue-500 shadow-lg shadow-blue-500/20";
                          badgeBg = "bg-blue-600 text-white";
                        } else if (isAncestor) {
                          nodeBorder = "border-amber-400 bg-amber-950/60 ring-1 ring-amber-400";
                          badgeBg = "bg-amber-500 text-slate-950";
                        } else if (isDescendant) {
                          nodeBorder = "border-emerald-400 bg-emerald-950/60 ring-1 ring-emerald-400";
                          badgeBg = "bg-emerald-500 text-slate-950";
                        }

                        return (
                          <div
                            key={c.id}
                            onClick={() => {
                              setSelectedCourseId(c.id);
                              setNewPrereqSelection(c.prerequisiteCourseId || "NONE");
                              setIsEditingPrereq(false);
                            }}
                            className={`p-3 rounded-xl border text-left cursor-pointer transition-all duration-200 transform hover:-translate-y-0.5 ${nodeBorder}`}
                          >
                            <div className="flex items-start justify-between gap-1">
                              <div>
                                <span className="font-extrabold text-xs text-white block">
                                  {c.code}
                                </span>
                                <span className="text-[11px] text-slate-300 line-clamp-1">
                                  {c.title}
                                </span>
                              </div>
                              <span className={`px-1.5 py-0.5 rounded text-[10px] font-black shrink-0 ${badgeBg}`}>
                                {total}u
                              </span>
                            </div>

                            {/* Lecture / Lab breakdown & Prereq indicator */}
                            <div className="mt-2 pt-2 border-t border-slate-700/50 flex items-center justify-between text-[10px]">
                              <span className="text-slate-400">
                                {lab > 0 ? `${lec}L / ${lab}Lab` : `${lec} Lec`}
                              </span>

                              {c.prerequisiteCourseId || c.prerequisiteText ? (
                                <span className="flex items-center gap-1 font-bold text-amber-400">
                                  <Link2 className="w-3 h-3" />
                                  <span>Has Prereq</span>
                                </span>
                              ) : (
                                <span className="text-slate-500">Root</span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* Node Inspector & Prerequisite Chain Detail (1 col) */}
        <div className="space-y-4">
          {selectedCourse ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4 sticky top-6">
              <div className="flex items-start justify-between pb-3 border-b border-slate-100">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-900 text-xs font-bold mb-1">
                    <span>Selected Course Node</span>
                  </div>
                  <h4 className="text-lg font-black text-slate-900">{selectedCourse.code}</h4>
                  <p className="text-xs text-slate-600 font-medium">{selectedCourse.title}</p>
                </div>
                <button
                  onClick={() => setSelectedCourseId(null)}
                  className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Units & Breakdown */}
              <div className="grid grid-cols-3 gap-2 text-center p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Total</span>
                  <span className="text-sm font-black text-slate-900">{selectedCourse.units} Units</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Lecture</span>
                  <span className="text-sm font-bold text-blue-900">{parseLecLab(selectedCourse).lec} hrs</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Laboratory</span>
                  <span className="text-sm font-bold text-purple-900">{parseLecLab(selectedCourse).lab} hrs</span>
                </div>
              </div>

              {/* Prerequisite (Upstream Chain) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                    <span>Direct Enforced Prerequisite:</span>
                  </span>
                  {onUpdatePrerequisite && (
                    <button
                      onClick={() => {
                        setIsEditingPrereq(!isEditingPrereq);
                        setNewPrereqSelection(selectedCourse.prerequisiteCourseId || "NONE");
                      }}
                      className="text-[11px] font-bold text-blue-700 hover:text-blue-900 flex items-center gap-1"
                    >
                      <Edit2 className="w-3 h-3" />
                      <span>{isEditingPrereq ? "Cancel" : "Change Prereq"}</span>
                    </button>
                  )}
                </div>

                {isEditingPrereq ? (
                  <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-300 space-y-2">
                    <label className="text-[11px] font-bold text-slate-700 block">
                      Assign New Prerequisite Course:
                    </label>
                    <select
                      value={newPrereqSelection}
                      onChange={(e) => setNewPrereqSelection(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                    >
                      <option value="NONE">— None (Entry Level / Root Subject) —</option>
                      {courses
                        .filter((c) => c.id !== selectedCourse.id)
                        .map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.code} — {c.title} ({c.yearLevel || "Course"})
                          </option>
                        ))}
                    </select>

                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setIsEditingPrereq(false)}
                        className="px-2.5 py-1 rounded text-xs text-slate-600 hover:bg-slate-200"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleSavePrerequisite}
                        disabled={isSavingPrereq}
                        className="px-3 py-1 rounded bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-sm"
                      >
                        {isSavingPrereq ? "Saving..." : "Save Prerequisite"}
                      </button>
                    </div>
                  </div>
                ) : selectedCourse.prerequisiteCourseId || selectedCourse.prerequisiteText ? (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs space-y-1">
                    <div className="flex items-center gap-1.5 text-amber-900 font-extrabold">
                      <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>
                        {selectedCourse.prerequisiteText ||
                          allCourses.find((c) => c.id === selectedCourse.prerequisiteCourseId)?.code ||
                          "Prerequisite Course"}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600">
                      {allCourses.find((c) => c.id === selectedCourse.prerequisiteCourseId)?.title ||
                        "Must be satisfied or credited before candidate can register for this class."}
                    </p>
                  </div>
                ) : (
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 italic">
                    No prerequisite required. Open for initial enrollment.
                  </div>
                )}
              </div>

              {/* Dependent Courses (Downstream Chain) */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                  <span>Unlocks Dependent Subjects ({descendantIds.size}):</span>
                </span>

                {descendantIds.size > 0 ? (
                  <div className="space-y-1.5 max-h-48 overflow-y-auto">
                    {Array.from(descendantIds).map((depId) => {
                      const dep = courses.find((c) => c.id === depId);
                      if (!dep) return null;
                      return (
                        <div
                          key={dep.id}
                          onClick={() => setSelectedCourseId(dep.id)}
                          className="p-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-xs flex items-center justify-between cursor-pointer transition-colors"
                        >
                          <div>
                            <span className="font-extrabold text-emerald-950">{dep.code}</span>
                            <span className="text-[11px] text-slate-600 block truncate max-w-[160px]">
                              {dep.title}
                            </span>
                          </div>
                          <ChevronRight className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-400 italic">
                    Terminal course. No downstream subjects depend on this.
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-white border-2 border-dashed border-slate-300 p-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-900 flex items-center justify-center mx-auto">
                <GitBranch className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-sm text-slate-800">
                Interactive Prerequisite Explorer
              </h4>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Select any course node on the graph to inspect its lecture/lab breakdown, ancestor prerequisites, and unlocked dependent tracks.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

