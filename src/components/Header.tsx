import React, { useEffect, useState } from "react";
import { BookOpen, Activity, AlertCircle } from "lucide-react";

export default function Header() {
  const [status, setStatus] = useState<"connecting" | "online" | "offline">("connecting");

  useEffect(() => {
    fetch("/api/health")
      .then((res) => {
        if (res.ok) {
          setStatus("online");
        } else {
          setStatus("offline");
        }
      })
      .catch(() => {
        setStatus("offline");
      });
  }, []);

  return (
    <header className="border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-slate-900 text-white rounded-xl shadow-md shadow-slate-900/10">
            <BookOpen className="h-6 w-6" id="header-logo-icon" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              Strict Scopus & SINTA Reviewer
              <span className="text-xs bg-slate-100 text-slate-800 px-2 py-0.5 rounded-full font-semibold border border-slate-200">
                Standar 2026
              </span>
            </h1>
            <p className="text-sm text-slate-500">
              Asesor Jurnal Akademik Indonesia & Sparring Partner Manuskrip Jurnal Q1 yang Kritis & Tidak Kompromi.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 self-stretch sm:self-auto justify-center">
          <div className="flex items-center gap-2">
            {status === "connecting" && (
              <>
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                </span>
                <span className="text-xs text-slate-600 font-medium">Menghubungkan ke Asesor...</span>
              </>
            )}
            {status === "online" && (
              <>
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-xs text-slate-700 font-semibold flex items-center gap-1">
                  <Activity className="h-3.5 w-3.5 text-emerald-600 inline" />
                  Asesor Aktif (Q1 & SINTA)
                </span>
              </>
            )}
            {status === "offline" && (
              <>
                <AlertCircle className="h-4 w-4 text-red-500" />
                <span className="text-xs text-red-600 font-semibold">Gagal Menghubungkan</span>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
