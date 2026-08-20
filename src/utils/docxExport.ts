import {
  Document,
  Paragraph,
  TextRun,
  Packer,
  CommentRangeStart,
  CommentRangeEnd,
  CommentReference,
  HighlightColor,
  Table,
  TableRow,
  TableCell,
  ShadingType,
  HeadingLevel,
  AlignmentType,
  WidthType,
} from "docx";
import { saveAs } from "file-saver";
import { ReviewResult } from "../types";

interface CommentItem {
  id: number;
  quote: string;
  pillar: string;
  issue: string;
  recommendation: string;
  severity: "high" | "medium" | "low";
}

export async function exportReviewToDocx({
  reviewResult,
  manuscriptText,
  targetIndex,
  fieldOfStudy,
  uploadedFileName,
}: {
  reviewResult: ReviewResult;
  manuscriptText: string;
  targetIndex: string;
  fieldOfStudy: string;
  uploadedFileName?: string | null;
}) {
  const commentItems: CommentItem[] = [];
  let commentCounter = 1;

  // 1. Methodology Issues & Flaws
  if (reviewResult.pillars.methodology) {
    if (reviewResult.pillars.methodology.findings) {
      reviewResult.pillars.methodology.findings.forEach((f) => {
        commentItems.push({
          id: commentCounter++,
          quote: f.claim || f.location,
          pillar: "Metodologi & Data",
          issue: f.issue,
          recommendation: f.justificationNeeded,
          severity: "high",
        });
      });
    }
    if (reviewResult.pillars.methodology.methodologicalFlaws) {
      reviewResult.pillars.methodology.methodologicalFlaws.forEach((flaw) => {
        commentItems.push({
          id: commentCounter++,
          quote: flaw.location || flaw.flaw,
          pillar: "Metodologi & Data",
          issue: flaw.flaw,
          recommendation: flaw.explanation,
          severity: "high",
        });
      });
    }
  }

  // 2. AI Tone & Flow Issues
  if (reviewResult.pillars.aiToneDetection) {
    if (reviewResult.pillars.aiToneDetection.detectedPhrases) {
      reviewResult.pillars.aiToneDetection.detectedPhrases.forEach((p) => {
        commentItems.push({
          id: commentCounter++,
          quote: p.phrase,
          pillar: "AI-Slop & Flow",
          issue: `Frasa Terlalu AI/Klise: ${p.context}`,
          recommendation: `Ubah Menjadi Natural: "${p.alternative}"`,
          severity: "medium",
        });
      });
    }
    if (reviewResult.pillars.aiToneDetection.flowIssues) {
      reviewResult.pillars.aiToneDetection.flowIssues.forEach((fl) => {
        commentItems.push({
          id: commentCounter++,
          quote: fl.location,
          pillar: "AI-Slop & Flow",
          issue: fl.issue,
          recommendation: fl.suggestion,
          severity: "medium",
        });
      });
    }
  }

  // 3. IMRaD Violations
  if (reviewResult.pillars.imradCompliance) {
    if (reviewResult.pillars.imradCompliance.violations) {
      reviewResult.pillars.imradCompliance.violations.forEach((v) => {
        commentItems.push({
          id: commentCounter++,
          quote: v.rule,
          pillar: "IMRaD & SOTA",
          issue: v.details,
          recommendation: "Sesuaikan dengan standar struktur IMRaD & SOTA jurnalisme Q1.",
          severity: "high",
        });
      });
    }
    if (!reviewResult.pillars.imradCompliance.hasResearchGap && reviewResult.pillars.imradCompliance.researchGapComments) {
      commentItems.push({
        id: commentCounter++,
        quote: "Research Gap",
        pillar: "IMRaD & SOTA",
        issue: "Celah Riset (Research Gap) Kurang Jelas / Tidak Ditemukan",
        recommendation: reviewResult.pillars.imradCompliance.researchGapComments,
        severity: "high",
      });
    }
  }

  // 4. Grammar & Typography Issues
  if (reviewResult.pillars.grammarTypography?.issues) {
    reviewResult.pillars.grammarTypography.issues.forEach((g) => {
      commentItems.push({
        id: commentCounter++,
        quote: g.originalQuote,
        pillar: "Bahasa Akademik",
        issue: `[${g.errorType}] ${g.explanation}`,
        recommendation: `Saran Perbaikan: "${g.correctionSuggestion}"`,
        severity: "low",
      });
    });
  }

  // 5. Reference Audit
  if (reviewResult.pillars.referenceAudit?.issues) {
    reviewResult.pillars.referenceAudit.issues.forEach((r) => {
      commentItems.push({
        id: commentCounter++,
        quote: r.citation,
        pillar: "Sitasi & Novelty",
        issue: r.issue,
        recommendation: r.recommendation,
        severity: "medium",
      });
    });
  }

  // 2. Build docx native comments array
  const docxComments = commentItems.map((c) => ({
    id: c.id,
    author: "Prof. Dr. Sparring Asesor",
    initials: "PA",
    date: new Date(),
    children: [
      new Paragraph({
        children: [
          new TextRun({
            text: `[${c.pillar.toUpperCase()}] `,
            bold: true,
            color: "4F46E5",
          }),
          new TextRun({
            text: c.issue,
            bold: true,
          }),
        ],
      }),
      new Paragraph({
        children: [
          new TextRun({
            text: "💡 Rekomendasi Perbaikan: ",
            bold: true,
            color: "059669",
          }),
          new TextRun({
            text: c.recommendation,
          }),
        ],
      }),
    ],
  }));

  // Parse manuscript text and attach inline Word comments where quote matches
  const manuscriptParagraphs = manuscriptText
    .split(/\n+/)
    .filter((p) => p.trim().length > 0);

  const manuscriptDocElements: Paragraph[] = [];

  manuscriptParagraphs.forEach((pText) => {
    let matchesInParagraph: { comment: CommentItem; index: number; length: number }[] = [];

    commentItems.forEach((c) => {
      if (!c.quote || c.quote.trim().length < 3) return;
      const cleanQuote = c.quote.trim();
      const idx = pText.toLowerCase().indexOf(cleanQuote.toLowerCase());
      if (idx !== -1) {
        matchesInParagraph.push({
          comment: c,
          index: idx,
          length: cleanQuote.length,
        });
      }
    });

    matchesInParagraph.sort((a, b) => a.index - b.index);

    if (matchesInParagraph.length > 0) {
      const runs: (TextRun | CommentRangeStart | CommentRangeEnd | CommentReference)[] = [];
      let lastIdx = 0;

      matchesInParagraph.forEach((m) => {
        if (m.index >= lastIdx) {
          if (m.index > lastIdx) {
            runs.push(new TextRun({ text: pText.substring(lastIdx, m.index) }));
          }

          const matchedString = pText.substring(m.index, m.index + m.length);

          const hColor =
            m.comment.severity === "high"
              ? HighlightColor.RED
              : m.comment.severity === "medium"
              ? HighlightColor.YELLOW
              : HighlightColor.CYAN;

          runs.push(new CommentRangeStart(m.comment.id));
          runs.push(
            new TextRun({
              text: matchedString,
              highlight: hColor,
              bold: true,
            })
          );
          runs.push(new CommentRangeEnd(m.comment.id));
          runs.push(new CommentReference(m.comment.id));

          lastIdx = m.index + m.length;
        }
      });

      if (lastIdx < pText.length) {
        runs.push(new TextRun({ text: pText.substring(lastIdx) }));
      }

      manuscriptDocElements.push(
        new Paragraph({
          children: runs,
          spacing: { after: 180, line: 360 },
        })
      );
    } else {
      manuscriptDocElements.push(
        new Paragraph({
          children: [new TextRun({ text: pText })],
          spacing: { after: 180, line: 360 },
        })
      );
    }
  });

  // 3. Create Structured Table for Review Summary
  const tableRows = [
    new TableRow({
      tableHeader: true,
      children: [
        new TableCell({
          children: [new Paragraph({ children: [new TextRun({ text: "No", bold: true, color: "FFFFFF" })] })],
          shading: { fill: "1E293B", type: ShadingType.CLEAR },
          width: { size: 8, type: WidthType.PERCENTAGE },
        }),
        new TableCell({
          children: [new Paragraph({ children: [new TextRun({ text: "Aspek / Pilar", bold: true, color: "FFFFFF" })] })],
          shading: { fill: "1E293B", type: ShadingType.CLEAR },
          width: { size: 20, type: WidthType.PERCENTAGE },
        }),
        new TableCell({
          children: [new Paragraph({ children: [new TextRun({ text: "Kutipan / Bagian Naskah", bold: true, color: "FFFFFF" })] })],
          shading: { fill: "1E293B", type: ShadingType.CLEAR },
          width: { size: 25, type: WidthType.PERCENTAGE },
        }),
        new TableCell({
          children: [new Paragraph({ children: [new TextRun({ text: "Analisis Catatan Reviewer", bold: true, color: "FFFFFF" })] })],
          shading: { fill: "1E293B", type: ShadingType.CLEAR },
          width: { size: 25, type: WidthType.PERCENTAGE },
        }),
        new TableCell({
          children: [new Paragraph({ children: [new TextRun({ text: "Saran Perbaikan Standar Q1/SINTA", bold: true, color: "FFFFFF" })] })],
          shading: { fill: "1E293B", type: ShadingType.CLEAR },
          width: { size: 22, type: WidthType.PERCENTAGE },
        }),
      ],
    }),
    ...commentItems.map((c, idx) => {
      const bgColor = idx % 2 === 0 ? "F8FAFC" : "FFFFFF";
      return new TableRow({
        children: [
          new TableCell({
            children: [new Paragraph({ children: [new TextRun({ text: `${c.id}`, bold: true })] })],
            shading: { fill: bgColor, type: ShadingType.CLEAR },
          }),
          new TableCell({
            children: [new Paragraph({ children: [new TextRun({ text: c.pillar, bold: true, color: "4F46E5" })] })],
            shading: { fill: bgColor, type: ShadingType.CLEAR },
          }),
          new TableCell({
            children: [new Paragraph({ children: [new TextRun({ text: `"${c.quote}"`, italics: true })] })],
            shading: { fill: bgColor, type: ShadingType.CLEAR },
          }),
          new TableCell({
            children: [new Paragraph({ children: [new TextRun({ text: c.issue })] })],
            shading: { fill: bgColor, type: ShadingType.CLEAR },
          }),
          new TableCell({
            children: [new Paragraph({ children: [new TextRun({ text: c.recommendation, color: "059669" })] })],
            shading: { fill: bgColor, type: ShadingType.CLEAR },
          }),
        ],
      });
    }),
  ];

  // 4. Construct Full Document
  const doc = new Document({
    comments: {
      children: docxComments,
    },
    sections: [
      {
        properties: {},
        children: [
          // Header Banner
          new Paragraph({
            text: "HASIL PRE-REVIEW MANUSKRIP AKADEMIS",
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
            spacing: { after: 120 },
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: `Standar Asesor: ${targetIndex} | Bidang: ${fieldOfStudy}`,
                bold: true,
                color: "64748B",
              }),
            ],
            spacing: { after: 300 },
          }),

          // Verdict Card Section
          new Paragraph({
            text: "1. RINGKASAN VONIS & SKOR KELAYAKAN",
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 200, after: 120 },
          }),

          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: "VONIS REVIEWER: ", bold: true }),
                          new TextRun({
                            text: reviewResult.verdict.toUpperCase(),
                            bold: true,
                            color: reviewResult.verdict.toLowerCase().includes("reject")
                              ? "DC2626"
                              : reviewResult.verdict.toLowerCase().includes("major")
                              ? "D97706"
                              : "059669",
                          }),
                        ],
                      }),
                      new Paragraph({
                        children: [
                          new TextRun({ text: `OVERALL SCORE: `, bold: true }),
                          new TextRun({
                            text: `${reviewResult.overallScore} / 100`,
                            bold: true,
                            size: 28,
                            color: "4F46E5",
                          }),
                        ],
                        spacing: { before: 100 },
                      }),
                    ],
                    shading: { fill: "F1F5F9", type: ShadingType.CLEAR },
                  }),
                ],
              }),
            ],
          }),

          new Paragraph({
            children: [
              new TextRun({ text: "Alasan Akademik Vonis: ", bold: true }),
              new TextRun({ text: reviewResult.verdictReason }),
            ],
            spacing: { before: 150, after: 300 },
          }),

          // Aspect Deep Dive Section (if available)
          ...(reviewResult.aspectDeepDives
            ? [
                new Paragraph({
                  text: `2. ANALISIS MIKRO SANGAT TAJAM (${reviewResult.aspectDeepDives.aspectName.toUpperCase()})`,
                  heading: HeadingLevel.HEADING_2,
                  spacing: { before: 240, after: 120 },
                }),
                new Paragraph({
                  children: [new TextRun({ text: "Temuan Kritis Utama:", bold: true, color: "DC2626" })],
                  spacing: { after: 60 },
                }),
                ...reviewResult.aspectDeepDives.sharpAnalysis.map(
                  (item) =>
                    new Paragraph({
                      bullet: { level: 0 },
                      children: [new TextRun({ text: item })],
                      spacing: { after: 60 },
                    })
                ),
                new Paragraph({
                  children: [
                    new TextRun({
                      text: "Solusi Konkrit Berstandar Q1/SINTA:",
                      bold: true,
                      color: "059669",
                    }),
                  ],
                  spacing: { before: 120, after: 60 },
                }),
                ...reviewResult.aspectDeepDives.actionableFixes.map(
                  (item) =>
                    new Paragraph({
                      bullet: { level: 0 },
                      children: [new TextRun({ text: item })],
                      spacing: { after: 60 },
                    })
                ),
              ]
            : []),

          // Section 3: Manuscript with inline Word comments
          new Paragraph({
            text: "3. TEKS MANUSKRIP DENGAN KOMENTAR INLINE WORKSPACE",
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 360, after: 120 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: "Petunjuk: Teks yang diwarnai stabilo (kuning/merah/sian) secara otomatis terhubung dengan fitur Native Comments di Microsoft Word. Buka panel 'Comments' / 'Review' pada Word untuk melihat detail catatan asesor.",
                italics: true,
                color: "475569",
              }),
            ],
            spacing: { after: 200 },
          }),

          // Render manuscript paragraphs
          ...manuscriptDocElements,

          // Section 4: Full Matrix Table
          new Paragraph({
            text: "4. REKAPITULASI MATRIKS KOMENTAR & CATATAN KHUSUS",
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 400, after: 180 },
          }),

          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: tableRows,
          }),

          // Footer Notice
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: "--- Laporan ini dihasilkan secara otomatis oleh SINTA & Scopus Strict Reviewer 2026 ---",
                italics: true,
                size: 18,
                color: "94A3B8",
              }),
            ],
            spacing: { before: 400 },
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const cleanName = (uploadedFileName || "Manuskrip")
    .replace(/\.[^/.]+$/, "")
    .replace(/[^a-zA-Z0-9_-]/g, "_");
  const fileName = `Review_Word_Komentar_${cleanName}_${targetIndex.replace(/\s+/g, "")}.docx`;
  saveAs(blob, fileName);
}
