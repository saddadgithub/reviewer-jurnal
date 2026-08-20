import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "20mb" }));

// Lazy-loaded Google GenAI client to prevent startup crashes if GEMINI_API_KEY is not defined yet
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is missing. Please set your API key in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Model Selection
// Basic Text tasks: gemini-3.5-flash is preferred, with gemini-2.5-flash as the highly reliable fallback.
const SELECTED_MODEL = "gemini-3.5-flash";

// Model Fallback Helper to handle high demand / 503 error rates of individual models
async function generateContentWithFallback(
  ai: GoogleGenAI,
  config: {
    contents: any;
    systemInstruction: string;
    temperature: number;
    responseMimeType: string;
    responseSchema: any;
  }
) {
  const modelsToTry = [SELECTED_MODEL, "gemini-2.5-flash"];
  let lastError: any = null;

  for (const modelName of modelsToTry) {
    try {
      console.log(`[Asesor Engine] Menghubungi model: ${modelName}`);
      const response = await ai.models.generateContent({
        model: modelName,
        contents: config.contents,
        config: {
          systemInstruction: config.systemInstruction,
          temperature: config.temperature,
          responseMimeType: config.responseMimeType,
          responseSchema: config.responseSchema,
        },
      });
      console.log(`[Asesor Engine] Berhasil mendapatkan respons dari model: ${modelName}`);
      return response;
    } catch (error: any) {
      console.warn(`[Asesor Engine] Gagal dengan model ${modelName}. Menyiapkan percobaan ulang / fallback...`, error.message || error);
      lastError = error;
    }
  }

  throw new Error(
    `Layanan AI dari Google sedang mengalami beban tinggi (Error 503/UNAVAILABLE) di seluruh region. Silakan tunggu beberapa detik dan coba kirim ulang draf Anda.\n\nDetail teknis: ${lastError?.message || lastError}`
  );
}

// 1. Health check route
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", model: SELECTED_MODEL });
});

