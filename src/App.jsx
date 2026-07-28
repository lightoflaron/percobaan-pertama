import React, { useState, useCallback, useRef, useEffect } from "react";

// ============================
// 1. TEMA & SUMBER
// ============================
const THEMES = {
  blue:  { name: "Clean Blue",  bg: "#F8FAFC", text: "#1E293B", primary: "#1E3A8A", accent: "#3B82F6", dalilBg: "#EFF6FF", dalilBorder: "#BFDBFE" },
  warm:  { name: "Warm Sand",   bg: "#FDFAF5", text: "#292524", primary: "#431407", accent: "#D97706", dalilBg: "#FEF3C7", dalilBorder: "#FDE68A" },
  mint:  { name: "Soft Mint",   bg: "#F4FBF9", text: "#134E4A", primary: "#042F2E", accent: "#10B981", dalilBg: "#ECFDF5", dalilBorder: "#A7F3D0" },
  blush: { name: "Blush Pink",  bg: "#FFF5F7", text: "#4C1D95", primary: "#312E81", accent: "#EC4899", dalilBg: "#FDF2F8", dalilBorder: "#FBCFE8" },
};

const SOURCES = [
  { key: "both",   label: "Al-Quran & Hadits" },
  { key: "quran",  label: "Al-Quran saja" },
  { key: "hadits", label: "Hadits saja" },
  { key: "none",   label: "Tanpa dalil" },
  { key: "custom", label: "✍️ Tulis Sendiri..." },
];

const SUGGESTIONS = [
  "Bahaya Penyakit Ain", "Adab Mendidik Anak", "Rahasia Rezeki Berkah", "Keutamaan Istighfar",
  "Menjaga Lisan", "Doa Pelindung Keluarga", "Sunnah Harian Rasulullah", "Sabar dalam Ujian",
];

// ============================
// UTILS
// ============================
let _h2cCache = null;

const loadHtml2Canvas = () => {
  if (_h2cCache) return Promise.resolve(_h2cCache);
  if (window.html2canvas) { _h2cCache = window.html2canvas; return Promise.resolve(_h2cCache); }
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";
    s.onload = () => { _h2cCache = window.html2canvas; resolve(_h2cCache); };
    s.onerror = () => reject(new Error("Gagal memuat html2canvas. Periksa koneksi internet."));
    document.head.appendChild(s);
  });
};

// Hapus latar putih dari JPG → PNG transparan
const convertJpgToTransparentPng = (dataUrl) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.width; c.height = img.height;
      const ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0);
      const d = ctx.getImageData(0, 0, c.width, c.height);
      for (let i = 0; i < d.data.length; i += 4) {
        if (d.data[i] > 230 && d.data[i + 1] > 230 && d.data[i + 2] > 230)
          d.data[i + 3] = 0;
      }
      ctx.putImageData(d, 0, 0);
      resolve(c.toDataURL("image/png"));
    };
    img.src = dataUrl;
  });

const SparkleIcon = ({ color, style }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" style={style}>
    <path d="M12 2C12 7.52285 16.4772 12 22 12C16.4772 12 12 16.4772 12 22C12 16.4772 7.52285 12 2 12C7.52285 12 12 7.52285 12 2Z" fill={color} />
  </svg>
);

