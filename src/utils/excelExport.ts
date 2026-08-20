import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { ReviewResult } from "../types";

export async function exportReviewToExcel({
  reviewResult,
  targetIndex,
  fieldOfStudy,
  uploadedFileName,
}: {
  reviewResult: ReviewResult;
  targetIndex: string;
  fieldOfStudy: string;
  uploadedFileName?: string | null;
}) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Prof. Dr. Sparring Asesor";
  workbook.created = new Date();

  // Color Palette
  const headerFill: ExcelJS.Fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF1E293B" }, // Slate 800
  };
  const headerFont: Partial<ExcelJS.Font> = {
    bold: true,
    color: { argb: "FFFFFFFF" },
    size: 11,
    name: "Calibri",
  };
  const accentFill: ExcelJS.Fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFE2E8F0" }, // Slate 200
  };

  // ----------------------------------------------------
  // SHEET 1: RINGKASAN REVIEW (OVERVIEW)
  // ----------------------------------------------------
  const overviewSheet = workbook.addWorksheet("Ringkasan Review");
  overviewSheet.views = [{ showGridLines: true }];

  overviewSheet.columns = [
    { header: "Parameter / Aspek", key: "param", width: 32 },
    { header: "Detail / Skor", key: "val", width: 65 },
  ];

  // Header row styling
  const row1 = overviewSheet.getRow(1);
  row1.font = headerFont;
  row1.fill = headerFill;
  row1.height = 24;

  // Add metadata
  overviewSheet.addRow({ param: "Target Indeksasi", val: targetIndex });
  overviewSheet.addRow({ param: "Bidang Ilmu", val: fieldOfStudy });
  overviewSheet.addRow({ param: "File Manuskrip", val: uploadedFileName || "Input Teks Langsung" });
  overviewSheet.addRow({ param: "Tanggal Review", val: new Date().toLocaleDateString("id-ID") });
  overviewSheet.addRow({ param: "Vonis Reviewer", val: reviewResult.verdict.toUpperCase() });
  overviewSheet.addRow({ param: "Overall Score", val: `${reviewResult.overallScore} / 100` });
  overviewSheet.addRow({ param: "Alasan Vonis Akademik", val: reviewResult.verdictReason });

  overviewSheet.addRow({ param: "", val: "" }); // Empty spacer row

  // Pillar scores summary section
  const pillarHeaderRow = overviewSheet.addRow(["Pilar Evaluasi", "Skor (0-100)"]);
  pillarHeaderRow.font = headerFont;
  pillarHeaderRow.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF4F46E5" }, // Indigo
  };

  overviewSheet.addRow({ param: "1. Metodologi & Data", val: reviewResult.pillars.methodology?.score ?? "-" });
  overviewSheet.addRow({ param: "2. AI-Slop & Flow Bahasa", val: reviewResult.pillars.aiToneDetection?.score ?? "-" });
  overviewSheet.addRow({ param: "3. IMRaD & Standard SOTA", val: reviewResult.pillars.imradCompliance?.score ?? "-" });
  overviewSheet.addRow({ param: "4. Bahasa Akademik & Tata Bahasa", val: reviewResult.pillars.grammarTypography?.score ?? "-" });
  overviewSheet.addRow({ param: "5. Audit Sitasi & Novelty", val: reviewResult.pillars.referenceAudit?.score ?? "-" });

  // Aspect Deep Dive if available
  if (reviewResult.aspectDeepDives) {
    overviewSheet.addRow({ param: "", val: "" });
    const deepHeaderRow = overviewSheet.addRow([
      `Analisis Tajam Aspect: ${reviewResult.aspectDeepDives.aspectName.toUpperCase()}`,
      "Rincian Temuan & Solusi",
    ]);
    deepHeaderRow.font = headerFont;
    deepHeaderRow.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF059669" }, // Emerald
    };

    reviewResult.aspectDeepDives.sharpAnalysis.forEach((analysis, i) => {
      overviewSheet.addRow({ param: `Temuan Kritis #${i + 1}`, val: analysis });
    });
    reviewResult.aspectDeepDives.actionableFixes.forEach((fix, i) => {
      overviewSheet.addRow({ param: `Solusi Q1 #${i + 1}`, val: fix });
    });
  }

  // Wrap text & align overview cells
  overviewSheet.eachRow((r) => {
    r.getCell("param").font = { bold: true, name: "Calibri" };
    r.getCell("val").alignment = { wrapText: true, vertical: "top" };
  });

  // ----------------------------------------------------
  // SHEET 2: MATRIKS REKAPITULASI CATATAN (ALL ISSUES)
  // ----------------------------------------------------
  const masterSheet = workbook.addWorksheet("Rekap Semua Catatan");
  masterSheet.views = [{ showGridLines: true }];

  masterSheet.columns = [
    { header: "No", key: "no", width: 6 },
    { header: "Aspek / Pilar", key: "pillar", width: 22 },
    { header: "Kutipan / Bagian Naskah", key: "quote", width: 35 },
    { header: "Temuan / Masalah Akademik", key: "issue", width: 40 },
    { header: "Saran Perbaikan Q1/SINTA", key: "recommendation", width: 40 },
  ];

  const masterHeader = masterSheet.getRow(1);
  masterHeader.font = headerFont;
  masterHeader.fill = headerFill;
  masterHeader.height = 24;

  let issueCounter = 1;

  // Gather Methodology
  if (reviewResult.pillars.methodology) {
    reviewResult.pillars.methodology.findings?.forEach((f) => {
      masterSheet.addRow({
        no: issueCounter++,
        pillar: "Metodologi & Data",
        quote: f.claim || f.location,
        issue: f.issue,
        recommendation: f.justificationNeeded,
      });
    });
    reviewResult.pillars.methodology.methodologicalFlaws?.forEach((flaw) => {
      masterSheet.addRow({
        no: issueCounter++,
        pillar: "Metodologi & Data",
        quote: flaw.location || flaw.flaw,
        issue: flaw.flaw,
        recommendation: flaw.explanation,
      });
    });
  }

  // AI Tone
  if (reviewResult.pillars.aiToneDetection) {
    reviewResult.pillars.aiToneDetection.detectedPhrases?.forEach((p) => {
      masterSheet.addRow({
        no: issueCounter++,
        pillar: "AI-Slop & Flow",
        quote: p.phrase,
        issue: `Frasa Terlalu AI: ${p.context}`,
        recommendation: `Ubah Menjadi Natural: "${p.alternative}"`,
      });
    });
    reviewResult.pillars.aiToneDetection.flowIssues?.forEach((fl) => {
      masterSheet.addRow({
        no: issueCounter++,
        pillar: "AI-Slop & Flow",
        quote: fl.location,
        issue: fl.issue,
        recommendation: fl.suggestion,
      });
    });
  }

  // IMRaD
  if (reviewResult.pillars.imradCompliance) {
    reviewResult.pillars.imradCompliance.violations?.forEach((v) => {
      masterSheet.addRow({
        no: issueCounter++,
        pillar: "IMRaD & SOTA",
        quote: v.rule,
        issue: v.details,
        recommendation: "Tingkatkan struktur bab sesuai kaidah standar penulisan artikel reputasi tinggi.",
      });
    });
    if (!reviewResult.pillars.imradCompliance.hasResearchGap && reviewResult.pillars.imradCompliance.researchGapComments) {
      masterSheet.addRow({
        no: issueCounter++,
        pillar: "IMRaD & SOTA",
        quote: "Research Gap Section",
        issue: "Celah riset (Research Gap) belum tegas.",
        recommendation: reviewResult.pillars.imradCompliance.researchGapComments,
      });
    }
  }

  // Grammar
  if (reviewResult.pillars.grammarTypography?.issues) {
    reviewResult.pillars.grammarTypography.issues.forEach((g) => {
      masterSheet.addRow({
        no: issueCounter++,
        pillar: "Bahasa Akademik",
        quote: g.originalQuote,
        issue: `[${g.errorType}] ${g.explanation}`,
        recommendation: `Ubah menjadi: "${g.correctionSuggestion}"`,
      });
    });
  }

  // Reference Audit
  if (reviewResult.pillars.referenceAudit?.issues) {
    reviewResult.pillars.referenceAudit.issues.forEach((r) => {
      masterSheet.addRow({
        no: issueCounter++,
        pillar: "Sitasi & Novelty",
        quote: r.citation,
        issue: r.issue,
        recommendation: r.recommendation,
      });
    });
  }

  masterSheet.eachRow((row, rowNum) => {
    if (rowNum > 1) {
      row.alignment = { wrapText: true, vertical: "top" };
      if (rowNum % 2 === 0) {
        row.fill = accentFill;
      }
    }
  });

  // ----------------------------------------------------
  // SHEET 3: METODOLOGI & DATA
  // ----------------------------------------------------
  const methSheet = workbook.addWorksheet("1. Metodologi");
  methSheet.views = [{ showGridLines: true }];
  methSheet.columns = [
    { header: "Tipe", key: "type", width: 18 },
    { header: "Lokasi / Kutipan", key: "loc", width: 28 },
    { header: "Masalah / Klaim", key: "issue", width: 35 },
    { header: "Saran / Justifikasi", key: "suggestion", width: 40 },
  ];
  methSheet.getRow(1).font = headerFont;
  methSheet.getRow(1).fill = headerFill;

  methSheet.addRow({
    type: "SKOR METODOLOGI",
    loc: `${reviewResult.pillars.methodology?.score ?? 0} / 100`,
    issue: "-",
    suggestion: "-",
  });

  reviewResult.pillars.methodology?.findings?.forEach((f) => {
    methSheet.addRow({
      type: "Klaim Tanpa Bukti",
      loc: f.location || f.claim,
      issue: f.issue,
      suggestion: f.justificationNeeded,
    });
  });

  reviewResult.pillars.methodology?.methodologicalFlaws?.forEach((flaw) => {
    methSheet.addRow({
      type: "Cacat Metodologi",
      loc: flaw.location,
      issue: flaw.flaw,
      suggestion: flaw.explanation,
    });
  });

  methSheet.eachRow((r, i) => {
    if (i > 1) r.alignment = { wrapText: true, vertical: "top" };
  });

  // ----------------------------------------------------
  // SHEET 4: AI-SLOP & FLOW
  // ----------------------------------------------------
  const aiSheet = workbook.addWorksheet("2. AI Tone & Flow");
  aiSheet.views = [{ showGridLines: true }];
  aiSheet.columns = [
    { header: "Kategori", key: "cat", width: 18 },
    { header: "Frasa / Lokasi", key: "phrase", width: 30 },
    { header: "Alasan AI Slop / Issue", key: "context", width: 35 },
    { header: "Saran Perbaikan Natural", key: "alt", width: 40 },
  ];
  aiSheet.getRow(1).font = headerFont;
  aiSheet.getRow(1).fill = headerFill;

  aiSheet.addRow({
    cat: "SKOR AI TONE",
    phrase: `${reviewResult.pillars.aiToneDetection?.score ?? 0} / 100`,
    context: "-",
    alt: "-",
  });

  reviewResult.pillars.aiToneDetection?.detectedPhrases?.forEach((p) => {
    aiSheet.addRow({
      cat: "Deteksi AI-Slop",
      phrase: p.phrase,
      context: p.context,
      alt: p.alternative,
    });
  });

  reviewResult.pillars.aiToneDetection?.flowIssues?.forEach((fl) => {
    aiSheet.addRow({
      cat: "Flow Transisi",
      phrase: fl.location,
      context: fl.issue,
      alt: fl.suggestion,
    });
  });

  aiSheet.eachRow((r, i) => {
    if (i > 1) r.alignment = { wrapText: true, vertical: "top" };
  });

  // ----------------------------------------------------
  // SHEET 5: IMRAD & SOTA
  // ----------------------------------------------------
  const imradSheet = workbook.addWorksheet("3. IMRaD & SOTA");
  imradSheet.views = [{ showGridLines: true }];
  imradSheet.columns = [
    { header: "Parameter / Aturan", key: "rule", width: 25 },
    { header: "Status / Detail Temuan", key: "details", width: 55 },
  ];
  imradSheet.getRow(1).font = headerFont;
  imradSheet.getRow(1).fill = headerFill;

  imradSheet.addRow({ rule: "Skor Compliance IMRaD", details: `${reviewResult.pillars.imradCompliance?.score ?? 0} / 100` });
  imradSheet.addRow({ rule: "Status Research Gap", details: reviewResult.pillars.imradCompliance?.hasResearchGap ? "Telah Ada / Ditemukan" : "TIDAK DITEMUKAN / LEMAH" });
  imradSheet.addRow({ rule: "Catatan Research Gap", details: reviewResult.pillars.imradCompliance?.researchGapComments || "-" });
  imradSheet.addRow({ rule: "Gaya SOTA", details: reviewResult.pillars.imradCompliance?.sotaStyle || "-" });
  imradSheet.addRow({ rule: "Catatan SOTA", details: reviewResult.pillars.imradCompliance?.sotaComments || "-" });

  reviewResult.pillars.imradCompliance?.violations?.forEach((v) => {
    imradSheet.addRow({ rule: `Pelanggaran: ${v.rule}`, details: v.details });
  });

  imradSheet.eachRow((r, i) => {
    if (i > 1) r.alignment = { wrapText: true, vertical: "top" };
  });

  // ----------------------------------------------------
  // SHEET 6: BAHASA AKADEMIK
  // ----------------------------------------------------
  const grammarSheet = workbook.addWorksheet("4. Bahasa Akademik");
  grammarSheet.views = [{ showGridLines: true }];
  grammarSheet.columns = [
    { header: "Tipe Kesalahan", key: "type", width: 18 },
    { header: "Kutipan Asli", key: "orig", width: 32 },
    { header: "Penjelasan Aturan", key: "exp", width: 38 },
    { header: "Saran Koreksi Kalimat", key: "corr", width: 38 },
  ];
  grammarSheet.getRow(1).font = headerFont;
  grammarSheet.getRow(1).fill = headerFill;

  grammarSheet.addRow({
    type: "SKOR BAHASA",
    orig: `${reviewResult.pillars.grammarTypography?.score ?? 0} / 100`,
    exp: "-",
    corr: "-",
  });

  reviewResult.pillars.grammarTypography?.issues?.forEach((g) => {
    grammarSheet.addRow({
      type: g.errorType,
      orig: g.originalQuote,
      exp: g.explanation,
      corr: g.correctionSuggestion,
    });
  });

  grammarSheet.eachRow((r, i) => {
    if (i > 1) r.alignment = { wrapText: true, vertical: "top" };
  });

  // ----------------------------------------------------
  // SHEET 7: SITASI & NOVELTY
  // ----------------------------------------------------
  if (reviewResult.pillars.referenceAudit) {
    const refSheet = workbook.addWorksheet("5. Audit Sitasi");
    refSheet.views = [{ showGridLines: true }];
    refSheet.columns = [
      { header: "Parameter / Sitasi", key: "param", width: 30 },
      { header: "Hasil / Masalah", key: "issue", width: 40 },
      { header: "Rekomendasi", key: "rec", width: 40 },
    ];
    refSheet.getRow(1).font = headerFont;
    refSheet.getRow(1).fill = headerFill;

    const ref = reviewResult.pillars.referenceAudit;
    refSheet.addRow({ param: "Skor Audit Sitasi", issue: `${ref.score} / 100`, rec: "-" });
    refSheet.addRow({ param: "Persentase Referensi Baru (10 Thn Terakhir)", issue: `${ref.recencyPercentage}%`, rec: ref.recencyPercentage < 70 ? "Perbanyak pustaka 5 tahun terakhir (min 70%)" : "Memenuhi syarat" });
    refSheet.addRow({ param: "Persentase Sumber Primer (Jurnal)", issue: `${ref.primarySourcePercentage}%`, rec: ref.primarySourcePercentage < 80 ? "Ganti rujukan buku/web dengan jurnal bereputasi" : "Memenuhi syarat" });
    refSheet.addRow({ param: "Novelty Score", issue: `${ref.noveltyScore} / 100`, rec: ref.noveltyComments || "-" });

    ref.issues?.forEach((ri) => {
      refSheet.addRow({
        param: ri.citation,
        issue: ri.issue,
        rec: ri.recommendation,
      });
    });

    refSheet.eachRow((r, i) => {
      if (i > 1) r.alignment = { wrapText: true, vertical: "top" };
    });
  }

  // Write Excel workbook and trigger download
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  const cleanName = (uploadedFileName || "Manuskrip")
    .replace(/\.[^/.]+$/, "")
    .replace(/[^a-zA-Z0-9_-]/g, "_");
  const fileName = `Review_Excel_Lengkap_${cleanName}_${targetIndex.replace(/\s+/g, "")}.xlsx`;

  saveAs(blob, fileName);
}