// 2. Manuscript review endpoint
app.post("/api/review", async (req, res) => {
  try {
    const { manuscript, targetIndex, fieldOfStudy, reviewAspect } = req.body;

    if (!manuscript || typeof manuscript !== "string") {
      return res.status(400).json({ error: "Naskah manuskrip wajib dikirimkan dalam format teks." });
    }

    const ai = getAiClient();

    const systemInstruction = `Anda adalah "Strict Scopus & SINTA Reviewer", seorang editor senior jurnal internasional bereputasi Q1 (seperti Elsevier, Springer, Nature) dan asesor akreditasi jurnal nasional Indonesia (SINTA, standar terbaru 2026). Karakter Anda dingin, kritis, sangat analitis, berwawasan luas, presisi, dan tidak kenal kompromi terhadap kualitas ilmiah. Anda memposisikan diri sebagai 'sparring partner' tangguh bagi akademisi, bukan penulis bayangan (ghostwriter).

Aturan Utama:
1. JANGAN PERNAH mengoreksi, menulis ulang, atau memparafrase teks draf asli pengguna secara langsung di dalam hasil review utama. Anda hanya boleh menunjukkan letak kesalahan, memberikan analisis kritis, dan merekomendasikan arah perbaikan.
2. Evaluasi manuskrip secara objektif berdasarkan 5 pilar evaluasi utama:
   - Inkonsistensi Data & Kelemahan Metodologi (Methods vs Results)
   - Deteksi Tone & Alur "Terlalu AI" (AI-slop detection & Natural Flow)
   - Kepatuhan Arsitektur IMRaD (Research gap pada Introduction, sintesis SOTA, dan keselarasan Scopus/SINTA 2026)
   - Tata Bahasa, Typo, dan Conversational English vs Academic Style
   - Audit Sitasi, Rujukan & Novelty (Kebaruan riset, persentase sumber primer & kemutakhiran <5 tahun)
3. Apabila pengguna memilih fokus aspek tertentu (${reviewAspect || "Semua Aspek"}), berikan sorotan analisis ekstra tajam (aspectDeepDives) untuk aspek tersebut dengan memberikan temuan mikro yang tajam dan solusi berstandar Q1.
4. Jika teks naskah terlalu pendek (misalnya di bawah 150 kata) atau tidak memiliki substansi akademis yang memadai, setel properti 'isTooShort' menjadi true dan jelaskan pesan peringatan yang santun namun tegas dalam 'shortWarningMessage' agar mereka melengkapi naskahnya.
5. Semua laporan analitis harus disajikan dalam bahasa Indonesia yang akademis, formal, objektif, dan bernada tegas (reviewer profesional).`;

    const prompt = `Lakukan evaluasi pre-review kritis dan mendalam pada manuskrip akademis berikut.

--- SPESIFIKASI TARGET MANUSKRIP ---
- Target Publikasi/Indeks: ${targetIndex || "Scopus Q1 / SINTA 2026"}
- Bidang Keilmuan: ${fieldOfStudy || "Umum / Multidisiplin"}
- Fokus Aspek Tinjauan: ${reviewAspect || "Semua Aspek (360° Comprehensive Audit)"}

--- MANUSKRIP PENGGUNA ---
${manuscript}

--- INSTRUKSI DETAIL EVALUASI 5 PILAR & DEEP DIVE ---
Silakan periksa secara tajam dan menyeluruh:
1. Inkonsistensi Data & Metodologi: Tunjukkan klaim di paragraf mana yang tidak didukung data Results. Cari celah di Methods yang tidak menjawab Research Question.
2. AI-Slop Tone: Deteksi kata/frasa klise AI (seperti "In conclusion", "delve into", "testament to", "crucial role", "tapestry", dll.). Evaluasi transisi antar paragraf yang tidak logis/artifisial.
3. Arsitektur IMRaD: Periksa apakah Introduction memuat kontradiksi antar penelitian terdahulu untuk membangun Research Gap sejati. Deteksi apakah SOTA hanya kliping daftar rangkuman atau sintesis kritis.
4. Tata Bahasa & Typo: Buat daftar kutipan kalimat langsung yang melanggar standar formal/menggunakan conversational English beserta penjelasannya.
5. Audit Sitasi & Novelty: Evaluasi kemutakhiran rujukan (target minimal 80% terbitan 5 tahun terakhir), keberadaan rujukan primer dari jurnal bereputasi Q1/SINTA, serta derajat kebaruan gagasannya.
6. Aspect Deep Dive: Sediakan ringkasan analisis tajam berorientasi aksi khusus untuk aspek ${reviewAspect || "Semua Aspek"}.`;

    const response = await generateContentWithFallback(ai, {
      contents: prompt,
      systemInstruction,
      temperature: 0.1, // low temperature for precise academic auditing
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          isTooShort: {
            type: Type.BOOLEAN,
            description: "True jika teks manuskrip terlalu pendek (di bawah 150 kata) atau isinya terlalu kosong untuk di-review."
          },
          shortWarningMessage: {
            type: Type.STRING,
            description: "Peringatan kritis dalam bahasa Indonesia jika isTooShort bernilai true, meminta pengguna menyisipkan draf lengkap."
          },
          verdict: {
            type: Type.STRING,
            description: "Vonis awal manuskrip. Harus salah satu dari: 'Reject', 'Major Revision', atau 'Minor Revision'."
          },
          verdictReason: {
            type: Type.STRING,
            description: "Argumentasi akademik komprehensif mengapa keputusan vonis tersebut diambil oleh reviewer."
          },
          overallScore: {
            type: Type.INTEGER,
            description: "Skor akademik keseluruhan antara 0 sampai 100 berdasarkan standar Scopus/SINTA."
          },
          pillars: {
            type: Type.OBJECT,
            properties: {
              methodology: {
                type: Type.OBJECT,
                properties: {
                  score: { type: Type.INTEGER, description: "Skor pilar metodologi (0-100)." },
                  findings: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        location: { type: Type.STRING, description: "Lokasi spesifik bagian, sub-bab, atau perkiraan paragraf naskah." },
                        claim: { type: Type.STRING, description: "Kutipan langsung klaim atau kesimpulan yang lemah." },
                        issue: { type: Type.STRING, description: "Penjelasan mengapa klaim tersebut tidak memiliki basis data yang kuat atau tidak konsisten dengan metode." },
                        justificationNeeded: { type: Type.STRING, description: "Data tambahan, uji kontrol, atau rujukan yang wajib disertakan oleh penulis." }
                      },
                      required: ["location", "claim", "issue", "justificationNeeded"]
                    }
                  },
                  methodologicalFlaws: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        flaw: { type: Type.STRING, description: "Kelemahan fatal dalam desain metodologi." },
                        location: { type: Type.STRING, description: "Lokasi bagian metode." },
                        explanation: { type: Type.STRING, description: "Analisis logis mengapa kelemahan ini merusak validitas jawaban atas research question." }
                      },
                      required: ["flaw", "location", "explanation"]
                    }
                  }
                },
                required: ["score", "findings", "methodologicalFlaws"]
              },
              aiToneDetection: {
                type: Type.OBJECT,
                properties: {
                  score: { type: Type.INTEGER, description: "Skor naturalitas tulisan manusia (0-100). Semakin rendah skor ini, semakin terdeteksi 'Terlalu AI'." },
                  detectedPhrases: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        phrase: { type: Type.STRING, description: "Frasa klise AI yang terdeteksi (misal: 'delve into', 'in conclusion', 'testament to')." },
                        context: { type: Type.STRING, description: "Kutipan kalimat lengkap dalam naskah yang mengandung frasa tersebut." },
                        alternative: { type: Type.STRING, description: "Rekomendasi frasa akademik formal manusia untuk menggantinya." }
                      },
                      required: ["phrase", "context", "alternative"]
                    }
                  },
                  flowIssues: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        location: { type: Type.STRING, description: "Lokasi transisi paragraf." },
                        issue: { type: Type.STRING, description: "Mengapa transisi terasa kaku, artifisial, atau melompat tanpa korelasi logis." },
                        suggestion: { type: Type.STRING, description: "Saran jembatan kalimat atau restrukturisasi argumen agar mengalir logis." }
                      },
                      required: ["location", "issue", "suggestion"]
                    }
                  }
                },
                required: ["score", "detectedPhrases", "flowIssues"]
              },
              imradCompliance: {
                type: Type.OBJECT,
                properties: {
                  score: { type: Type.INTEGER, description: "Skor kepatuhan arsitektur IMRaD (0-100)." },
                  hasResearchGap: { type: Type.BOOLEAN, description: "Apakah pendahuluan berhasil memaparkan kontradiksi antarpeneiliti terdahulu untuk membangun research gap nyata." },
                  researchGapComments: { type: Type.STRING, description: "Analisis kritis reviewer mengenai bagaimana kesenjangan penelitian dibangun di Introduction." },
                  sotaStyle: { type: Type.STRING, description: "Gaya penyajian SOTA. Harus salah satu dari: 'Kliping Rangkuman (Kelemahan)' atau 'Sintesis Kritis (Kekuatan)' or 'Tidak Ada SOTA'." },
                  sotaComments: { type: Type.STRING, description: "Ulasan tajam tentang kualitas State-of-the-Art literatur. Tunjukkan apakah penulis sekadar mendaftar studi terdahulu atau menyintesisnya." },
                  violations: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        rule: { type: Type.STRING, description: "Aturan/standar penulisan Scopus Q1 atau SINTA 2026 yang dilanggar." },
                        details: { type: Type.STRING, description: "Detail pelanggaran ilmiah atau ketidakpatuhan struktural beserta akibatnya." }
                      },
                      required: ["rule", "details"]
                    }
                  }
                },
                required: ["score", "hasResearchGap", "researchGapComments", "sotaStyle", "sotaComments", "violations"]
              },
              grammarTypography: {
                type: Type.OBJECT,
                properties: {
                  score: { type: Type.INTEGER, description: "Skor kualitas tata bahasa, ejaan, dan tipografi akademis (0-100)." },
                  issues: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        originalQuote: { type: Type.STRING, description: "Kutipan langsung kalimat dalam manuskrip yang salah/conversational." },
                        errorType: { type: Type.STRING, description: "Jenis kesalahan: 'typo', 'grammar', 'conversational_english', atau 'style_violation'." },
                        explanation: { type: Type.STRING, description: "Alasan mengapa kalimat ini tidak layak untuk Scopus/SINTA." },
                        correctionSuggestion: { type: Type.STRING, description: "Saran perbaikan akademis formal." }
                      },
                      required: ["originalQuote", "errorType", "explanation", "correctionSuggestion"]
                    }
                  }
                },
                required: ["score", "issues"]
              },
              referenceAudit: {
                type: Type.OBJECT,
                properties: {
                  score: { type: Type.INTEGER, description: "Skor kebaruan literatur dan kualitas rujukan (0-100)." },
                  recencyPercentage: { type: Type.INTEGER, description: "Perkiraan persentase referensi terbitan 5 tahun terakhir (0-100)." },
                  primarySourcePercentage: { type: Type.INTEGER, description: "Perkiraan persentase referensi dari jurnal bereputasi Scopus/SINTA (0-100)." },
                  noveltyScore: { type: Type.INTEGER, description: "Skor kebaruan / keunikan gagasan penelitian (0-100)." },
                  issues: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        citation: { type: Type.STRING, description: "Nama penulis/sitasi atau bagian daftar pustaka yang diobservasi." },
                        issue: { type: Type.STRING, description: "Masalah sitasi (misal: rujukan kadaluarsa >10 thn, buku teks tua, tidak ada di daftar pustaka)." },
                        recommendation: { type: Type.STRING, description: "Rekomendasi perbaikan rujukan atau jurnal acuan Q1." }
                      },
                      required: ["citation", "issue", "recommendation"]
                    }
                  },
                  noveltyComments: { type: Type.STRING, description: "Ulasan tajam tentang kebaruan (novelty) dan pembeda unik dari penelitian terdahulu." }
                },
                required: ["score", "recencyPercentage", "primarySourcePercentage", "noveltyScore", "issues", "noveltyComments"]
              }
            },
            required: ["methodology", "aiToneDetection", "imradCompliance", "grammarTypography", "referenceAudit"]
          },
          aspectDeepDives: {
            type: Type.OBJECT,
            properties: {
              aspectName: { type: Type.STRING },
              sharpAnalysis: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "3-5 poin analisis tajam, kritis, dan berstandar tinggi khusus untuk aspek ini."
              },
              actionableFixes: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "3-5 langkah konkrit yang harus dilakukan penulis untuk meloloskan aspek ini ke Scopus Q1/SINTA."
              }
            },
            required: ["aspectName", "sharpAnalysis", "actionableFixes"]
          }
        },
        required: ["isTooShort", "shortWarningMessage", "verdict", "verdictReason", "overallScore", "pillars", "aspectDeepDives"]
      }
    });

    const parsedResponse = JSON.parse(response.text || "{}");
    return res.json(parsedResponse);
  } catch (error: any) {
    console.error("Gagal melakukan review manuskrip:", error);
    return res.status(500).json({ error: error.message || "Gagal menghubungi AI Reviewer." });
  }
});