// ============================
// 2. SLIDE BASE
// ============================
const SlideBase = ({ children, colors, slideNum, totalSlides, img, slideRef, socmed }) => (
  <div
    ref={slideRef}
    style={{
      width: "100%", aspectRatio: "4/5", backgroundColor: colors.bg,
      position: "relative", overflow: "hidden", display: "flex",
      flexDirection: "column", fontFamily: "'Nunito', sans-serif", boxSizing: "border-box",
    }}
  >
    {img && (
      <img src={img} alt="illustration" style={{
        position: "absolute", bottom: "6%", right: "-2%",
        width: "55%", height: "50%", objectFit: "contain", zIndex: 1, pointerEvents: "none",
      }} />
    )}
    <div style={{
      flex: 1, display: "flex", flexDirection: "column",
      padding: "24px 32px 12px", position: "relative", zIndex: 2,
      width: img ? "80%" : "100%", boxSizing: "border-box", justifyContent: "center",
    }}>
      {children}
    </div>
    <div style={{
      position: "absolute", bottom: "20px", left: 0, right: 0,
      display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", zIndex: 3,
    }}>
      <div style={{ display: "flex", gap: "5px" }}>
        {Array.from({ length: totalSlides }, (_, i) => (
          <div key={i} style={{
            width: i === slideNum ? "16px" : "5px", height: "5px", borderRadius: "3px",
            backgroundColor: i === slideNum ? colors.primary : `${colors.primary}40`,
          }} />
        ))}
      </div>
      <div style={{
        backgroundColor: "#ffffff", border: `1.5px solid ${colors.primary}`,
        borderRadius: "50px", padding: "4px 14px", display: "flex",
        alignItems: "center", gap: "10px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
      }}>
        {socmed.ig && <span style={{ fontSize: 11, color: colors.primary, fontWeight: 700, display: "flex", alignItems: "center", gap: 3 }}><span>📷</span> {socmed.ig}</span>}
        {socmed.tiktok && <span style={{ fontSize: 11, color: colors.primary, fontWeight: 700, display: "flex", alignItems: "center", gap: 3 }}><span>🎵</span> {socmed.tiktok}</span>}
        {socmed.threads && <span style={{ fontSize: 11, color: colors.primary, fontWeight: 700, display: "flex", alignItems: "center", gap: 3 }}><span>🧵</span> {socmed.threads}</span>}
        {socmed.fb && <span style={{ fontSize: 11, color: colors.primary, fontWeight: 700, display: "flex", alignItems: "center", gap: 3 }}><span>📘</span> {socmed.fb}</span>}
      </div>
    </div>
  </div>
);

// ============================
// 3. SLIDE TYPES
// ============================
const AttentionSlide = ({ slide, colors, img, slideRef, socmed }) => {
  const isLong = slide.title.length > 22;
  return (
    <SlideBase colors={colors} slideNum={0} totalSlides={5} img={img} slideRef={slideRef} socmed={socmed}>
      <div style={{ position: "relative" }}>
        <SparkleIcon color={colors.accent} style={{ position: "absolute", top: -12, left: -15, opacity: 0.8 }} />
        <h1 style={{ fontSize: isLong ? "26px" : "32px", fontWeight: "900", color: colors.primary, lineHeight: 1.2, margin: "0 0 12px 0", letterSpacing: "-0.5px" }}>
          {slide.title}
        </h1>
        <div style={{ width: "60px", height: "5px", backgroundColor: colors.accent, borderRadius: "4px", marginBottom: "14px" }} />
        <p style={{ fontSize: slide.subtitle.length > 55 ? "14px" : "16px", color: colors.text, lineHeight: 1.4, margin: "0 0 16px 0", fontWeight: 600 }}>
          {slide.subtitle}
        </p>
        <div style={{ color: colors.primary, fontSize: "22px", fontWeight: "bold" }}>↳</div>
      </div>
    </SlideBase>
  );
};

