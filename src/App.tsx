import React, { useState } from "react";
import mammoth from "mammoth";
import { 
  BookOpen, 
  Sparkles, 
  AlertTriangle, 
  CheckCircle, 
  BookOpenCheck, 
  FileText, 
  RefreshCw, 
  ArrowRight, 
  ShieldAlert, 
  Sliders, 
  Globe, 
  Bookmark, 
  FileEdit,
  Flame,
  Check,
  ChevronRight,
  UploadCloud,
  X,
  Layers,
  GraduationCap,
  Target,
  Cpu,
  FileCheck2,
  Link2,
  BarChart2,
  Award,
  ListChecks,
  Download,
  FileSpreadsheet
} from "lucide-react";
import { SAMPLE_MANUSCRIPTS, SampleManuscript } from "./samples";
import { ReviewResult, PolishingResult, ReviewAspectTab } from "./types";
import { exportReviewToDocx } from "./utils/docxExport";
import { exportReviewToExcel } from "./utils/excelExport";

export default function App() {
  const [manuscriptText, setManuscriptText] = useState<string>(SAMPLE_MANUSCRIPTS[0].content);
  const [targetIndex, setTargetIndex] = useState<string>("Scopus Q1");
  const [fieldOfStudy, setFieldOfStudy] = useState<string>("Computer Science & Logistics");
  const [reviewAspectParam, setReviewAspectParam] = useState<string>("Semua Aspek (360° Comprehensive Audit)");
  const [selectedAspectTab, setSelectedAspectTab] = useState<ReviewAspectTab>("all");
  const [selectedSampleId, setSelectedSampleId] = useState<string>(SAMPLE_MANUSCRIPTS[0].id);

  // File Upload states
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isReadingFile, setIsReadingFile] = useState<boolean>(false);

  // Review states
  const [isReviewing, setIsReviewing] = useState<boolean>(false);
  const [reviewResult, setReviewResult] = useState<ReviewResult | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [isExportingDocx, setIsExportingDocx] = useState<boolean>(false);
  const [isExportingExcel, setIsExportingExcel] = useState<boolean>(false);

  const handleDownloadDocx = async () => {
    if (!reviewResult) return;
    setIsExportingDocx(true);
    try {
      await exportReviewToDocx({
        reviewResult,
        manuscriptText,
        targetIndex,
        fieldOfStudy,
        uploadedFileName,
      });
    } catch (err: any) {
      console.error("Gagal mengekspor file Word:", err);
      alert("Gagal mengunduh file Word: " + (err.message || err));
    } finally {
      setIsExportingDocx(false);
    }
  };

  const handleDownloadExcel = async () => {
    if (!reviewResult) return;
    setIsExportingExcel(true);
    try {
      await exportReviewToExcel({
        reviewResult,
        targetIndex,
        fieldOfStudy,
        uploadedFileName,
      });
    } catch (err: any) {
      console.error("Gagal mengekspor file Excel:", err);
      alert("Gagal mengunduh file Excel: " + (err.message || err));
    } finally {
      setIsExportingExcel(false);
    }
  };

  // Polishing states (interactive sandbox for Academic English Polishing)
  const [polishInput, setPolishInput] = useState<string>("");
  const [isPolishing, setIsPolishing] = useState<boolean>(false);
  const [polishedResult, setPolishedResult] = useState<PolishingResult | null>(null);
  const [polishError, setPolishError] = useState<string | null>(null);
  const [polishLanguage, setPolishLanguage] = useState<string>("English (Academic)");
  const [polishNotes, setPolishNotes] = useState<string>("");

  const handleFileUpload = async (file: File) => {
    setUploadError(null);
    setIsReadingFile(true);
    setUploadedFileName(file.name);
    
    const fileExtension = file.name.split('.').pop()?.toLowerCase();
    
    if (fileExtension === 'docx') {
      try {
        const reader = new FileReader();
        reader.onload = async (e) => {
          const arrayBuffer = e.target?.result as ArrayBuffer;
          if (arrayBuffer) {
            try {
              const result = await mammoth.extractRawText({ arrayBuffer });
              if (result.value && result.value.trim()) {
                setManuscriptText(result.value);
                setSelectedSampleId(""); // Clear selected sample since user uploaded their own
              } else {
                setUploadError("Gagal mengekstrak teks. File Word kosong atau tidak memiliki teks terbaca.");
              }
            } catch (err: any) {
              console.error(err);
              setUploadError("Gagal membaca file .docx. Pastikan file tidak rusak.");
            } finally {
              setIsReadingFile(false);
            }
          }
        };
        reader.readAsArrayBuffer(file);
      } catch (err) {
        setUploadError("Terjadi kesalahan saat memproses file .docx.");
        setIsReadingFile(false);
      }
    } else if (fileExtension === 'txt' || fileExtension === 'md') {
      try {
        const reader = new FileReader();
        reader.onload = (e) => {
          const text = e.target?.result as string;
          if (text && text.trim()) {
            setManuscriptText(text);
            setSelectedSampleId("");
          } else {
            setUploadError("File teks kosong.");
          }
          setIsReadingFile(false);
        };
        reader.readAsText(file);
      } catch (err) {
        setUploadError("Terjadi kesalahan saat membaca file teks.");
        setIsReadingFile(false);
      }
    } else {
      setUploadError("Format file tidak didukung. Silakan unggah file .docx, .txt, atau .md.");
      setIsReadingFile(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileUpload(e.target.files[0]);
    }
  };

  const handleRemoveFile = () => {
    setUploadedFileName(null);
    setManuscriptText("");
    setUploadError(null);
  };

  const handleSelectSample = (sample: SampleManuscript) => {
    setSelectedSampleId(sample.id);
    setManuscriptText(sample.content);
    setTargetIndex(sample.targetIndex);
    setFieldOfStudy(sample.fieldOfStudy);
    setUploadedFileName(null);
  };

  const handleRunReview = async (aspectOverride?: string) => {
    if (!manuscriptText.trim()) {
      setReviewError("Naskah manuskrip kosong. Silakan ketik, tempel, atau unggah naskah Anda.");
      return;
    }

    const aspectToUse = aspectOverride || reviewAspectParam;

    setIsReviewing(true);
    setReviewError(null);
    setReviewResult(null);

    try {
      const response = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          manuscript: manuscriptText,
          targetIndex,
          fieldOfStudy,
          reviewAspect: aspectToUse,
        }),
      });

      if (!response.ok) {
        let serverErrorMessage = `HTTP error! status: ${response.status}`;
        try {
          const errData = await response.json();
          if (errData && errData.error) {
            serverErrorMessage = errData.error;
          }
        } catch (_) {}
        throw new Error(serverErrorMessage);
      }

      const data = await response.json();
      setReviewResult(data);
    } catch (err: any) {
      console.error(err);
      setReviewError(
        err.message || "Gagal terhubung dengan server Reviewer. Silakan pastikan kunci API telah diset dengan benar di menu Settings."
      );
    } finally {
      setIsReviewing(false);
    }
  };

  const handleRunPolish = async () => {
    if (!polishInput.trim()) {
      setPolishError("Silakan masukkan teks akademis yang ingin dipoles.");
      return;
    }

    setIsPolishing(true);
    setPolishError(null);
    setPolishedResult(null);

    try {
      const response = await fetch("/api/polish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: polishInput,
          language: polishLanguage,
          targetJournal: targetIndex,
          notes: polishNotes,
        }),
      });

      if (!response.ok) {
        let serverErrorMessage = `HTTP error! status: ${response.status}`;
        try {
          const errData = await response.json();
          if (errData && errData.error) {
            serverErrorMessage = errData.error;
          }
        } catch (_) {}
        throw new Error(serverErrorMessage);
      }

      const data = await response.json();
      setPolishedResult(data);
    } catch (err: any) {
      console.error(err);
      setPolishError(
        err.message || "Gagal melakukan pemolesan teks. Silakan coba kembali."
      );
    } finally {
      setIsPolishing(false);
    }
  };

  // Helper score color
  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-600 bg-emerald-50 border-emerald-200";
    if (score >= 60) return "text-amber-600 bg-amber-50 border-amber-200";
    return "text-rose-600 bg-rose-50 border-rose-200";
  };

  const getVerdictBadge = (verdict: string) => {
    const v = verdict.toLowerCase();
    if (v.includes("reject")) {
      return (
        <span className="px-3 py-1.5 bg-rose-500/10 text-rose-400 rounded border border-rose-500/30 text-xs font-black uppercase tracking-wider">
          REJECT
        </span>
      );
    }
    if (v.includes("major")) {
      return (
        <span className="px-3 py-1.5 bg-amber-500/10 text-amber-400 rounded border border-amber-500/30 text-xs font-black uppercase tracking-wider">
          MAJOR REVISION
        </span>
      );
    }
    return (
      <span className="px-3 py-1.5 bg-emerald-500/10 text-emerald-400 rounded border border-emerald-500/30 text-xs font-black uppercase tracking-wider">
        MINOR REVISION
      </span>
    );
  };

  // Aspect tabs configuration
  const MENU_ASPECTS: { id: ReviewAspectTab; label: string; icon: any; badge: string; description: string; focusParamName: string }[] = [
    {
      id: "all",
      label: "Semua Aspek (360° Review)",
      icon: Layers,
      badge: "Utuh",
      description: "Audit menyeluruh melingkupi Metodologi, AI-Slop, IMRaD, Grammar, dan Sitasi.",
      focusParamName: "Semua Aspek (360° Comprehensive Audit)"
    },
    {
      id: "methodology",
      label: "Metodologi & Data",
      icon: Cpu,
      badge: "Pilar 1",
      description: "Analisis tajam sampel, desain eksperimen, replikabilitas & konsistensi Methods-Results.",
      focusParamName: "Metodologi, Replikabilitas & Inkoherensi Data"
    },
    {
      id: "aiTone",
      label: "Deteksi AI-Slop & Flow",
      icon: ShieldAlert,
      badge: "Pilar 2",
      description: "Pemindaian mendalam kata klise LLM, frasa artifisial, dan jembatan transisi paragraf.",
      focusParamName: "Deteksi Teks AI & Alur Natural Tulisan Manusia"
    },
    {
      id: "imrad",
      label: "Arsitektur IMRaD & Gap",
      icon: FileCheck2,
      badge: "Pilar 3",
      description: "Evaluasi struktur Introduction, pembuktian Research Gap, dan sintesis SOTA.",
      focusParamName: "Arsitektur IMRaD, SOTA & Research Gap"
    },
    {
      id: "grammar",
      label: "Bahasa & Polishing",
      icon: GraduationCap,
      badge: "Pilar 4",
      description: "Audit tata bahasa akademis, eliminasi gaya conversational, plus Sandbox Polisher.",
      focusParamName: "Bahasa Akademik, Formal English & Tipografi"
    },
    {
      id: "references",
      label: "Sitasi & Kebaruan (Novelty)",
      icon: Link2,
      badge: "Pilar 5",
      description: "Pemeriksaan kemutakhiran rujukan (< 5 thn), rasio sumber primer Q1, & novelty.",
      focusParamName: "Audit Sitasi, Kemutakhiran Rujukan & Kebaruan Novelty"
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row font-sans text-slate-800 antialiased selection:bg-indigo-500 selection:text-white">
      
      {/* Sidebar Panel */}
      <aside className="w-full lg:w-96 bg-slate-900 text-white flex flex-col border-b lg:border-b-0 lg:border-r border-slate-800 shrink-0">
        {/* Sidebar Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-indigo-600 text-white rounded-lg">
                <BookOpen className="h-5 w-5" />
              </span>
              <h1 className="text-xl font-extrabold tracking-tight text-white">
                STRICT <span className="text-indigo-400">REVIEWER</span>
              </h1>
            </div>
            <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-widest font-semibold">
              Scopus & SINTA Asesor Standard 2026
            </p>
          </div>
          <div className="flex items-center gap-1.5 bg-slate-800/80 px-2 py-1 rounded border border-slate-700">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[9px] font-mono tracking-tighter text-slate-300">SYSTEM ACTIVE</span>
          </div>
        </div>

        {/* Sidebar Navigation / Controls */}
        <div className="flex-1 p-6 space-y-6 overflow-y-auto max-h-[calc(100vh-140px)]">
          {/* Section: Standard Target Configuration */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Sliders className="h-4 w-4 text-slate-400" />
              <label className="text-[11px] uppercase text-slate-400 font-bold tracking-wider">
                Parameter Evaluasi
              </label>
            </div>
            
            <div className="space-y-3 bg-slate-800/40 p-4 rounded-xl border border-slate-800">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Target Indeks Jurnal</label>
                <div className="grid grid-cols-2 gap-2">
                  {["Scopus Q1", "Scopus Q2", "SINTA 1", "SINTA 2"].map((idx) => (
                    <button
                      key={idx}
                      onClick={() => setTargetIndex(idx)}
                      className={`py-1.5 px-2 text-xs font-semibold rounded transition-all border ${
                        targetIndex === idx
                          ? "bg-indigo-600 border-indigo-500 text-white shadow"
                          : "bg-slate-800 border-slate-700 text-slate-400 hover:text-white"
                      }`}
                    >
                      {idx}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Bidang Ilmu Manuskrip</label>
                <select
                  value={fieldOfStudy}
                  onChange={(e) => setFieldOfStudy(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs font-medium text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="Computer Science & Logistics">Computer Science & Logistics</option>
                  <option value="Pendidikan & Sosial">Pendidikan & Sosial (Humaniora)</option>
                  <option value="Ilmu Sosial & Politik">Ilmu Sosial & Politik</option>
                  <option value="Kedokteran & Kesehatan">Kedokteran & Kesehatan</option>
                  <option value="Sains, Teknologi & Matematika (STEM)">STEM & Rekayasa</option>
                  <option value="Ekonomi, Bisnis & Akuntansi">Ekonomi, Bisnis & Akuntansi</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-indigo-300 mb-1 flex items-center justify-between">
                  <span>Fokus Mode Review Tajam</span>
                  <span className="text-[9px] bg-indigo-500/20 text-indigo-300 px-1.5 py-0.2 rounded">Sangat Tajam</span>
                </label>
                <select
                  value={reviewAspectParam}
                  onChange={(e) => {
                    setReviewAspectParam(e.target.value);
                    const found = MENU_ASPECTS.find(m => m.focusParamName === e.target.value);
                    if (found) setSelectedAspectTab(found.id);
                  }}
                  className="w-full bg-slate-800 border border-indigo-500/60 rounded p-2 text-xs font-bold text-indigo-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  {MENU_ASPECTS.map((item) => (
                    <option key={item.id} value={item.focusParamName}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Section: Sample Draft Selector */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Bookmark className="h-4 w-4 text-slate-400" />
              <label className="text-[11px] uppercase text-slate-400 font-bold tracking-wider">
                Manuskrip Sampel
              </label>
            </div>
            
            <div className="space-y-2">
              {SAMPLE_MANUSCRIPTS.map((sample) => (
                <button
                  key={sample.id}
                  onClick={() => handleSelectSample(sample)}
                  className={`w-full text-left p-3 rounded-lg text-xs transition-all border block ${
                    selectedSampleId === sample.id
                      ? "bg-slate-800 border-indigo-500 text-white"
                      : "bg-slate-800/40 border-slate-800 text-slate-400 hover:bg-slate-800/80 hover:text-white"
                  }`}
                >
                  <div className="font-bold flex items-center justify-between">
                    <span className="truncate">{sample.title}</span>
                    <span className="text-[9px] bg-slate-700 px-1.5 py-0.2 rounded font-mono text-indigo-300">
                      {sample.targetIndex}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                    {sample.description}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Section: Custom Input Area */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-slate-400" />
                <label className="text-[11px] uppercase text-slate-400 font-bold tracking-wider">
                  Draf Manuskrip Anda
                </label>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">
                {manuscriptText ? manuscriptText.split(/\s+/).filter(Boolean).length : 0} kata
              </span>
            </div>

            {/* Sidebar File Upload Box */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => document.getElementById('sidebar-file-upload')?.click()}
              className={`border border-dashed rounded-xl p-3.5 text-center transition-all cursor-pointer relative ${
                isDragOver 
                  ? "border-indigo-500 bg-slate-800" 
                  : "border-slate-700 bg-slate-800/30 hover:bg-slate-800/60 hover:border-slate-600"
              }`}
            >
              <input
                type="file"
                id="sidebar-file-upload"
                className="hidden"
                accept=".docx,.txt,.md"
                onChange={handleFileChange}
              />
              
              {isReadingFile ? (
                <div className="flex flex-col items-center justify-center space-y-1.5 py-1.5">
                  <RefreshCw className="h-5 w-5 text-indigo-400 animate-spin" />
                  <p className="text-[10px] text-slate-300 font-medium">Mengekstrak naskah...</p>
                </div>
              ) : uploadedFileName ? (
                <div className="flex flex-col items-center justify-center space-y-1.5">
                  <div className="flex items-center gap-1.5 bg-indigo-500/20 text-indigo-300 px-2 py-1 rounded border border-indigo-500/30 text-[10px] w-full justify-between">
                    <span className="truncate font-medium flex-1 text-left" title={uploadedFileName}>
                      📄 {uploadedFileName}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveFile();
                      }}
                      className="text-slate-400 hover:text-white transition-colors p-0.5"
                      title="Hapus file"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                  <p className="text-[9px] text-slate-500 italic">File berhasil dimuat! Anda dapat mengedit teks di bawah.</p>
                </div>
              ) : (
                <div className="space-y-1">
                  <UploadCloud className="h-5 w-5 text-slate-400 mx-auto" />
                  <div className="text-[11px] font-bold text-slate-200">Unggah File Jurnal (.docx, .txt, .md)</div>
                  <div className="text-[9px] text-slate-500">seret & lepas file di sini</div>
                </div>
              )}
            </div>

            {uploadError && (
              <p className="text-[10px] text-rose-400 font-semibold bg-rose-500/10 border border-rose-500/20 p-2 rounded-lg">
                ⚠️ {uploadError}
              </p>
            )}

            <textarea
              value={manuscriptText}
              onChange={(e) => {
                setManuscriptText(e.target.value);
                setSelectedSampleId("");
                if (uploadedFileName && !uploadedFileName.endsWith(' (diedit)')) {
                  setUploadedFileName(uploadedFileName + ' (diedit)');
                }
              }}
              placeholder="Tempel draf manuskrip Anda di sini (Introduction, Methods, Results, Discussion, dsb)..."
              className="w-full h-44 bg-slate-800 border border-slate-700 rounded-xl p-3 text-xs text-slate-200 placeholder-slate-500 font-sans focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed resize-y"
            />
          </div>

          {/* Review Execution Button */}
          <button
            onClick={() => handleRunReview()}
            disabled={isReviewing}
            className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all duration-200 shadow-md shadow-indigo-950/50 flex items-center justify-center gap-2 cursor-pointer"
          >
            {isReviewing ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin text-white" />
                <span>Mengevaluasi Kualitas Manuskrip...</span>
              </>
            ) : (
              <>
                <Flame className="h-4 w-4 text-amber-400 fill-amber-400 animate-pulse" />
                <span>Luncurkan Pre-Review Sparring</span>
              </>
            )}
          </button>
        </div>

        {/* Sidebar Footer Quote */}
        <div className="p-6 border-t border-slate-800 text-[10px] text-slate-500 italic bg-slate-950/30 text-center">
          "Asesor ini adalah sparring partner ilmiah yang kritis, bukan penulis pengganti naskah."
        </div>
      </aside>

      {/* Main Analysis Results Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Header */}
        <header className="bg-white border-b border-slate-200 px-6 sm:px-8 py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-4">
            <div className="hidden sm:block">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Reviewer ID</span>
              <div className="text-xs font-mono bg-slate-100 border border-slate-200 px-2 py-1 rounded mt-0.5 text-slate-700 font-bold">
                REV-2026-X812
              </div>
            </div>
            <div className="h-8 w-px bg-slate-200 hidden sm:block"></div>
            <div>
              <span className="text-[10px] text-indigo-600 uppercase tracking-wider font-extrabold block">Asesor Standardisasi</span>
              <span className="text-sm font-bold text-slate-900 block mt-0.5">SINTA Ristekdikti & Scopus Q1</span>
            </div>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-3 self-end md:self-auto flex-wrap justify-end">
            {reviewResult && (
              <>
                <button
                  onClick={handleDownloadDocx}
                  disabled={isExportingDocx}
                  className="py-2 px-3 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 text-white rounded-lg text-xs font-bold transition-all duration-200 shadow flex items-center gap-1.5 cursor-pointer border border-emerald-400/30 shrink-0"
                  title="Unduh draf manuskrip dalam format Word (.docx) dengan komentar di kata yang dikomentari"
                >
                  {isExportingDocx ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 animate-spin text-emerald-200" />
                      <span className="hidden sm:inline">Menyiapkan Word...</span>
                    </>
                  ) : (
                    <>
                      <Download className="h-3.5 w-3.5 text-emerald-200" />
                      <span className="hidden sm:inline">Unduh Word (.docx)</span>
                      <span className="sm:hidden">Word</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleDownloadExcel}
                  disabled={isExportingExcel}
                  className="py-2 px-3 bg-teal-600 hover:bg-teal-500 disabled:bg-teal-800 text-white rounded-lg text-xs font-bold transition-all duration-200 shadow flex items-center gap-1.5 cursor-pointer border border-teal-400/30 shrink-0"
                  title="Unduh seluruh aspek hasil review lengkap dalam format Spreadsheet Excel (.xlsx)"
                >
                  {isExportingExcel ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 animate-spin text-teal-200" />
                      <span className="hidden sm:inline">Menyiapkan Excel...</span>
                    </>
                  ) : (
                    <>
                      <FileSpreadsheet className="h-3.5 w-3.5 text-teal-200" />
                      <span className="hidden sm:inline">Unduh Excel (.xlsx)</span>
                      <span className="sm:hidden">Excel</span>
                    </>
                  )}
                </button>
              </>
            )}
            <div className="text-right">
              <div className="text-xs font-extrabold text-slate-900">Prof. Dr. Sparring Asesor</div>
              <div className="text-[9px] text-slate-500 italic uppercase font-semibold">Senior Q1 Journal Editor & Assessor</div>
            </div>
            <div className="w-10 h-10 rounded-full bg-indigo-100 border-2 border-indigo-200 flex items-center justify-center font-bold text-indigo-700 text-sm shadow-inner">
              PA
            </div>
          </div>
        </header>

        {/* REVOLUTIONARY MENU NAVBAR: REVIEW SEMUA ASPEK DENGAN SANGAT TAJAM */}
        <nav className="bg-slate-900 text-white border-b border-slate-800 px-4 sm:px-8 py-2.5 overflow-x-auto scrollbar-none sticky top-0 z-40 shadow-md">
          <div className="flex items-center gap-2 min-w-max">
            <span className="text-[10px] uppercase font-mono tracking-widest text-indigo-400 pr-2 border-r border-slate-800 hidden md:inline">
              MENU ASPEK TAJAM:
            </span>
            {MENU_ASPECTS.map((item) => {
              const Icon = item.icon;
              const isActive = selectedAspectTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setSelectedAspectTab(item.id);
                    setReviewAspectParam(item.focusParamName);
                  }}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                    isActive
                      ? "bg-indigo-600 border-indigo-500 text-white shadow shadow-indigo-600/30"
                      : "bg-slate-800/60 border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${isActive ? "text-amber-300" : "text-slate-400"}`} />
                  <span>{item.label}</span>
                  <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono ${
                    isActive ? "bg-indigo-900 text-indigo-200" : "bg-slate-700 text-slate-400"
                  }`}>
                    {item.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Core Main Scrollable Content */}
        <main className="p-6 sm:p-8 flex-1 overflow-y-auto space-y-8">
          
          {/* Active Menu Guidance Banner */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100 shrink-0">
                <Target className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Mode Peninjauan Active: <span className="text-indigo-600">{MENU_ASPECTS.find(m => m.id === selectedAspectTab)?.label}</span>
                  </h3>
                  <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-mono border border-slate-200 font-semibold">
                    Tajam & Berakurasi Tinggi
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {MENU_ASPECTS.find(m => m.id === selectedAspectTab)?.description}
                </p>
              </div>
            </div>

            <button
              onClick={() => handleRunReview(MENU_ASPECTS.find(m => m.id === selectedAspectTab)?.focusParamName)}
              disabled={isReviewing}
              className="px-4 py-2 bg-slate-900 hover:bg-indigo-600 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shrink-0 border border-slate-800"
            >
              <Flame className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
              <span>Jalankan Review Tajam Mode Ini</span>
            </button>
          </div>
          
          {/* ERROR ALERT / WARNING */}
          {reviewError && (
            <div className="bg-rose-50 border border-rose-200 rounded-xl p-5 flex items-start gap-3.5">
              <ShieldAlert className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-sm text-rose-900">Gagal Memproses Review</h4>
                <p className="text-xs text-rose-700 mt-1 leading-relaxed">{reviewError}</p>
                <div className="mt-3 text-[11px] text-slate-500">
                  Tip: Pastikan server tidak crash dan periksa kesesuaian parameter.
                </div>
              </div>
            </div>
          )}

          {/* INITIAL EMPTY STATE WITH HIGH-FIDELITY FILE UPLOADER */}
          {!reviewResult && !isReviewing && (
            <div className="max-w-4xl mx-auto space-y-8 py-2 px-2">
              {/* Main Greeting Banner */}
              <div className="text-center space-y-3">
                <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl mx-auto flex items-center justify-center border border-indigo-100 shadow-sm">
                  <BookOpenCheck className="h-8 w-8 text-indigo-600" />
                </div>
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">Evaluasi Kelayakan Jurnal Scopus & SINTA</h2>
                <p className="text-slate-500 text-sm max-w-xl mx-auto leading-relaxed">
                  Unggah draft jurnal Anda (.docx, .txt, .md) untuk dianalisis secara tajam pada semua aspek oleh AI Reviewer berbasis standar penilaian Scopus Q1/Q2 dan Akreditasi SINTA 2026.
                </p>
              </div>

              {/* Master Upload Workspace Card */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-100/50 space-y-6">
                
                {/* Drag and Drop Zone */}
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer relative ${
                    isDragOver 
                      ? "border-indigo-600 bg-indigo-50/50" 
                      : "border-slate-300 bg-slate-50/50 hover:bg-white hover:border-indigo-400"
                  }`}
                  onClick={() => document.getElementById('main-file-upload')?.click()}
                >
                  <input
                    type="file"
                    id="main-file-upload"
                    className="hidden"
                    accept=".docx,.txt,.md"
                    onChange={handleFileChange}
                  />

                  {isReadingFile ? (
                    <div className="flex flex-col items-center justify-center space-y-3 py-6">
                      <RefreshCw className="h-10 w-10 text-indigo-600 animate-spin" />
                      <h4 className="font-extrabold text-sm text-slate-900">Sedang Membaca & Mengekstrak Teks...</h4>
                      <p className="text-xs text-slate-500">Mengekstrak struktur naskah dan paragraf untuk disiapkan...</p>
                    </div>
                  ) : uploadedFileName ? (
                    <div className="flex flex-col items-center justify-center space-y-3 py-4">
                      <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center border border-emerald-200 shadow-sm">
                        <Check className="h-6 w-6 stroke-[3]" />
                      </div>
                      <h4 className="font-extrabold text-base text-slate-900">File Berhasil Diekstrak!</h4>
                      <div className="flex items-center gap-2 bg-slate-100 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-700 font-mono">
                        <span>📄 {uploadedFileName}</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveFile();
                          }}
                          className="text-slate-400 hover:text-rose-600 transition-colors"
                          title="Hapus file"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-xs text-slate-500">
                        Total {manuscriptText.split(/\s+/).filter(Boolean).length} kata terdeteksi. Silakan periksa parameter di bawah dan luncurkan review.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4 py-4">
                      <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-full mx-auto flex items-center justify-center border border-indigo-100/50">
                        <UploadCloud className="h-8 w-8 text-indigo-500" />
                      </div>
                      <div className="space-y-1.5">
                        <p className="text-base font-black text-slate-800">Tarik & Lepas File Jurnal Anda di Sini</p>
                        <p className="text-xs text-slate-500">atau klik untuk menelusuri file dari komputer Anda</p>
                      </div>
                      <div className="flex items-center justify-center gap-4 text-[11px] font-bold text-slate-400">
                        <span className="bg-slate-100 px-2.5 py-1 rounded-md">Microsoft Word (.docx)</span>
                        <span className="bg-slate-100 px-2.5 py-1 rounded-md">Plain Text (.txt)</span>
                        <span className="bg-slate-100 px-2.5 py-1 rounded-md">Markdown (.md)</span>
                      </div>
                    </div>
                  )}
                </div>

                {uploadError && (
                  <p className="text-xs text-rose-600 font-bold bg-rose-50 border border-rose-200 p-3.5 rounded-xl">
                    ⚠️ {uploadError}
                  </p>
                )}

                {/* Parameters Workspace Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 border border-slate-100 p-6 rounded-2xl">
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                      <Sliders className="h-3.5 w-3.5 text-indigo-500" />
                      1. Pilih Target Indeks Jurnal
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {["Scopus Q1", "Scopus Q2", "SINTA 1", "SINTA 2"].map((idx) => (
                        <button
                          key={idx}
                          onClick={() => setTargetIndex(idx)}
                          className={`py-2 px-1 text-xs font-bold rounded-lg transition-all border ${
                            targetIndex === idx
                              ? "bg-indigo-600 border-indigo-500 text-white shadow shadow-indigo-600/20"
                              : "bg-white border-slate-200 text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          {idx}
                        </button>
                      ))}
                    </div>
                    <p className="text-[10px] text-slate-400">Standar evaluasi disesuaikan dengan aturan ketat masing-masing indeks.</p>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                      <Globe className="h-3.5 w-3.5 text-indigo-500" />
                      2. Pilih Bidang Ilmu
                    </label>
                    <select
                      value={fieldOfStudy}
                      onChange={(e) => setFieldOfStudy(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="Computer Science & Logistics">Computer Science & Logistics</option>
                      <option value="Pendidikan & Sosial">Pendidikan & Sosial (Humaniora)</option>
                      <option value="Ilmu Sosial & Politik">Ilmu Sosial & Politik</option>
                      <option value="Kedokteran & Kesehatan">Kedokteran & Kesehatan</option>
                      <option value="Sains, Teknologi & Matematika (STEM)">STEM & Rekayasa</option>
                      <option value="Ekonomi, Bisnis & Akuntansi">Ekonomi, Bisnis & Akuntansi</option>
                    </select>
                    <p className="text-[10px] text-slate-400">Menyesuaikan konteks rujukan SOTA & metodologi yang relevan.</p>
                  </div>
                </div>

                {/* Preview of text (if has text) */}
                {manuscriptText && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs text-slate-500 font-bold">
                      <span className="flex items-center gap-1.5">
                        <FileText className="h-4 w-4 text-indigo-500" />
                        Pratinjau Isi Manuskrip ({manuscriptText.split(/\s+/).filter(Boolean).length} kata)
                      </span>
                      {selectedSampleId && (
                        <span className="bg-indigo-50 text-indigo-700 border border-indigo-100 px-2 py-0.5 rounded text-[10px]">
                          Menggunakan Manuskrip Sampel
                        </span>
                      )}
                    </div>
                    <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 max-h-40 overflow-y-auto text-xs text-slate-600 font-mono leading-relaxed select-all">
                      {manuscriptText}
                    </div>
                  </div>
                )}

                {/* Big Action trigger */}
                <button
                  onClick={() => handleRunReview()}
                  disabled={isReviewing || !manuscriptText.trim()}
                  className="w-full py-4 px-6 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-300 disabled:cursor-not-allowed text-white rounded-2xl text-xs font-extrabold uppercase tracking-widest transition-all duration-200 shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Flame className="h-4 w-4 text-amber-400 fill-amber-400 animate-pulse" />
                  <span>Mulai Review Tajam Semua Aspek Sekarang</span>
                </button>
              </div>

              {/* Bento Cards explaining 5 aspects */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-left">
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:border-indigo-300 transition-all">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-xs mb-3 border border-amber-100">01</div>
                  <h4 className="font-extrabold text-xs text-slate-900 uppercase tracking-wider">Metodologi & Data</h4>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">Mengevaluasi desain eksperimen, sampel, replikabilitas, dan kesesuaian antara klaim dengan data hasil.</p>
                </div>
                
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:border-indigo-300 transition-all">
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs mb-3 border border-indigo-100">02</div>
                  <h4 className="font-extrabold text-xs text-slate-900 uppercase tracking-wider">AI-Slop & Flow</h4>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">Mendeteksi frasa generik klise kecerdasan buatan dan ketidakselarasan alur logika antarkalimat.</p>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:border-indigo-300 transition-all">
                  <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-xs mb-3 border border-slate-200">03</div>
                  <h4 className="font-extrabold text-xs text-slate-900 uppercase tracking-wider">IMRaD & SOTA</h4>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">Memeriksa struktur Introduction, SOTA, dan novelty berdasarkan riset literatur terdahulu.</p>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:border-indigo-300 transition-all">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-xs mb-3 border border-emerald-100">04</div>
                  <h4 className="font-extrabold text-xs text-slate-900 uppercase tracking-wider">Bahasa Akademik</h4>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">Mengukur formalitas bahasa Inggris/Indonesia, typo, serta pemolesan kalimat bergaya Q1.</p>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:border-indigo-300 transition-all sm:col-span-2 lg:col-span-2">
                  <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold text-xs mb-3 border border-purple-100">05</div>
                  <h4 className="font-extrabold text-xs text-slate-900 uppercase tracking-wider">Sitasi, Kemutakhiran Rujukan & Novelty</h4>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">Pemeriksaan ketat proporsi sumber jurnal Scopus primer, umur referensi (&lt; 5 tahun), dan penguatan kebaruan gagasan penelitian.</p>
                </div>
              </div>
            </div>
          )}

          {/* LOADING STATE */}
          {isReviewing && (
            <div className="max-w-2xl mx-auto py-20 text-center space-y-6">
              <div className="inline-block relative">
                <div className="w-16 h-16 border-4 border-slate-200 border-t-indigo-600 rounded-full animate-spin"></div>
                <div className="absolute top-0 left-0 w-16 h-16 flex items-center justify-center">
                  <Sparkles className="h-6 w-6 text-indigo-600 animate-pulse" />
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-slate-900">Menjalankan Analisis Tajam Semua Aspek...</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                  Asesor sedang mengaudit draf Anda pada mode <span className="font-bold text-indigo-600">{reviewAspectParam}</span>, memeta 5 pilar evaluasi, dan menyiapkan analisis mikro.
                </p>
              </div>

              {/* Live Status Tickers */}
              <div className="max-w-sm mx-auto bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-2.5 text-left text-[11px] text-slate-500 font-mono">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
                  <span>Mengekstrak klaim metodologi & kelemahan sampel...</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                  <span>Memindai frasa klise AI & alur transisi kaku...</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
                  <span>Mengukur Research Gap & sintesis SOTA...</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>Mengoreksi conversational english & typo...</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></span>
                  <span>Menganalisis kemutakhiran rujukan & novelty...</span>
                </div>
              </div>
            </div>
          )}

          {/* WARNING: MANUSCRIPT TOO SHORT */}
          {reviewResult && reviewResult.isTooShort && (
            <div className="max-w-3xl mx-auto bg-amber-50 border border-amber-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-start gap-4">
                <div className="p-2.5 bg-amber-100 text-amber-700 rounded-xl border border-amber-200 shrink-0">
                  <AlertTriangle className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-md font-bold text-amber-900">Manuskrip Terlalu Singkat atau Kurang Substansi</h3>
                  <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                    {reviewResult.shortWarningMessage || 
                     "Draf yang Anda berikan terlalu pendek untuk dapat dianalisis secara akurat sesuai standar Scopus atau SINTA. Harap berikan teks manuskrip yang lebih lengkap mencakup bagian Pendahuluan (Introduction), Metode (Methods), dan Hasil (Results) agar simulator asesor dapat memberikan analisis pilar secara akurat."}
                  </p>
                </div>
              </div>

              <div className="border-t border-amber-200/50 pt-4 text-xs text-amber-900">
                <span className="font-bold">Rekomendasi Tindakan:</span>
                <ul className="list-disc list-inside mt-1.5 space-y-1 text-[11px] text-amber-800">
                  <li>Pilih manuskrip sampel <span className="font-semibold">"AI-Generated & Weak Methodology"</span> di panel kiri sebagai latihan.</li>
                  <li>Sertakan setidaknya draf minimal sepanjang 150-300 kata yang utuh.</li>
                  <li>Pastikan bagian metodologi dan hasil minimal tertulis dalam struktur paragraf.</li>
                </ul>
              </div>
            </div>
          )}

          {/* COMPLETE ANALYSIS PRESENTATION */}
          {reviewResult && !reviewResult.isTooShort && (
            <div className="space-y-8 animate-fade-in">
              
              {/* Verdict Banner */}
              <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-stretch justify-between gap-6 shadow-xl shadow-slate-900/10 border border-slate-800 relative overflow-hidden">
                <div className="absolute right-0 top-0 w-64 h-64 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div>
                
                <div className="flex flex-col md:flex-row items-start md:items-center gap-6 z-10">
                  {/* Big Score circle */}
                  <div className="flex flex-col items-center justify-center bg-slate-800/80 border border-slate-700 rounded-2xl p-4 min-w-[110px] shadow-inner text-center">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Overall Score</span>
                    <span className="text-3xl font-black text-indigo-400 tracking-tight mt-1">{reviewResult.overallScore}/100</span>
                    <span className="text-[9px] text-slate-400 italic mt-0.5 font-mono">Q1/SINTA Metric</span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-[10px] uppercase tracking-widest text-slate-400 font-extrabold">Keputusan Simulasi Asesor:</span>
                      {getVerdictBadge(reviewResult.verdict)}
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold tracking-tight text-white leading-tight">
                      Vonis Reviewer: "{reviewResult.verdict}"
                    </h3>
                    <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
                      {reviewResult.verdictReason}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row md:flex-col justify-center gap-2.5 shrink-0 z-10 border-t border-slate-800 md:border-t-0 pt-4 md:pt-0 md:pl-6 md:border-l border-slate-800">
                  <div className="text-[11px] text-slate-400 font-medium">
                    <span className="text-indigo-400 font-bold">Target:</span> {targetIndex}
                  </div>
                  <div className="text-[11px] text-slate-400 font-medium">
                    <span className="text-indigo-400 font-bold">Bidang:</span> {fieldOfStudy}
                  </div>
                  <div className="text-[10px] text-slate-400 font-medium">
                    <span className="text-indigo-400 font-bold">Mode Review:</span> {reviewAspectParam}
                  </div>

                  <div className="flex flex-col gap-2 mt-2">
                    <button
                      onClick={handleDownloadDocx}
                      disabled={isExportingDocx}
                      className="py-2.5 px-3.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800/80 text-white rounded-xl text-xs font-bold transition-all duration-200 shadow-lg shadow-emerald-950/50 flex items-center justify-center gap-2 cursor-pointer border border-emerald-400/30"
                      title="Unduh draf manuskrip dalam format Word (.docx) dengan catatan/komentar reviewer langsung di kata yang dikomentari"
                    >
                      {isExportingDocx ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin text-emerald-200" />
                          <span>Menyiapkan Word...</span>
                        </>
                      ) : (
                        <>
                          <Download className="h-4 w-4 text-emerald-200" />
                          <span>Unduh Word (.docx) + Komentar</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={handleDownloadExcel}
                      disabled={isExportingExcel}
                      className="py-2.5 px-3.5 bg-teal-600 hover:bg-teal-500 disabled:bg-teal-800/80 text-white rounded-xl text-xs font-bold transition-all duration-200 shadow-lg shadow-teal-950/50 flex items-center justify-center gap-2 cursor-pointer border border-teal-400/30"
                      title="Unduh rekapitulasi semua pilar & aspek review dalam format Spreadsheet Excel (.xlsx)"
                    >
                      {isExportingExcel ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin text-teal-200" />
                          <span>Menyiapkan Excel...</span>
                        </>
                      ) : (
                        <>
                          <FileSpreadsheet className="h-4 w-4 text-teal-200" />
                          <span>Unduh Excel Semua Aspek (.xlsx)</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* ASPECT DEEP DIVE BANNER (If present) */}
              {reviewResult.aspectDeepDives && (
                <div className="bg-indigo-900/90 text-white border border-indigo-700/80 rounded-2xl p-6 space-y-4 shadow-lg">
                  <div className="flex items-center justify-between border-b border-indigo-800 pb-3">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-amber-300" />
                      <h3 className="font-extrabold text-base tracking-tight text-white">
                        Analisis Tajam Khusus: {reviewResult.aspectDeepDives.aspectName}
                      </h3>
                    </div>
                    <span className="text-[10px] bg-indigo-800 text-indigo-200 px-2.5 py-1 rounded font-mono font-bold border border-indigo-700">
                      RAZOR-SHARP AUDIT
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Sharp analysis points */}
                    <div className="space-y-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-indigo-300 block">
                        Temuan Mikro & Celah Kritis
                      </span>
                      <ul className="space-y-2">
                        {reviewResult.aspectDeepDives.sharpAnalysis.map((item, idx) => (
                          <li key={idx} className="text-xs text-slate-200 flex items-start gap-2 leading-relaxed bg-indigo-950/50 p-2.5 rounded-lg border border-indigo-800/50">
                            <ChevronRight className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Actionable fixes */}
                    <div className="space-y-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-emerald-300 block">
                        Langkah Perbaikan Q1 Mandatori
                      </span>
                      <ul className="space-y-2">
                        {reviewResult.aspectDeepDives.actionableFixes.map((item, idx) => (
                          <li key={idx} className="text-xs text-slate-200 flex items-start gap-2 leading-relaxed bg-indigo-950/50 p-2.5 rounded-lg border border-indigo-800/50">
                            <Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5 stroke-[3]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {/* PILLARS SHOWCASE: FILTERED BY TAB OR FULL SHOWCASE */}
              <div className="space-y-6">
                
                {/* Header section for Pillars */}
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div>
                    <h3 className="font-extrabold text-base text-slate-900 tracking-tight flex items-center gap-2">
                      <ListChecks className="h-5 w-5 text-indigo-600" />
                      Detail Pilar Penilaian Akademis
                    </h3>
                    <p className="text-xs text-slate-500">
                      {selectedAspectTab === "all" ? "Menampilkan kelima pilar evaluasi secara lengkap." : `Menampilkan fokus utama aspek ${MENU_ASPECTS.find(m=>m.id===selectedAspectTab)?.label}.`}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {MENU_ASPECTS.map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setSelectedAspectTab(tab.id)}
                        className={`text-[11px] font-bold px-2.5 py-1 rounded transition-all ${
                          selectedAspectTab === tab.id
                            ? "bg-slate-900 text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {tab.badge}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Grid layout for Pillars */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

                  {/* Pillar 1: Inkonsistensi Data & Kelemahan Metodologi */}
                  {(selectedAspectTab === "all" || selectedAspectTab === "methodology") && (
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between hover:border-indigo-300 transition-all">
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center font-black text-sm border border-amber-200">
                              01
                            </div>
                            <div>
                              <h3 className="font-extrabold text-sm text-slate-900 tracking-tight">Inkonsistensi Data & Metodologi</h3>
                              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Methods vs Results Audit</p>
                            </div>
                          </div>
                          <span className={`px-2.5 py-1 text-xs font-bold rounded-full border ${getScoreColor(reviewResult.pillars.methodology.score)}`}>
                            Score: {reviewResult.pillars.methodology.score}
                          </span>
                        </div>

                        <div className="space-y-4">
                          {/* Methodological Flaws */}
                          {reviewResult.pillars.methodology.methodologicalFlaws && reviewResult.pillars.methodology.methodologicalFlaws.length > 0 && (
                            <div className="space-y-2.5">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Kelemahan Fatal Desain</span>
                              {reviewResult.pillars.methodology.methodologicalFlaws.map((f, i) => (
                                <div key={i} className="bg-amber-50/50 border border-amber-100 rounded-lg p-3 text-xs space-y-1">
                                  <div className="flex items-center justify-between">
                                    <span className="font-bold text-amber-900 flex items-center gap-1.5">
                                      <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                                      {f.flaw}
                                    </span>
                                    <span className="text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded font-mono font-medium">
                                      {f.location}
                                    </span>
                                  </div>
                                  <p className="text-slate-600 text-[11px] leading-relaxed italic">{f.explanation}</p>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Claims without Data support */}
                          <div className="space-y-2.5 pt-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Klaim Tanpa Dukungan Data Kuat</span>
                            {reviewResult.pillars.methodology.findings.length === 0 ? (
                              <p className="text-xs text-emerald-600 italic">Tidak ditemukan klaim tanpa dukungan data yang fatal.</p>
                            ) : (
                              <div className="space-y-3">
                                {reviewResult.pillars.methodology.findings.map((f, i) => (
                                  <div key={i} className="border-l-2 border-amber-400 pl-3 py-1 space-y-1.5">
                                    <div className="text-[11px] font-semibold text-slate-800 flex items-center justify-between gap-2">
                                      <span className="truncate">Klaim di <span className="underline decoration-amber-400 decoration-2 font-bold">{f.location}</span>:</span>
                                    </div>
                                    <blockquote className="text-[11px] font-mono text-slate-600 bg-slate-50 p-2 rounded border border-slate-100">
                                      "{f.claim}"
                                    </blockquote>
                                    <div className="text-[11px] text-slate-600">
                                      <span className="font-bold text-rose-600">Masalah:</span> {f.issue}
                                    </div>
                                    <div className="text-[11px] text-indigo-700 bg-indigo-50/50 px-2 py-1 rounded border border-indigo-100/50">
                                      <span className="font-bold">Solusi / Justifikasi:</span> {f.justificationNeeded}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="mt-5 pt-3 border-t border-slate-100 text-[10px] text-slate-500 italic">
                        *Reviewer menilai tingkat reliabilitas hasil berdasarkan metode replikabilitas standar akreditasi.
                      </div>
                    </div>
                  )}

                  {/* Pillar 2: Deteksi Teks "Terlalu AI" */}
                  {(selectedAspectTab === "all" || selectedAspectTab === "aiTone") && (
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between hover:border-indigo-300 transition-all">
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-sm border border-indigo-200">
                              02
                            </div>
                            <div>
                              <h3 className="font-extrabold text-sm text-slate-900 tracking-tight">Deteksi Tone & Flow AI</h3>
                              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">AI Cliché & Slop Audit</p>
                            </div>
                          </div>
                          <span className={`px-2.5 py-1 text-xs font-bold rounded-full border ${getScoreColor(reviewResult.pillars.aiToneDetection.score)}`}>
                            Humanity Score: {reviewResult.pillars.aiToneDetection.score}%
                          </span>
                        </div>

                        {/* Progress Bar Probability */}
                        <div className="mb-5 bg-slate-50 border border-slate-100 p-4 rounded-xl">
                          <div className="flex items-center justify-between text-xs mb-1.5">
                            <span className="font-bold text-slate-700">Probabilitas Campur Tangan AI / Slop</span>
                            <span className={`font-black ${reviewResult.pillars.aiToneDetection.score < 60 ? "text-rose-500" : "text-emerald-600"}`}>
                              {100 - reviewResult.pillars.aiToneDetection.score}%
                            </span>
                          </div>
                          <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                            <div 
                              className={`h-full transition-all duration-500 ${
                                reviewResult.pillars.aiToneDetection.score < 60 ? "bg-rose-500" : "bg-emerald-500"
                              }`}
                              style={{ width: `${100 - reviewResult.pillars.aiToneDetection.score}%` }}
                            ></div>
                          </div>
                          <p className="text-[10px] text-slate-500 mt-2 leading-relaxed italic">
                            {reviewResult.pillars.aiToneDetection.score < 60 
                              ? "Peringatan: Pola kalimat draf Anda sangat berciri khas tulisan generik ChatGPT/Claude. Editor jurnal Scopus bereputasi tinggi biasanya langsung melakukan penolakan (desk rejection) jika menemukan gaya penulisan kaku semacam ini."
                              : "Gaya penulisan cukup natural dan berciri khas tulisan manusia. Lanjutkan mempertahankan orisinalitas."}
                          </p>
                        </div>

                        <div className="space-y-4">
                          {/* Detected Clichés */}
                          <div className="space-y-2.5">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Frasa Klise AI Terdeteksi</span>
                            {reviewResult.pillars.aiToneDetection.detectedPhrases.length === 0 ? (
                              <p className="text-xs text-emerald-600 italic">Hebat! Tidak ditemukan frasa klise AI yang mengganggu.</p>
                            ) : (
                              <div className="space-y-2">
                                {reviewResult.pillars.aiToneDetection.detectedPhrases.map((p, i) => (
                                  <div key={i} className="bg-rose-50/50 border border-rose-100/50 rounded-lg p-2.5 text-xs space-y-1.5">
                                    <div className="flex items-center justify-between">
                                      <span className="font-bold text-rose-800 font-mono text-[11px] bg-rose-100/50 px-1.5 py-0.5 rounded border border-rose-200/50">
                                        "{p.phrase}"
                                      </span>
                                      <span className="text-[9px] text-rose-600 uppercase tracking-wider font-extrabold">Redundant / Cliché</span>
                                    </div>
                                    <p className="text-slate-600 text-[11px] leading-relaxed">
                                      <span className="font-bold text-slate-500 font-sans">Kutipan:</span> <span className="font-mono">"{p.context}"</span>
                                    </p>
                                    <div className="text-[11px] text-indigo-700 font-semibold flex items-center gap-1.5 pt-0.5 border-t border-rose-100/50">
                                      <ArrowRight className="h-3 w-3 text-indigo-500 inline shrink-0" />
                                      <span>Alternatif Manusia: "{p.alternative}"</span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Paragraph transitions check */}
                          {reviewResult.pillars.aiToneDetection.flowIssues && reviewResult.pillars.aiToneDetection.flowIssues.length > 0 && (
                            <div className="space-y-2.5 pt-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Masalah Transisi & Alur Argumen</span>
                              {reviewResult.pillars.aiToneDetection.flowIssues.map((f, i) => (
                                <div key={i} className="border-l-2 border-indigo-400 pl-3 py-1 space-y-1">
                                  <div className="text-[11px] font-bold text-slate-800 flex items-center justify-between">
                                    <span>Transisi di {f.location}</span>
                                  </div>
                                  <p className="text-[11px] text-slate-600 leading-relaxed italic">"{f.issue}"</p>
                                  <p className="text-[11px] text-indigo-600"><span className="font-bold">Saran Jembatan:</span> {f.suggestion}</p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="mt-5 pt-3 border-t border-slate-100 text-[10px] text-slate-500 italic">
                        *Detektor mengidentifikasi pola kalimat berpeluang tinggi hasil komputasi LLM.
                      </div>
                    </div>
                  )}

                  {/* Pillar 3: Kepatuhan Arsitektur IMRaD & SOTA */}
                  {(selectedAspectTab === "all" || selectedAspectTab === "imrad") && (
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between hover:border-indigo-300 transition-all">
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-black text-sm border border-slate-300">
                              03
                            </div>
                            <div>
                              <h3 className="font-extrabold text-sm text-slate-900 tracking-tight">Kepatuhan IMRaD & SOTA</h3>
                              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Structure & Gap Audit</p>
                            </div>
                          </div>
                          <span className={`px-2.5 py-1 text-xs font-bold rounded-full border ${getScoreColor(reviewResult.pillars.imradCompliance.score)}`}>
                            Score: {reviewResult.pillars.imradCompliance.score}
                          </span>
                        </div>

                        <div className="space-y-4">
                          {/* Research Gap Analysis */}
                          <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl space-y-2">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-bold text-slate-700">Ketersediaan Research Gap</span>
                              {reviewResult.pillars.imradCompliance.hasResearchGap ? (
                                <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-full border border-emerald-200 flex items-center gap-1">
                                  <CheckCircle className="h-3 w-3 text-emerald-600" />
                                  Teridentifikasi
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 bg-rose-100 text-rose-800 text-[10px] font-bold rounded-full border border-rose-200 flex items-center gap-1">
                                  <AlertTriangle className="h-3 w-3 text-rose-600" />
                                  Tidak Jelas
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-600 leading-relaxed italic">
                              "{reviewResult.pillars.imradCompliance.researchGapComments}"
                            </p>
                          </div>

                          {/* State of the Art (SOTA) */}
                          <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl space-y-2">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-bold text-slate-700">Gaya State-of-the-Art (SOTA)</span>
                              <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${
                                reviewResult.pillars.imradCompliance.sotaStyle.includes("Kritis") 
                                  ? "bg-emerald-100 text-emerald-800 border-emerald-200" 
                                  : "bg-rose-100 text-rose-800 border-rose-200"
                              }`}>
                                {reviewResult.pillars.imradCompliance.sotaStyle}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-600 leading-relaxed italic">
                              "{reviewResult.pillars.imradCompliance.sotaComments}"
                            </p>
                          </div>

                          {/* Scopus / SINTA Rules violations */}
                          <div className="space-y-2.5">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Pelanggaran Aturan Scopus Q1 / SINTA 2026</span>
                            {reviewResult.pillars.imradCompliance.violations.length === 0 ? (
                              <p className="text-xs text-emerald-600 italic">Naskah mematuhi kaidah arsitektur ilmiah dengan sempurna.</p>
                            ) : (
                              <div className="space-y-2">
                                {reviewResult.pillars.imradCompliance.violations.map((v, i) => (
                                  <div key={i} className="bg-slate-50 border border-slate-150 p-3 rounded-lg text-xs">
                                    <div className="font-extrabold text-slate-800 flex items-center gap-1.5 text-[11px]">
                                      <ShieldAlert className="h-4 w-4 text-slate-600" />
                                      {v.rule}
                                    </div>
                                    <p className="text-slate-500 text-[11px] mt-1 leading-relaxed italic">{v.details}</p>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 pt-3 border-t border-slate-100 text-[10px] text-slate-500 italic">
                        *Mengevaluasi kontribusi orisinalitas ilmiah (novelty) dan koherensi teori dalam pendahuluan.
                      </div>
                    </div>
                  )}

                  {/* Pillar 4: Tata Bahasa & Tipografi */}
                  {(selectedAspectTab === "all" || selectedAspectTab === "grammar") && (
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between hover:border-indigo-300 transition-all">
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-black text-sm border border-slate-300">
                              04
                            </div>
                            <div>
                              <h3 className="font-extrabold text-sm text-slate-900 tracking-tight">Bahasa Akademik & Tipografi</h3>
                              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Academic Grammar Audit</p>
                            </div>
                          </div>
                          <span className={`px-2.5 py-1 text-xs font-bold rounded-full border ${getScoreColor(reviewResult.pillars.grammarTypography.score)}`}>
                            Grammar Score: {reviewResult.pillars.grammarTypography.score}
                          </span>
                        </div>

                        <div className="space-y-4">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Kutipan Kasus Bahasa & Typo</span>
                          
                          {reviewResult.pillars.grammarTypography.issues.length === 0 ? (
                            <p className="text-xs text-emerald-600 italic">Tata bahasa manuskrip sangat formal dan bebas ejaan kaku.</p>
                          ) : (
                            <div className="overflow-x-auto border border-slate-100 rounded-xl">
                              <table className="w-full text-left text-[11px] border-collapse">
                                <thead>
                                  <tr className="bg-slate-50/80 border-b border-slate-100 text-slate-500 uppercase tracking-wider font-extrabold text-[9px]">
                                    <th className="p-3">Teks Asli Bermasalah</th>
                                    <th className="p-3">Analisis Kesalahan</th>
                                    <th className="p-3">Saran Formulasi</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50 text-slate-700">
                                  {reviewResult.pillars.grammarTypography.issues.map((issue, i) => (
                                    <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                                      <td className="p-3 font-mono text-[10px] text-slate-600 max-w-[150px] break-words leading-relaxed">
                                        "{issue.originalQuote}"
                                      </td>
                                      <td className="p-3">
                                        <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-tight mb-1.5 ${
                                          issue.errorType === "grammar" ? "bg-amber-100 text-amber-800" :
                                          issue.errorType === "conversational_english" ? "bg-indigo-100 text-indigo-800" :
                                          "bg-rose-100 text-rose-800"
                                        }`}>
                                          {issue.errorType.replace("_", " ")}
                                        </span>
                                        <p className="text-slate-500 leading-relaxed text-[11px] italic">{issue.explanation}</p>
                                      </td>
                                      <td className="p-3 font-semibold text-indigo-700 leading-relaxed text-[11px]">
                                        "{issue.correctionSuggestion}"
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="mt-5 pt-3 border-t border-slate-100 text-[10px] text-slate-500 italic">
                        *Catatan: Editor melarang keras penggunaan bahasa percakapan (conversational/informal) di Scopus Q1.
                      </div>
                    </div>
                  )}

                  {/* Pillar 5: Audit Sitasi & Novelty */}
                  {(selectedAspectTab === "all" || selectedAspectTab === "references") && reviewResult.pillars.referenceAudit && (
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between hover:border-indigo-300 transition-all xl:col-span-2">
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center font-black text-sm border border-purple-200">
                              05
                            </div>
                            <div>
                              <h3 className="font-extrabold text-sm text-slate-900 tracking-tight">Audit Sitasi, Kemutakhiran Rujukan & Novelty</h3>
                              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Reference Recency & Novelty Audit</p>
                            </div>
                          </div>
                          <span className={`px-2.5 py-1 text-xs font-bold rounded-full border ${getScoreColor(reviewResult.pillars.referenceAudit.score)}`}>
                            Ref Score: {reviewResult.pillars.referenceAudit.score}
                          </span>
                        </div>

                        {/* Reference metrics breakdown */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
                          <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-xl text-center space-y-1">
                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Kemutakhiran (&lt; 5 Thn)</span>
                            <span className="text-xl font-black text-slate-800">{reviewResult.pillars.referenceAudit.recencyPercentage}%</span>
                            <span className="text-[9px] text-slate-500 block">Target Min: 80%</span>
                          </div>

                          <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-xl text-center space-y-1">
                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Rasio Jurnal Primer Q1/SINTA</span>
                            <span className="text-xl font-black text-slate-800">{reviewResult.pillars.referenceAudit.primarySourcePercentage}%</span>
                            <span className="text-[9px] text-slate-500 block">Target Min: 80%</span>
                          </div>

                          <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-xl text-center space-y-1">
                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Derajat Novelty Riset</span>
                            <span className="text-xl font-black text-purple-600">{reviewResult.pillars.referenceAudit.noveltyScore}/100</span>
                            <span className="text-[9px] text-slate-500 block">Orisinalitas Gagasan</span>
                          </div>
                        </div>

                        {/* Novelty comments */}
                        <div className="bg-purple-50/50 border border-purple-100 p-4 rounded-xl space-y-1.5 mb-4">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-purple-900 block">Ulasan Novelty & Pembeda Unik</span>
                          <p className="text-xs text-purple-950 leading-relaxed italic">
                            "{reviewResult.pillars.referenceAudit.noveltyComments}"
                          </p>
                        </div>

                        {/* Reference Issues */}
                        <div className="space-y-2.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Catatan Observasi Rujukan</span>
                          {reviewResult.pillars.referenceAudit.issues.length === 0 ? (
                            <p className="text-xs text-emerald-600 italic">Daftar pustaka memenuhi standar kemutakhiran dan sumber primer Q1.</p>
                          ) : (
                            <div className="space-y-2">
                              {reviewResult.pillars.referenceAudit.issues.map((iss, i) => (
                                <div key={i} className="bg-slate-50 border border-slate-200 p-3 rounded-lg text-xs space-y-1">
                                  <div className="flex items-center justify-between font-bold text-slate-800">
                                    <span className="font-mono text-indigo-600">"{iss.citation}"</span>
                                    <span className="text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded font-semibold">Merekrut Revisi</span>
                                  </div>
                                  <p className="text-slate-600 text-[11px]"><span className="font-bold text-rose-600">Masalah:</span> {iss.issue}</p>
                                  <p className="text-indigo-700 text-[11px]"><span className="font-bold">Rekomendasi Q1:</span> {iss.recommendation}</p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="mt-5 pt-3 border-t border-slate-100 text-[10px] text-slate-500 italic">
                        *Reviewer menganalisis kecukupan referensi berkualitas untuk memperkuat basis argumentasi ilmiah.
                      </div>
                    </div>
                  )}

                </div>
              </div>

              {/* SECTION: ACADEMIC POLISHING (SANDBOX SELECTION) */}
              <div className="bg-gradient-to-r from-indigo-900 to-slate-900 text-white rounded-2xl p-6 sm:p-8 space-y-6 shadow-lg border border-slate-800">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-[10px] text-indigo-300 uppercase tracking-widest font-black block">Academic English Polishing Sandbox</span>
                    <h3 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-amber-400" />
                      Ingin Meningkatkan Kualitas Bahasa Manuskrip Anda?
                    </h3>
                    <p className="text-xs text-slate-300 max-w-2xl">
                      Asesor dilarang menulis ulang manuskrip utuh Anda demi etika riset. Namun, jika Anda membutuhkan bantuan memformulasikan potongan kalimat tertentu ke standar formal Q1, gunakan modul pemoles mandiri di bawah ini.
                    </p>
                  </div>
                  
                  <div className="flex gap-2.5 self-start sm:self-auto">
                    <select
                      value={polishLanguage}
                      onChange={(e) => setPolishLanguage(e.target.value)}
                      className="bg-slate-800 text-xs font-semibold text-slate-200 border border-slate-700 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value="English (Academic)">English (Academic Q1)</option>
                      <option value="Bahasa Indonesia (Formal)">Bahasa Indonesia (Formal SINTA)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Polish Left Column: Input */}
                  <div className="space-y-3">
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">Potongan Kalimat/Paragraf Asli</label>
                    <textarea
                      value={polishInput}
                      onChange={(e) => setPolishInput(e.target.value)}
                      placeholder="Contoh: Smith (2021) bilang bahwa mesin ini bagus sekali buat menyortir barang secara cepat di gudang..."
                      className="w-full h-32 bg-slate-800/80 border border-slate-700 rounded-xl p-3 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed resize-none"
                    />
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold shrink-0">Catatan Khusus (Opsional):</span>
                      <input
                        type="text"
                        value={polishNotes}
                        onChange={(e) => setPolishNotes(e.target.value)}
                        placeholder="Contoh: Buat lebih ringkas / tekankan orisinalitas..."
                        className="flex-1 bg-slate-800/40 border border-slate-700 rounded px-2.5 py-1 text-xs text-slate-300 focus:outline-none placeholder-slate-500"
                      />
                    </div>
                    <button
                      onClick={handleRunPolish}
                      disabled={isPolishing}
                      className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 border border-indigo-500/50 cursor-pointer"
                    >
                      {isPolishing ? (
                        <>
                          <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                          <span>Sedang Memoles ke Bahasa Akademis...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                          <span>Poles Kalimat (Academic English Polishing)</span>
                        </>
                      )}
                    </button>
                    {polishError && (
                      <p className="text-[11px] text-rose-400 font-medium">⚠️ {polishError}</p>
                    )}
                  </div>

                  {/* Polish Right Column: Results */}
                  <div className="bg-slate-950/40 border border-slate-800/80 rounded-xl p-4.5 flex flex-col justify-between space-y-4">
                    {!polishedResult && !isPolishing && (
                      <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 p-6 space-y-2">
                        <FileEdit className="h-8 w-8 text-slate-600" />
                        <p className="text-xs italic leading-relaxed">
                          Hasil formulasi ulang akademik profesional kelas dunia akan muncul di bagian ini setelah Anda memasukkan draf kalimat di sebelah kiri dan menekan tombol pemoles.
                        </p>
                      </div>
                    )}

                    {isPolishing && (
                      <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 p-6 space-y-3">
                        <RefreshCw className="h-7 w-7 text-indigo-400 animate-spin" />
                        <p className="text-xs">Menganalisis koherensi sintaksis dan menaikkan kepadatan leksikal (lexical density)...</p>
                      </div>
                    )}

                    {polishedResult && !isPolishing && (
                      <div className="space-y-4">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[10px] text-indigo-300 font-bold uppercase tracking-wider">
                            <span>Formulasi Polesan Akademik</span>
                            <span className="text-[9px] bg-slate-800 text-slate-300 px-1.5 py-0.2 rounded font-mono">STANDAR Q1/SINTA</span>
                          </div>
                          
                          <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-3 text-xs leading-relaxed select-all font-sans relative group">
                            <span className="absolute top-1 right-2 text-[8px] bg-indigo-600/20 text-indigo-300 px-1 rounded opacity-0 group-hover:opacity-100 transition-opacity font-mono">KLIK UNTUK SELECT ALL</span>
                            {polishedResult.polishedText}
                          </div>
                        </div>

                        {/* Lexical Vocabulary upgrade breakdown */}
                        {polishedResult.vocabularyUpgrades && polishedResult.vocabularyUpgrades.length > 0 && (
                          <div className="space-y-2">
                            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-black block">Peningkatan Kosakata Utama:</span>
                            <div className="space-y-1.5 max-h-24 overflow-y-auto pr-1">
                              {polishedResult.vocabularyUpgrades.map((u, i) => (
                                <div key={i} className="flex items-start gap-1.5 text-[11px] leading-tight">
                                  <span className="text-rose-400 font-mono line-through">"{u.from}"</span>
                                  <ChevronRight className="h-3.5 w-3.5 text-slate-600 mt-0.5" />
                                  <span className="text-emerald-400 font-mono font-bold">"{u.to}"</span>
                                  <span className="text-slate-400 font-sans text-[10px]">({u.reason})</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Structural Improvement points */}
                        {polishedResult.improvements && polishedResult.improvements.length > 0 && (
                          <div className="space-y-1.5 border-t border-slate-800/80 pt-2.5">
                            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-black block">Modifikasi Struktur:</span>
                            <ul className="space-y-1 text-[11px] text-slate-300 list-disc list-inside">
                              {polishedResult.improvements.map((imp, i) => (
                                <li key={i} className="leading-relaxed italic">{imp}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="text-[9px] text-slate-500 italic border-t border-slate-800/40 pt-2 self-end">
                      *Gunakan hasil polesan ini dengan bijak untuk merevisi manuskrip Anda secara orisinal.
                    </div>
                  </div>
                </div>
              </div>

            </div>
          )}

        </main>
      </div>
    </div>
  );
}