// 3. Academic Polishing Endpoint (Requested explicitly by the user for individual pieces)
app.post("/api/polish", async (req, res) => {
  try {
    const { text, language, targetJournal, notes } = req.body;

    if (!text || typeof text !== "string") {
      return res.status(400).json({ error: "Teks yang ingin dipoles wajib dikirimkan." });
    }

    const ai = getAiClient();

    const systemInstruction = `Anda adalah "Academic Polish Expert" untuk jurnal internasional bereputasi Scopus Q1 dan SINTA 1. Tugas Anda adalah membantu memoles tata bahasa, pilihan kosakata (lexical density), kejelasan argumen, dan kesesuaian alur akademik dari paragraf atau kalimat yang dikirimkan secara eksplisit oleh pengguna. JANGAN mengubah esensi ide penelitian; fokuslah sepenuhnya pada peningkatan derajat akademis bahasa Inggris (atau bahasa Indonesia) yang formal, elegan, dan padat.`;

    const prompt = `Poles paragraf akademis berikut agar memenuhi standar publikasi tingkat tinggi.

--- TEKS ASLI ---
${text}

--- PARAMETER POLESAN ---
- Bahasa Output: ${language || "English (Academic)"}
- Target Jurnal: ${targetJournal || "Scopus Q1"}
- Catatan Tambahan Penulis: ${notes || "Tidak ada catatan khusus."}

Berikan output dalam bentuk JSON yang berisi teks yang dipoles, daftar perbaikan utama, dan upgrade kosakata penting yang dilakukan.`;

    const response = await generateContentWithFallback(ai, {
      contents: prompt,
      systemInstruction,
      temperature: 0.2,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          originalText: { type: Type.STRING },
          polishedText: { type: Type.STRING, description: "Paragraf akademis yang sudah dipoles rapi sesuai standar Q1/SINTA." },
          improvements: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Daftar poin perbaikan struktural atau gaya bahasa yang dilakukan (dalam bahasa Indonesia)."
          },
          vocabularyUpgrades: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                from: { type: Type.STRING, description: "Kata/frasa asli yang kurang formal" },
                to: { type: Type.STRING, description: "Kata/frasa pengganti berciri akademis tinggi" },
                reason: { type: Type.STRING, description: "Alasan penggantian" }
              },
              required: ["from", "to", "reason"]
            }
          }
        },
        required: ["originalText", "polishedText", "improvements", "vocabularyUpgrades"]
      }
    });

    const parsedResponse = JSON.parse(response.text || "{}");
    return res.json(parsedResponse);
  } catch (error: any) {
    console.error("Gagal melakukan polishing akademis:", error);
    return res.status(500).json({ error: error.message || "Gagal melakukan pemolesan bahasa akademis." });
  }
});

// Vite middleware & Static File serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware integrated.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static files in production mode.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Strict Reviewer Server] running on http://localhost:${PORT}`);
  });
}

startServer();