const ContentSlide = ({ slide, colors, img, slideNum, slideRef, socmed }) => {
  const headingLen = slide.heading.length;
  const bodyLen = slide.body.length;
  return (
    <SlideBase colors={colors} slideNum={slideNum} totalSlides={5} img={img} slideRef={slideRef} socmed={socmed}>
      <div style={{ display: "flex", flexDirection: "column", gap: "8px", position: "relative" }}>
        <SparkleIcon color={colors.accent} style={{ position: "absolute", top: -8, left: -20, transform: "scale(0.8)", opacity: 0.6 }} />
        <h2 style={{ fontSize: headingLen > 25 ? "20px" : "24px", fontWeight: "900", color: colors.primary, lineHeight: 1.2, margin: 0, letterSpacing: "-0.3px" }}>
          {slide.heading}
        </h2>
        <p style={{ fontSize: bodyLen > 90 ? "13px" : "15px", color: colors.text, lineHeight: 1.4, margin: 0, fontWeight: 600 }}>
          {slide.body}
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "4px", width: img ? "135%" : "100%", zIndex: 4 }}>
          {slide.contoh && (
            <div style={{ backgroundColor: "#ffffff", border: `1.5px dashed ${colors.accent}`, borderRadius: "12px", padding: "10px 12px", boxShadow: "0 2px 8px rgba(0,0,0,0.02)" }}>
              <p style={{ fontSize: 11, color: colors.accent, fontWeight: "800", margin: "0 0 2px", textTransform: "uppercase" }}>✨ Faktanya:</p>
              <p style={{ fontSize: slide.contoh.length > 70 ? "12px" : "14px", color: colors.text, lineHeight: 1.3, margin: 0, fontWeight: 700 }}>{slide.contoh}</p>
            </div>
          )}
          {slide.dalil && (
            <div style={{ backgroundColor: colors.dalilBg, border: `1.5px solid ${colors.dalilBorder}`, borderRadius: "16px 16px 16px 4px", padding: "12px", boxShadow: "0 4px 16px rgba(0,0,0,0.03)", position: "relative" }}>
              <div style={{ position: "absolute", top: -10, left: "50%", transform: "translateX(-50%)", backgroundColor: colors.primary, color: "#fff", width: 22, height: 22, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10 }}>🤍</div>
              <p style={{ fontSize: slide.dalil.length > 100 ? "12px" : "14px", color: colors.primary, lineHeight: 1.4, fontStyle: "italic", margin: "6px 0 0", fontWeight: 700, textAlign: "center" }}>
                "{slide.dalil}"
              </p>
              {slide.sumber && (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 8 }}>
                  <div style={{ height: 1, backgroundColor: colors.primary, flex: 1, opacity: 0.2 }} />
                  <p style={{ fontSize: 10, color: colors.primary, margin: 0, fontWeight: "800", textTransform: "uppercase" }}>{slide.sumber}</p>
                  <div style={{ height: 1, backgroundColor: colors.primary, flex: 1, opacity: 0.2 }} />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </SlideBase>
  );
};

const ActionSlide = ({ slide, colors, img, slideRef, socmed }) => {
  const isHeadingLong = slide.heading.length > 20;
  return (
    <SlideBase colors={colors} slideNum={4} totalSlides={5} img={img} slideRef={slideRef} socmed={socmed}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: "10px" }}>
        <SparkleIcon color={colors.accent} />
        <h2 style={{ fontSize: isHeadingLong ? "22px" : "26px", fontWeight: "900", color: colors.primary, lineHeight: 1.2, margin: 0 }}>
          {slide.heading}
        </h2>
        <p style={{ fontSize: "14px", color: colors.text, lineHeight: 1.4, margin: 0, fontWeight: 600, maxWidth: "90%" }}>
          {slide.body}
        </p>
        {slide.pesan && (
          <div style={{ backgroundColor: "#ffffff", borderRadius: "14px", padding: "12px 16px", border: `1.5px solid ${colors.dalilBorder}`, position: "relative", width: "100%" }}>
            <div style={{ position: "absolute", top: -10, left: 14, backgroundColor: colors.bg, padding: "0 6px", color: colors.accent, fontSize: 20, fontWeight: "bold" }}>"</div>
            <p style={{ fontSize: slide.pesan.length > 75 ? "13px" : "14px", color: colors.primary, margin: 0, lineHeight: 1.3, fontWeight: 800 }}>
              {slide.pesan}
            </p>
          </div>
        )}
        <div style={{ display: "flex", gap: 16, justifyContent: "center", marginTop: "4px" }}>
          {[{ icon: "♡", text: "Like" }, { icon: "💬", text: "Komen" }, { icon: "➤", text: "Share" }, { icon: "⚲", text: "Save" }].map((btn, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
              <div style={{ fontSize: 20, color: colors.primary, fontWeight: 300 }}>{btn.icon}</div>
              <span style={{ fontSize: 10, color: colors.primary, fontWeight: "700" }}>{btn.text}</span>
            </div>
          ))}
        </div>
      </div>
    </SlideBase>
  );
};

const SocmedInput = ({ icon, value, onChange, placeholder }) => (
  <div style={{ display: "flex", alignItems: "center", background: "#ffffff", borderRadius: 12, border: "1.5px solid #E2E8F0", overflow: "hidden" }}>
    <span style={{ paddingLeft: 12, fontSize: 13 }}>{icon}</span>
    <input value={value} onChange={onChange} placeholder={placeholder}
      style={{ flex: 1, padding: "10px", background: "transparent", border: "none", color: "#1E293B", outline: "none", fontSize: 12, fontWeight: 600 }} />
  </div>
);

// ============================
// 4. KOMPONEN UTAMA
// ============================
export default function App() {
  const [topic, setTopic] = useState("");
  const [slides, setSlides] = useState(null);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [themeKey, setThemeKey] = useState("blue");
  const [socmed, setSocmed] = useState({ ig: "@abdullmaa", tiktok: "", threads: "", fb: "" });
  const [sourceKey, setSourceKey] = useState("both");
  const [customSource, setCustomSource] = useState("");
  const [error, setError] = useState(null);
  const [images, setImages] = useState([null, null, null, null, null]);
  const [globalImg, setGlobalImg] = useState(null);
  const [uploadTarget, setUploadTarget] = useState("all");
  const [pendingJpg, setPendingJpg] = useState(null);

  // captureRef → elemen di hidden container → target html2canvas
  const captureRef = useRef(null);
  const fileRef = useRef(null);
  const colors = THEMES[themeKey];

  // Preload html2canvas supaya unduhan pertama tidak delay
  useEffect(() => {
    loadHtml2Canvas().catch(() => {});
  }, []);

  // ==================== UNDUH (DIPERBAIKI) ====================
  const handleDownload = async () => {
    if (!captureRef.current) { alert("Slide belum siap untuk diunduh."); return; }
    setDownloading(true);
    try {
      const h2c = await loadHtml2Canvas();
      // Tunggu semua font (Nunito) selesai dimuat sebelum capture
      await document.fonts.ready;
      await new Promise(res => setTimeout(res, 200));

      const canvas = await h2c(captureRef.current, {
        scale: 2,           // 540px hidden container × 2 = 1080px output
        useCORS: true,
        allowTaint: true,
        backgroundColor: colors.bg,
        logging: false,
        imageTimeout: 15000,
      });

      // toBlob + createObjectURL lebih andal dari toDataURL di semua browser
      await new Promise((resolve, reject) => {
        canvas.toBlob(blob => {
          if (!blob) { reject(new Error("Blob kosong, coba lagi.")); return; }
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `Dakwah_Slide${currentSlide + 1}_${(topic || "carousel").replace(/\s+/g, "_").substring(0, 20)}.png`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => URL.revokeObjectURL(url), 2000);
          resolve();
        }, "image/png");
      });
    } catch (err) {
      alert("Gagal mengunduh: " + err.message);
    } finally {
      setDownloading(false);
    }
  };

  // ==================== UPLOAD & KONVERSI JPG → PNG ====================
  const applyImage = (dataUrl) => {
    if (uploadTarget === "all") {
      setGlobalImg(dataUrl);
    } else {
      const idx = parseInt(uploadTarget, 10);
      if (!isNaN(idx) && idx >= 0 && idx < 5)
        setImages(prev => { const n = [...prev]; n[idx] = dataUrl; return n; });
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const isJpg = file.type === "image/jpeg" || file.type === "image/jpg";
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (isJpg) setPendingJpg(ev.target.result); // tahan → tampilkan dialog pilihan
      else applyImage(ev.target.result);            // PNG langsung terapkan ke slide
      e.target.value = "";
    };
    reader.readAsDataURL(file);
  };

  const processJpgConversion = async () => {
    if (!pendingJpg) return;
    try {
      const transparentPng = await convertJpgToTransparentPng(pendingJpg);
      applyImage(transparentPng);
      setPendingJpg(null);
    } catch { alert("Gagal mengonversi gambar."); }
  };

  const clearImgSlot = (target) => {
    if (target === "all") setGlobalImg(null);
    else {
      const idx = parseInt(target, 10);
      setImages(prev => { const n = [...prev]; n[idx] = null; return n; });
    }
    if (fileRef.current) fileRef.current.value = "";
  };

  const getActiveImg = (idx) => images[idx] || globalImg;

  // ==================== GENERATE KONTEN ====================
  const fetchWithRetry = async (url, opts, retries = 3) => {
    const delays = [1000, 2000, 4000];
    for (let i = 0; i < retries; i++) {
      try {
        const res = await fetch(url, opts);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return await res.json();
      } catch (e) {
        if (i === retries - 1) throw e;
        await new Promise(r => setTimeout(r, delays[i]));
      }
    }
  };

  const generate = useCallback(async (topicText) => {
    const t = topicText || topic;
    if (!t.trim()) return;
    if (sourceKey === "custom" && !customSource.trim()) {
      setError("Silakan isi sumber dalil custom terlebih dahulu.");
      return;
    }
    setTopic(t);
    setLoading(true);
    setError(null);

    const dalilLine = sourceKey === "none" ? "" : `- "dalil": "kutipan terjemahan pendek"\n  - "sumber": "referensi"`;
    let sourcePrompt = "Gunakan dalil dari Al-Quran dan Hadits.";
    if (sourceKey === "quran")  sourcePrompt = "Gunakan dalil HANYA dari Al-Quran.";
    if (sourceKey === "hadits") sourcePrompt = "Gunakan dalil HANYA dari Hadits.";
    if (sourceKey === "none")   sourcePrompt = "JANGAN sertakan dalil.";
    if (sourceKey === "custom") sourcePrompt = `Gunakan dalil HANYA dari sumber ini: "${customSource}".`;

    try {
      const apiKey = "";
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;
      const promptText = `Buat JSON carousel Instagram 5 slide tentang: "${t}"

GAYA BAHASA: Santai, ramah, to the point. SEMUA dalam Bahasa Indonesia (Tanpa Teks Arab). ${sourcePrompt}. Kalimat padat & pendek agar tidak bertumpuk.

STRUKTUR JSON YANG DIMINTA:
{
  "slides": [
    { "type": "attention", "title": "judul singkat padat", "subtitle": "hook ringkas" },
    { "type": "interest", "heading": "poin 1", "body": "penjelasan singkat", "contoh": "contoh nyata" },
    { "type": "desire", "heading": "poin 2", "body": "penjelasan singkat", "contoh": "contoh nyata" },
    { "type": "desire", "heading": "poin 3", "body": "penjelasan singkat", ${dalilLine} },
    { "type": "action", "heading": "kesimpulan", "body": "ajakan singkat", "pesan": "quote motivasi" }
  ]
}`;

      const payload = {
        contents: [{ parts: [{ text: promptText }] }],
        systemInstruction: { parts: [{ text: "Respond ONLY with valid JSON." }] },
        generationConfig: { responseMimeType: "application/json" },
      };
      const data = await fetchWithRetry(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const parsed = JSON.parse(data.candidates[0].content.parts[0].text.trim());
      setSlides(parsed.slides);
      setCurrentSlide(0);
    } catch (e) {
      setError("Gagal generate: " + e.message);
    } finally {
      setLoading(false);
    }
  }, [topic, sourceKey, customSource]);

  // Helper: render slide aktif ke ref yang diberikan
  const renderSlide = (ref) => {
    if (!slides) return null;
    const p = { colors, img: getActiveImg(currentSlide), slideRef: ref, socmed };
    if (currentSlide === 0) return <AttentionSlide slide={slides[0]} {...p} />;
    if (currentSlide < 4)  return <ContentSlide slide={slides[currentSlide]} slideNum={currentSlide} {...p} />;
    return <ActionSlide slide={slides[4]} {...p} />;
  };

  return (
    <div style={{ minHeight: "100vh", background: "#F1F5F9", color: "#0F172A", fontFamily: "'Nunito', system-ui, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap');
        * { box-sizing: border-box; margin: 0; }
        input:focus, select:focus { border-color: ${colors.accent} !important; background: #ffffff !important; }
        ::-webkit-scrollbar { width: 8px; }
        ::-webkit-scrollbar-thumb { background: #CBD5E1; border-radius: 10px; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
      `}</style>

      {/*
        HIDDEN CAPTURE CONTAINER
        Selalu ada di DOM, lebar tetap 540px, di luar layar.
        html2canvas menargetkan elemen ini — bukan slide visible yang fluid.
        scale:2 → output 1080×1350px (rasio 4:5 Instagram).
      */}
      {slides && !loading && (
        <div
          aria-hidden="true"
          style={{
            position: "fixed", left: "-9999px", top: 0,
            width: "540px", overflow: "hidden",
            pointerEvents: "none", zIndex: -1,
          }}
        >
          {renderSlide(captureRef)}
        </div>
      )}

      {/* Header */}
      <div style={{ padding: "28px 20px 20px", textAlign: "center", background: "#ffffff", borderBottom: "1px solid #E2E8F0" }}>
        <h1 style={{ fontSize: 24, fontWeight: "900", color: "#0F172A" }}>✨ STUDIO DAKWAH AI</h1>
        <p style={{ fontSize: 13, color: "#64748B", marginTop: 4, fontWeight: 600 }}>Generator Carousel Instagram — Download HD 1080px</p>
      </div>

      <div style={{ maxWidth: 500, margin: "0 auto", padding: "24px 16px" }}>

        {/* Pilihan Tema */}
        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          {Object.entries(THEMES).map(([key, t]) => (
            <button key={key} onClick={() => setThemeKey(key)} title={t.name}
              style={{ flex: 1, height: 42, borderRadius: 12, border: key === themeKey ? `2px solid ${t.primary}` : "1px solid #E2E8F0", background: t.bg, cursor: "pointer", position: "relative" }}>
              <div style={{ width: 14, height: 14, borderRadius: "50%", background: t.primary, position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)" }} />
            </button>
          ))}
        </div>

        {/* Footer Sosmed */}
        <div style={{ background: "#ffffff", padding: 16, borderRadius: 16, border: "1px solid #E2E8F0", marginBottom: 16 }}>
          <p style={{ fontSize: 13, fontWeight: 800, color: "#1E293B", marginBottom: 10 }}>🔗 Footer Sosial Media</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <SocmedInput icon="📷" value={socmed.ig}      onChange={e => setSocmed({ ...socmed, ig: e.target.value })}      placeholder="Instagram" />
            <SocmedInput icon="🎵" value={socmed.tiktok}  onChange={e => setSocmed({ ...socmed, tiktok: e.target.value })}  placeholder="TikTok" />
            <SocmedInput icon="🧵" value={socmed.threads} onChange={e => setSocmed({ ...socmed, threads: e.target.value })} placeholder="Threads" />
            <SocmedInput icon="📘" value={socmed.fb}      onChange={e => setSocmed({ ...socmed, fb: e.target.value })}      placeholder="Facebook" />
          </div>
        </div>

        {/* Sumber Dalil */}
        <div style={{ background: "#ffffff", padding: "12px 16px", borderRadius: 16, border: "1px solid #E2E8F0", marginBottom: 12, display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 13, fontWeight: 800, color: "#1E293B", whiteSpace: "nowrap" }}>📖 Sumber Dalil</span>
          <select value={sourceKey} onChange={e => setSourceKey(e.target.value)}
            style={{ flex: 1, padding: "8px 12px", borderRadius: 10, border: "1px solid #E2E8F0", background: "#F8FAFC", fontSize: 12, fontWeight: 700, color: "#1E293B" }}>
            {SOURCES.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
        </div>
        {sourceKey === "custom" && (
          <input value={customSource} onChange={e => setCustomSource(e.target.value)}
            placeholder="Contoh: Kitab Riyadhus Shalihin, Bulughul Maram..."
            style={{ width: "100%", padding: "12px 16px", borderRadius: 12, border: "1px solid #E2E8F0", fontSize: 13, fontWeight: 600, marginBottom: 12 }} />
        )}

        {/* Upload Gambar & Konversi JPG */}
        <input ref={fileRef} type="file" accept="image/*" onChange={handleFileUpload} style={{ display: "none" }} />
        <div style={{ marginBottom: 16, padding: 16, borderRadius: 16, border: "1px solid #E2E8F0", background: "#ffffff" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <span style={{ fontSize: 13, color: "#1E293B", fontWeight: 800 }}>🖼️ Gambar Ilustrasi</span>
            <div style={{ display: "flex", gap: 6 }}>
              <select value={uploadTarget} onChange={e => setUploadTarget(e.target.value)}
                style={{ padding: "6px 10px", borderRadius: 8, border: "1px solid #E2E8F0", background: "#F8FAFC", fontSize: 11, fontWeight: 700 }}>
                <option value="all">Semua Slide</option>
                {[1, 2, 3, 4, 5].map(i => <option key={i} value={i - 1}>Slide {i}</option>)}
              </select>
              <button onClick={() => fileRef.current?.click()}
                style={{ padding: "6px 14px", borderRadius: 8, border: "none", background: colors.primary, color: "#fff", fontSize: 11, fontWeight: 800, cursor: "pointer" }}>
                + Upload
              </button>
            </div>
          </div>

          {/* Dialog konversi JPG → PNG */}
          {pendingJpg && (
            <div style={{ padding: "12px 14px", borderRadius: 12, background: "#FEF9C3", border: "1.5px solid #FDE047", marginBottom: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <img src={pendingJpg} alt="preview"
                  style={{ width: 52, height: 52, objectFit: "cover", borderRadius: 8, border: "1.5px solid #FDE047", flexShrink: 0 }} />
                <div>
                  <p style={{ fontSize: 12, color: "#854D0E", fontWeight: 800, margin: 0 }}>⚠️ File JPG Terdeteksi</p>
                  <p style={{ fontSize: 11, color: "#92400E", margin: "3px 0 0", lineHeight: 1.4 }}>
                    Ingin menghapus latar putih agar gambar tampil transparan di atas slide?
                  </p>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={processJpgConversion}
                  style={{ flex: 1, padding: "9px", borderRadius: 8, border: "none", background: colors.primary, color: "#fff", fontWeight: 800, fontSize: 12, cursor: "pointer" }}>
                  ✨ Hapus Latar Putih → Terapkan ke Slide
                </button>
                <button onClick={() => { applyImage(pendingJpg); setPendingJpg(null); }}
                  style={{ padding: "9px 12px", borderRadius: 8, border: "1.5px solid #CA8A04", background: "transparent", color: "#854D0E", fontWeight: 700, fontSize: 11, cursor: "pointer", whiteSpace: "nowrap" }}>
                  Pakai Asli
                </button>
              </div>
            </div>
          )}

          {/* Preview slot gambar per slide */}
          <div style={{ display: "flex", gap: 8 }}>
            {[0, 1, 2, 3, 4].map(i => {
              const img = getActiveImg(i);
              return (
                <div key={i} style={{ flex: 1, aspectRatio: "1/1", borderRadius: 10, overflow: "hidden", border: `1px solid ${img ? colors.accent : "#E2E8F0"}`, background: img ? colors.dalilBg : "#F8FAFC", position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {img ? (
                    <>
                      <img src={img} alt="" style={{ width: "90%", height: "90%", objectFit: "contain" }} />
                      <button
                        onClick={() => clearImgSlot(images[i] ? String(i) : "all")}
                        style={{ position: "absolute", top: -2, right: -2, width: 16, height: 16, borderRadius: "50%", border: "none", background: "#EF4444", color: "#fff", fontSize: 9, cursor: "pointer", fontWeight: "bold" }}>
                        ✕
                      </button>
                    </>
                  ) : <div style={{ color: "#CBD5E1", fontSize: 12, fontWeight: 800 }}>{i + 1}</div>}
                </div>
              );
            })}
          </div>
        </div>

        {/* Input Topik & Generate */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
          <input value={topic} onChange={e => setTopic(e.target.value)}
            onKeyDown={e => e.key === "Enter" && generate()}
            placeholder="Tulis topik dakwah (misal: Keutamaan Sholat Tahajud)..."
            style={{ width: "100%", padding: "14px 18px", borderRadius: 12, fontSize: 14, border: "1px solid #E2E8F0", fontWeight: 600 }} />
          <button onClick={() => generate()} disabled={loading || !topic.trim()}
            style={{ padding: "14px 20px", borderRadius: 12, border: "none", background: loading ? "#94A3B8" : colors.primary, color: "#ffffff", fontWeight: 800, fontSize: 14, cursor: loading ? "wait" : "pointer" }}>
            {loading ? "⏳ Memproses Tulisan AI..." : "Generate Konten ✨"}
          </button>
        </div>

        {/* Saran Topik */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 24 }}>
          {SUGGESTIONS.map(s => (
            <button key={s} onClick={() => generate(s)} disabled={loading}
              style={{ padding: "6px 12px", borderRadius: 16, border: "1px solid #E2E8F0", background: "#ffffff", color: "#64748B", fontSize: 11, cursor: "pointer", fontWeight: 700 }}>
              {s}
            </button>
          ))}
        </div>

        {error && (
          <div style={{ padding: 12, borderRadius: 12, background: "#FEF2F2", color: "#EF4444", fontSize: 12, marginBottom: 20, fontWeight: 700 }}>⚠️ {error}</div>
        )}

        {loading && (
          <div style={{ aspectRatio: "4/5", borderRadius: 20, background: "#ffffff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", border: "1px solid #E2E8F0", gap: 16 }}>
            <div style={{ width: 40, height: 40, border: `3px solid ${colors.dalilBorder}`, borderTopColor: colors.primary, borderRadius: "50%", animation: "spin 1s ease-in-out infinite" }} />
            <p style={{ color: "#64748B", fontSize: 13, fontWeight: 700, margin: 0 }}>Sedang membuat konten dakwah...</p>
          </div>
        )}

        {slides && !loading && (
          <div style={{ animation: "fadeIn 0.4s ease-out" }}>
            {/* Visible slide — tanpa ref, hanya untuk tampilan */}
            <div style={{ borderRadius: "20px", overflow: "hidden", boxShadow: "0 16px 32px rgba(0,0,0,0.08)", border: "1px solid #E2E8F0" }}>
              {renderSlide(null)}
            </div>

            {/* Tombol unduh — menangkap hidden container via captureRef */}
            <button onClick={handleDownload} disabled={downloading}
              style={{ width: "100%", marginTop: 16, padding: 16, borderRadius: 14, border: "none", background: downloading ? "#94A3B8" : colors.accent, color: "#ffffff", fontSize: 15, fontWeight: 800, cursor: downloading ? "wait" : "pointer", boxShadow: `0 6px 20px ${colors.accent}50` }}>
              {downloading ? "⏳ Mengunduh HD..." : `📸 Unduh Slide ${currentSlide + 1} (PNG 1080px)`}
            </button>

            {/* Navigasi slide */}
            <div style={{ display: "flex", gap: 8, marginTop: 24 }}>
              {slides.map((s, i) => (
                <button key={i} onClick={() => setCurrentSlide(i)}
                  style={{ flex: 1, aspectRatio: "4/5", borderRadius: 10, border: i === currentSlide ? `2px solid ${colors.primary}` : "1px solid #E2E8F0", background: colors.bg, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: i === currentSlide ? 1 : 0.6 }}>
                  <span style={{ fontSize: 9, color: colors.primary, fontWeight: 900 }}>SLIDE {i + 1}</span>
                  <span style={{ fontSize: 8, color: colors.accent, marginTop: 2, fontWeight: 700 }}>{s.type.toUpperCase()}</span>
                </button>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
