"use client";

import { CLUBES, searchClubes, findClube, norm } from "@/data/clubes";
import { useState, useEffect, useMemo, useRef, useId } from "react";
import { Plus, X, Check, Search, Shirt, Sparkles, Camera, Loader2, TrendingUp, Star, Heart, ChevronDown, ChevronUp, Trash2, ArrowUpDown, Layers, Trophy, Target, UserCheck, ExternalLink, ArrowLeft, SlidersHorizontal, Pencil } from "lucide-react";

// ---------- design tokens ----------
const COLORS = {
  canvas: "#0D1410",      // gramado à noite (fundo)
  card: "#16201A",        // superfície
  ink: "#ECE9DF",         // texto (giz)
  walnut: "#F2C230",      // ação principal (cartão amarelo)
  brass: "#8E9B93",       // texto secundário
  brassLight: "#C9D1CB",
  thread: "#E5533D",      // cartão vermelho
  pitch: "#4FB07A",       // verde positivo
  line: "#27342C",
};

const FONTS_CSS = ``;

const TIPOS = [
  { id: "titular", label: "Titular" },
  { id: "reserva", label: "Reserva" },
  { id: "terceiro", label: "Terceiro" },
  { id: "retro", label: "Retrô" },
  { id: "treino", label: "Treino" },
  { id: "especial", label: "Especial" },
];

const AUTENTICIDADES = [
  { id: "torcedor", label: "Torcedor" },
  { id: "jogador", label: "Jogador" },
  { id: "replica", label: "Réplica" },
];

const CODE_PREFIX = { titular: "TIT", reserva: "RES", terceiro: "TER", retro: "RET", treino: "TRE", especial: "ESP" };

const FORNECEDORAS = [
  "Nike", "Adidas", "Puma", "Kappa", "Umbro", "New Balance", "Le Coq Sportif",
  "Errea", "Joma", "Hummel", "Under Armour", "Reebok", "Diadora", "Lotto",
  "Macron", "Uhlsport", "Legea", "Mizuno", "Penalty", "Topper",
];
const CUSTOM_OPTION = "__custom__";

const PRESET_COLORS = ["#16201A", "#FAF8F2", "#A63A32", "#1E3A8A", COLORS.pitch, "#F2C230", "#3B5B7A", "#B0854A", "#7A6A53", "#C8102E"];

const SORT_OPTIONS = [
  { id: "recent", label: "Recentes" },
  { id: "valorPago", label: "Valor pago" },
  { id: "season", label: "Temporada" },
  { id: "club", label: "Clube (A-Z)" },
];

const emptyCompeticao = () => ({ nome: "", contexto: "", colocacao: "", resumoIA: "", tabelaVizinhos: [] });
const emptyArtilheiros = () => [];
const emptyPersonalizacao = () => ({ numero: "", nome: "", jogadorConfirmadoPelaIA: "", ehVersaoJogador: false });

// derives champion/relegated status straight from the colocação text — nothing to toggle manually
function deriveCompStatus(colocacao) {
  const lower = (colocacao || "").toLowerCase();
  return {
    campeao: lower.includes("campeã") || lower.includes("campea") || /\b1º\b|\b1o\b/.test(lower),
    rebaixado: lower.includes("rebaixad"),
  };
}

// ---------- seed data ----------
const SEED_ITEMS = [
  { id: "i1", name: "Monterrey · Titular", club: "CF Monterrey", season: "2023", country: "México", tipo: "titular", autenticidade: "torcedor", fornecedora: "Puma", padrao: "listras", primary: "#1E3A8A", colors: ["#1E3A8A", "#FAF8F2", "#231F1B"], tags: [], photoFront: null, photoBack: null, curiosidade: "", competicoes: [], artilheiros: emptyArtilheiros(), personalizacao: emptyPersonalizacao(), valueEstimate: "", valueNote: "", valorPago: "", conservacao: 0, gosto: 0, status: "possui" },
  { id: "i2", name: "Seleção Brasileira · Titular", club: "Seleção Brasileira", season: "2022", country: "Brasil", tipo: "titular", autenticidade: "torcedor", fornecedora: "Nike", primary: "#F2C230", colors: ["#F2C230", COLORS.pitch, "#1E3A8A"], tags: [], photoFront: null, photoBack: null, curiosidade: "", competicoes: [], artilheiros: emptyArtilheiros(), personalizacao: emptyPersonalizacao(), valueEstimate: "", valueNote: "", valorPago: "", conservacao: 0, gosto: 0, status: "possui" },
  { id: "i3", name: "Independiente · Titular", club: "Independiente", season: "2021", country: "Argentina", tipo: "titular", autenticidade: "torcedor", fornecedora: "Kappa", primary: "#C8102E", colors: ["#C8102E", "#FAF8F2"], tags: [], photoFront: null, photoBack: null, curiosidade: "", competicoes: [], artilheiros: emptyArtilheiros(), personalizacao: emptyPersonalizacao(), valueEstimate: "", valueNote: "", valorPago: "", conservacao: 0, gosto: 0, status: "possui" },
];

const PADROES = [
  { id: "lisa", label: "Lisa" },
  { id: "listras", label: "Listras" },
  { id: "aros", label: "Aros" },
  { id: "faixa", label: "Faixa horizontal" },
  { id: "central", label: "Faixa vertical" },
  { id: "metades", label: "Metades" },
];

// ---------- camisa desenhada (usada enquanto não há foto) ----------
const SHIRT_PATH = "M38,8 L20,15 L2,43 L21,56 L30,45 L30,122 L90,122 L90,45 L99,56 L118,43 L100,15 L82,8 Q60,28 38,8 Z";
function JerseyArt({ primary = "#FAF8F2", secondary, padrao = "lisa", size = 120, back = false, numero = "" }) {
  const ink = contrastColor(primary);
  const sec = secondary && secondary.toLowerCase() !== primary.toLowerCase() ? secondary : ink;
  const id = `c${useId().replace(/:/g, "")}`;
  const stripes = [];
  if (padrao === "listras") for (let x = 30; x < 90; x += 20) stripes.push(<rect key={x} x={x + 10} y="0" width="10" height="130" fill={sec} />);
  return (
    <svg width={size} height={size * 1.08} viewBox="0 0 120 130" style={{ display: "block", overflow: "visible" }} aria-hidden>
      <defs>
        <clipPath id={id}><path d={SHIRT_PATH} /></clipPath>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.18" /><stop offset="0.5" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.22" /></linearGradient>
      </defs>
      <path d={SHIRT_PATH} fill={primary} />
      <g clipPath={`url(#${id})`}>
        {stripes}
        {padrao === "aros" && [18, 46, 74, 102].map((y) => <rect key={y} x="0" y={y} width="120" height="14" fill={sec} />)}
        {padrao === "faixa" && <rect x="0" y="62" width="120" height="20" fill={sec} />}
        {padrao === "central" && <rect x="47" y="0" width="26" height="130" fill={sec} />}
        {padrao === "metades" && <rect x="60" y="0" width="60" height="130" fill={sec} />}
        {/* mangas e gola */}
        <path d="M2,43 L21,56 L26,50 L8,38 Z" fill={sec} opacity="0.9" />
        <path d="M118,43 L99,56 L94,50 L112,38 Z" fill={sec} opacity="0.9" />
        <rect x="0" y="0" width="120" height="130" fill={`url(#${id}g)`} />
        <path d="M30,45 L30,122 M90,45 L90,122" stroke="#000" strokeOpacity="0.12" strokeWidth="1.2" />
      </g>
      <path d="M38,8 Q60,28 82,8" fill="none" stroke={sec} strokeWidth="5" strokeLinecap="round" />
      <path d={SHIRT_PATH} fill="none" stroke="#000" strokeOpacity="0.35" strokeWidth="1.5" strokeLinejoin="round" />
      {back ? (
        <text x="60" y="84" textAnchor="middle" fontFamily="Archivo Variable" fontStretch="62%" fontWeight="800" fontSize="46" fill={ink} stroke={sec} strokeWidth="0.6">{numero || "10"}</text>
      ) : (
        <>
          <circle cx="45" cy="42" r="7" fill="none" stroke={ink} strokeWidth="2" opacity="0.9" />
          <circle cx="45" cy="42" r="2.6" fill={ink} opacity="0.9" />
          <rect x="68" y="38" width="11" height="3.4" rx="1.7" fill={ink} opacity="0.9" />
        </>
      )}
    </svg>
  );
}

// ---------- fallback icon ----------
function JerseyIcon({ primary = "#FAF8F2", size = 56 }) {
  const stroke = contrastColor(primary);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <path d="M12,27 L30,9 Q50,22 70,9 L88,27 L77,47 L66,37 L66,93 L34,93 L34,37 L23,47 Z" fill={primary} stroke={stroke} strokeWidth={3.5} strokeLinejoin="round" />
      <text x="50" y="70" textAnchor="middle" fontFamily="Archivo Variable" fontStretch="68%" fontSize="26" fontWeight="600" fill={stroke}>10</text>
    </svg>
  );
}

function Thumb({ item, size = 56 }) {
  if (item.photoFront) {
    return (
      <div style={{ width: size, height: size, borderRadius: 3, border: `1px solid ${COLORS.line}`, background: COLORS.canvas, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
        <img src={item.photoFront} alt={item.name} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", display: "block" }} />
      </div>
    );
  }
  return <JerseyArt primary={item.primary} secondary={item.colors?.[1]} padrao={item.padrao} size={size} />;
}

function StarRating({ value = 0, onChange, size = 16, readOnly = false }) {
  return (
    <div style={{ display: "flex", gap: 3 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button type="button" key={n} disabled={readOnly} onClick={() => onChange?.(n === value ? 0 : n)} style={{ background: "none", border: "none", padding: 0, cursor: readOnly ? "default" : "pointer" }}>
          <Star size={size} color={COLORS.brass} fill={n <= value ? COLORS.brass : "none"} strokeWidth={1.5} />
        </button>
      ))}
    </div>
  );
}

function ColorDots({ colors = [], size = 12 }) {
  if (!colors.length) return null;
  return <div style={{ display: "flex", gap: 3 }}>{colors.map((c, i) => <span key={c + i} style={{ width: size, height: size, borderRadius: "50%", background: c, border: `1px solid ${COLORS.line}`, display: "inline-block" }} />)}</div>;
}

// ---------- image resize ----------
function resizeImageFile(file, maxDim = 600) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) { height = Math.round(height * (maxDim / width)); width = maxDim; }
          else { width = Math.round(width * (maxDim / height)); height = maxDim; }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width; canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.72);
        resolve({ base64: dataUrl.split(",")[1], mediaType: "image/jpeg", previewUrl: dataUrl });
      };
      img.onerror = () => reject(new Error("Não foi possível ler a imagem."));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error("Não foi possível ler o arquivo."));
    reader.readAsDataURL(file);
  });
}

// padroniza a foto: tira fundo liso, recorta a camisa, centraliza em fundo branco 4:5 e corrige luz
function normalizeJerseyPhoto(dataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const W = img.width, H = img.height;
        const cv = document.createElement("canvas");
        cv.width = W; cv.height = H;
        const ctx = cv.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(img, 0, 0);
        const imgData = ctx.getImageData(0, 0, W, H);
        const d = imgData.data;
        // cor do fundo = mediana da borda
        const border = [];
        for (let x = 0; x < W; x++) { border.push(x, (H - 1) * W + x); }
        for (let y = 0; y < H; y++) { border.push(y * W, y * W + W - 1); }
        const med = (c) => { const v = border.map((i) => d[i * 4 + c]).sort((a, b) => a - b); return v[Math.floor(v.length / 2)]; };
        const bg = [med(0), med(1), med(2)];
        const dist = (i) => Math.hypot(d[i * 4] - bg[0], d[i * 4 + 1] - bg[1], d[i * 4 + 2] - bg[2]);
        const T = 42;
        const isBg = new Uint8Array(W * H);
        const stack = [];
        for (const i of border) if (!isBg[i] && dist(i) < T) { isBg[i] = 1; stack.push(i); }
        while (stack.length) {
          const i = stack.pop();
          const x = i % W, y = (i - x) / W;
          const nb = [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, y > 0 ? i - W : -1, y < H - 1 ? i + W : -1];
          for (const j of nb) if (j >= 0 && !isBg[j] && dist(j) < T) { isBg[j] = 1; stack.push(j); }
        }
        let minX = W, minY = H, maxX = 0, maxY = 0, count = 0;
        for (let i = 0; i < W * H; i++) {
          if (isBg[i]) continue;
          count++;
          const x = i % W, y = (i - x) / W;
          if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
        }
        const frac = count / (W * H);
        if (frac < 0.07 || frac > 0.93 || maxX <= minX || maxY <= minY) return resolve(dataUrl); // fundo parecido com a camisa: não mexe
        // luz: estica o brilho da camisa se a foto estiver escura
        const lum = [];
        for (let i = 0; i < W * H; i += 7) if (!isBg[i]) lum.push(0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]);
        lum.sort((a, b) => a - b);
        const p98 = lum[Math.floor(lum.length * 0.98)] || 255;
        const gain = Math.min(1.45, Math.max(1, 238 / Math.max(p98, 1)));
        for (let i = 0; i < W * H; i++) {
          if (isBg[i]) { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 255; continue; }
          d[i * 4] = Math.min(255, d[i * 4] * gain); d[i * 4 + 1] = Math.min(255, d[i * 4 + 1] * gain); d[i * 4 + 2] = Math.min(255, d[i * 4 + 2] * gain);
        }
        ctx.putImageData(imgData, 0, 0);
        const bw = maxX - minX + 1, bh = maxY - minY + 1;
        const OW = 640, OH = 800, pad = 0.07;
        const out = document.createElement("canvas");
        out.width = OW; out.height = OH;
        const o = out.getContext("2d");
        o.fillStyle = "#FFFFFF"; o.fillRect(0, 0, OW, OH);
        const scale = Math.min((OW * (1 - 2 * pad)) / bw, (OH * (1 - 2 * pad)) / bh);
        const dw = bw * scale, dh = bh * scale;
        o.imageSmoothingQuality = "high";
        o.drawImage(cv, minX, minY, bw, bh, (OW - dw) / 2, (OH - dh) / 2, dw, dh);
        resolve(out.toDataURL("image/jpeg", 0.85));
      } catch (e) { resolve(dataUrl); }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

// cores automáticas a partir da foto: olha o centro da imagem e ignora a cor do fundo (cantos)
function extractPalette(dataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const W = 80, H = 80;
        const cv = document.createElement("canvas");
        cv.width = W; cv.height = H;
        const ctx = cv.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, W, H);
        const d = ctx.getImageData(0, 0, W, H).data;
        const px = (x, y) => { const i = (y * W + x) * 4; return [d[i], d[i + 1], d[i + 2]]; };
        const corners = [px(2, 2), px(W - 3, 2), px(2, H - 3), px(W - 3, H - 3)];
        const bg = [0, 1, 2].map((c) => corners.reduce((a, k) => a + k[c], 0) / 4);
        const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
        const buckets = new Map();
        for (let y = Math.floor(H * 0.2); y < H * 0.85; y++) {
          for (let x = Math.floor(W * 0.22); x < W * 0.78; x++) {
            const c = px(x, y);
            if (dist(c, bg) < 45) continue;
            const key = c.map((v) => Math.round(v / 40)).join(",");
            const b = buckets.get(key) || { n: 0, s: [0, 0, 0] };
            b.n++; for (let k = 0; k < 3; k++) b.s[k] += c[k];
            buckets.set(key, b);
          }
        }
        const list = [...buckets.values()].map((b) => ({ n: b.n, c: b.s.map((v) => Math.round(v / b.n)) })).sort((a, b) => b.n - a.n);
        if (!list.length) return resolve(null);
        const picked = [];
        for (const it of list) { if (picked.every((p) => dist(p.c, it.c) > 70)) picked.push(it); if (picked.length === 3) break; }
        const hex = (c) => "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase();
        resolve({ primary: hex(picked[0].c), colors: picked.map((p) => hex(p.c)) });
      } catch (e) { resolve(null); }
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

function parseEstimateMidpoint(str) {
  if (!str) return 0;
  const nums = (str.match(/[\d.,]+/g) || []).map((n) => parseFloat(n.replace(/\./g, "").replace(",", "."))).filter((n) => !isNaN(n));
  if (nums.length === 0) return 0;
  if (nums.length === 1) return nums[0];
  return (nums[0] + nums[1]) / 2;
}

// ---------- shared claude call ----------
function getAccessCode() {
  try {
    let code = localStorage.getItem("manto:code");
    if (!code) {
      code = window.prompt("Código de acesso do manto (necessário só para usar a IA):") || "";
      if (code) localStorage.setItem("manto:code", code);
    }
    return code;
  } catch (e) { return ""; }
}

async function callClaude({ content, withSearch, _retryCount = 0 }) {
  const response = await fetch("/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-manto-code": getAccessCode() },
    body: JSON.stringify({ content, withSearch: Boolean(withSearch) }),
  });

  if (!response.ok) {
    const errBody = await response.text().catch(() => "");
    let detail = "";
    try { detail = JSON.parse(errBody)?.error?.message || errBody; } catch (e) { detail = errBody; }
    if (response.status === 401) { try { localStorage.removeItem("manto:code"); } catch (e) {} }
    const isTransient = /internal server error|overloaded|timeout/i.test(detail) || response.status >= 500;
    if (isTransient && _retryCount < 2) {
      await new Promise((r) => setTimeout(r, 1200 * (_retryCount + 1)));
      return callClaude({ content, withSearch, _retryCount: _retryCount + 1 });
    }
    throw new Error(detail.slice(0, 200) || `HTTP ${response.status}`);
  }
  const data = await response.json();
  const text = (data.content || []).map((b) => b.text || "").join("");
  const clean = text.replace(/```json|```/g, "").trim();
  const jsonMatch = clean.match(/\{[\s\S]*\}/);
  return JSON.parse(jsonMatch ? jsonMatch[0] : clean);
}

const COMPETICOES_SCHEMA = `"competicoes": [{"nome": "nome da competição, ex: La Liga", "contexto": "divisão e país, ex: 1ª divisão · Espanha", "colocacao": "colocação final por extenso — para ligas: 'Campeão' ou 'Nº colocado', incluindo a palavra 'rebaixado' se caiu de divisão (ex: '18º colocado (rebaixado)'); para mata-mata: apenas a fase alcançada, ex: 'Campeão', 'Vice-campeão', 'Semifinalista', 'Quartas de final' — NUNCA adicione '(Eliminado)' depois da fase, isso já fica implícito", "resumoIA": "3-4 frases sobre a campanha do time nessa competição especificamente", "fonteUrl": "URL da página que você usou pra confirmar esses dados", "tabelaVizinhos": [{"pos": 11, "time": "nome", "pontos": 42}] (SÓ inclua times cuja posição exata você tem certeza pela pesquisa; senão deixe []; máximo 5 times ao redor da posição do time analisado)}] — inclua um item pra CADA competição relevante que o time disputou naquela temporada, não invente competições que não disputou`;

const ARTILHEIROS_SCHEMA = `"artilheiros": [{"jogador": "nome do jogador", "gols": "APENAS o número de gols marcados naquela temporada por aquele time, sem parênteses nem texto adicional — ex: '18', nunca '9 (18 em todas as competições)'", "numero": "número da camisa que ele usava naquela temporada, se a pesquisa confirmar", "fotoUrl": "URL direta de uma foto real do jogador (prefira Wikipedia/Wikimedia Commons), deixe vazio se não encontrar uma URL confiável", "fonteUrl": "URL da página que confirma os gols desse jogador nessa temporada"}] (do 1º ao 3º artilheiro do time naquela temporada — só inclua um jogador na lista se você tiver certeza do nome E do número de gols dele; se não tiver os dois, não inclua esse jogador de jeito nenhum, mesmo que isso resulte em uma lista com menos de 3 nomes)`;

const RESULT_SCHEMA = `{"country": "país do clube ou seleção", "fornecedora": "nome da marca fabricante (material esportivo) mais provável", "patrocinadores": ["patrocinador master (peito) primeiro, depois os demais visíveis na camisa (manga, costas, calção); só os que você tiver certeza naquela temporada"], "primary": "#hexcolor da cor predominante desta camisa", "colors": ["#hex1","#hex2","#hex3"] (as cores principais da camisa, no máximo 3), "padrao": "UM destes valores exatos: lisa, listras (verticais), aros (horizontais), faixa (uma faixa horizontal), central (faixa vertical larga), metades", "curiosidade": "2-3 frases sobre a inspiração ou história por trás do design dessa camisa específica, se encontrar", "curiosidadeTemporada": "2-3 frases sobre como foi a temporada do time naquele ano (campanha, fatos marcantes), apenas o que a pesquisa confirmar", ${COMPETICOES_SCHEMA}, ${ARTILHEIROS_SCHEMA}, "valueEstimate": "faixa de valor estimada em reais para uma camisa usada em bom estado, ex: R$ 150–300", "valueNote": "uma frase curta sobre o que mais influencia esse valor", "valueSourceUrl": "URL de um anúncio/site real que embasou essa estimativa, se houver"}`;

function normalizeResult(parsed) {
  return {
    club: parsed.club || "",
    season: parsed.season || "",
    country: parsed.country || "",
    tipo: TIPOS.some((t) => t.id === parsed.tipo) ? parsed.tipo : undefined,
    fornecedora: parsed.fornecedora || "",
    primary: /^#[0-9A-Fa-f]{6}$/.test(parsed.primary || "") ? parsed.primary : undefined,
    colors: Array.isArray(parsed.colors) ? parsed.colors.filter((c) => /^#[0-9A-Fa-f]{6}$/.test(c)) : undefined,
    patrocinadores: Array.isArray(parsed.patrocinadores) ? parsed.patrocinadores.map((x) => String(x).trim()).filter(Boolean).slice(0, 5) : [],
    curiosidade: parsed.curiosidade || "",
    curiosidadeTemporada: parsed.curiosidadeTemporada || "",
    padrao: PADROES.some((x) => x.id === parsed.padrao) ? parsed.padrao : undefined,
    competicoes: Array.isArray(parsed.competicoes) ? parsed.competicoes.map((c) => ({
      nome: c.nome || "", contexto: c.contexto || "", colocacao: c.colocacao || "", resumoIA: c.resumoIA || "",
      fonteUrl: /^https?:\/\//.test(c.fonteUrl || "") ? c.fonteUrl : "",
      tabelaVizinhos: Array.isArray(c.tabelaVizinhos) ? c.tabelaVizinhos : [],
    })) : [],
    artilheiros: Array.isArray(parsed.artilheiros) ? parsed.artilheiros.slice(0, 3).map((a) => ({
      jogador: a.jogador || "", gols: a.gols || "", numero: a.numero || "",
      fotoUrl: /^https?:\/\//.test(a.fotoUrl || "") ? a.fotoUrl : "",
      fonteUrl: /^https?:\/\//.test(a.fonteUrl || "") ? a.fonteUrl : "",
    })) : [],
    valueEstimate: parsed.valueEstimate || "",
    valueNote: parsed.valueNote || "",
    valueSourceUrl: /^https?:\/\//.test(parsed.valueSourceUrl || "") ? parsed.valueSourceUrl : "",
  };
}

// ---------- AI path 1: photo(s) + web search (depends on image support currently unstable) ----------
async function identifyAndResearchJersey({ frontBase64, frontMediaType, backBase64, backMediaType }) {
  const tipoList = TIPOS.map((t) => t.id).join(", ");
  const instructions = `Você é um especialista em camisas de futebol colecionáveis. Analise a(s) imagem(ns) da camisa e pesquise na web pra complementar o que não der pra saber só olhando. ${backBase64 ? "A segunda imagem mostra as costas — se houver nome e número, catalogue em personalizacao e tente confirmar se corresponde a um jogador real que usou esse número naquele time naquela temporada (pesquise antes de confirmar)." : ""} Responda SOMENTE com um JSON válido, sem markdown, sem texto antes ou depois, exatamente neste formato:

{"club": "nome do clube ou seleção", "season": "temporada, ex: 2022 ou 2013/14", "tipo": "uma destas opções exatas: ${tipoList}", "personalizacao": {"numero": "número visível nas costas, se houver", "nome": "nome visível nas costas, se houver", "jogadorConfirmadoPelaIA": "nome do jogador que realmente usou esse número naquele time/temporada, SE a pesquisa confirmar; deixe vazio se não confirmar ou se o nome visível claramente não é de um jogador (ex: nome de torcedor)"}, ${RESULT_SCHEMA.slice(1)}

Regras: se não conseguir identificar o clube com confiança, retorne "club": "" e preencha o resto com base no que é visível. Nunca invente competições, colocações, tabelas ou confirmações de jogador — na dúvida, deixe vazio.`;

  const content = [
    { type: "image", source: { type: "base64", media_type: frontMediaType, data: frontBase64 } },
  ];
  if (backBase64) content.push({ type: "image", source: { type: "base64", media_type: backMediaType, data: backBase64 } });
  content.push({ type: "text", text: instructions });

  const parsed = await callClaude({ content, withSearch: true });
  const normalized = normalizeResult(parsed);
  normalized.personalizacao = {
    numero: parsed.personalizacao?.numero || "",
    nome: parsed.personalizacao?.nome || "",
    jogadorConfirmadoPelaIA: parsed.personalizacao?.jogadorConfirmadoPelaIA || "",
    ehVersaoJogador: Boolean(parsed.personalizacao?.jogadorConfirmadoPelaIA),
  };
  return normalized;
}

// ---------- AI path 2: text only (club + season) — works, no image needed ----------
async function researchJerseyByText({ club, season, tipo }) {
  const tipoLabel = TIPOS.find((t) => t.id === tipo)?.label || tipo;
  const instructions = `Você é um especialista em camisas de futebol colecionáveis. Pesquise na web informações sobre esta camisa: Clube/Seleção: ${club}, Temporada: ${season}, Modelo: ${tipoLabel}.

Responda SOMENTE com um JSON válido, sem markdown, sem texto antes ou depois, exatamente neste formato:
${RESULT_SCHEMA}

Nunca invente competições, colocações ou tabelas — se não tiver certeza de um dado, deixe o campo vazio ou a lista vazia em vez de arriscar um número errado.`;
  return normalizeResult(await callClaude({ content: instructions, withSearch: true }));
}

// ---------- AI: verify if a shirt number really belonged to a player that season (text only, works) ----------
async function verifyPlayerNumber({ club, season, numero }) {
  const instructions = `Pesquise na web: no time/seleção "${club}", na temporada ${season}, quem usou a camisa número ${numero}? Responda SOMENTE com um JSON válido, sem markdown, exatamente neste formato:
{"jogador": "nome do jogador que usou esse número naquela temporada, ou vazio se não encontrar com confiança", "confiante": true ou false}
Se não tiver certeza real, deixe "jogador" vazio e "confiante": false — não invente.`;
  return callClaude({ content: instructions, withSearch: true });
}

// ---------- shared ui bits ----------
const inputStyle = { width: "100%", padding: "10px 12px", borderRadius: 3, border: `1px solid ${COLORS.line}`, background: COLORS.card, fontFamily: "Archivo Variable", fontSize: 14, color: COLORS.ink, outline: "none" };
const textareaStyle = { ...inputStyle, resize: "vertical", lineHeight: 1.5 };
const tagButtonStyle = { padding: "6px 10px", borderRadius: 3, border: `1px solid ${COLORS.line}`, fontFamily: "Archivo Variable", fontSize: 12, cursor: "pointer" };
const selectStyle = { ...inputStyle, appearance: "auto" };

function Field({ label, children, style }) {
  return (
    <div style={{ marginBottom: 14, ...style }}>
      <div style={{ fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.brass, marginBottom: 6 }}>{label}</div>
      {children}
    </div>
  );
}

// ---------- color pickers (hex text input instead of native <input type=color>, which doesn't reliably open inside the sandboxed preview) ----------
function HexAdder({ onAdd }) {
  const [hex, setHex] = useState("");
  const valid = /^#?[0-9A-Fa-f]{6}$/.test(hex);
  function commit() {
    if (!valid) return;
    const normalized = hex.startsWith("#") ? hex : `#${hex}`;
    onAdd(normalized);
    setHex("");
  }
  return (
    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
      <input value={hex} onChange={(e) => setHex(e.target.value)} placeholder="#RRGGBB" style={{ ...inputStyle, width: 100, padding: "6px 8px", fontFamily: "Archivo Variable", fontSize: 12 }} />
      <button type="button" onClick={commit} disabled={!valid} style={{ ...tagButtonStyle, background: valid ? COLORS.walnut : COLORS.line, color: valid ? COLORS.canvas : COLORS.brass }}>adicionar</button>
    </div>
  );
}

function SingleColorPicker({ value, onChange }) {
  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 8 }}>
        {PRESET_COLORS.map((c) => (
          <button type="button" key={c} onClick={() => onChange(c)} style={{ width: 24, height: 24, borderRadius: "50%", background: c, border: value === c ? `2px solid ${COLORS.walnut}` : `1px solid ${COLORS.line}`, cursor: "pointer" }} />
        ))}
        <div style={{ width: 24, height: 24, borderRadius: "50%", background: value, border: `2px solid ${COLORS.ink}` }} title="cor atual" />
      </div>
      <HexAdder onAdd={onChange} />
    </div>
  );
}

function MultiColorPicker({ colors = [], onChange }) {
  function addColor(hex) { if (!colors.includes(hex)) onChange([...colors, hex]); }
  function removeColor(hex) { onChange(colors.filter((c) => c !== hex)); }
  return (
    <div>
      {colors.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
          {colors.map((c) => (
            <div key={c} style={{ display: "flex", alignItems: "center", gap: 4, background: COLORS.canvas, border: `1px solid ${COLORS.line}`, borderRadius: 12, padding: "3px 6px 3px 3px" }}>
              <span style={{ width: 16, height: 16, borderRadius: "50%", background: c, border: `1px solid ${COLORS.line}`, display: "inline-block" }} />
              <span style={{ fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.ink }}>{c}</span>
              <button type="button" onClick={() => removeColor(c)} style={{ background: "none", border: "none", padding: 0, cursor: "pointer", color: COLORS.thread, display: "flex" }}><X size={10} /></button>
            </div>
          ))}
        </div>
      )}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 8 }}>
        {PRESET_COLORS.filter((c) => !colors.includes(c)).map((c) => (
          <button type="button" key={c} onClick={() => addColor(c)} style={{ width: 22, height: 22, borderRadius: "50%", background: c, border: `1px solid ${COLORS.line}`, cursor: "pointer" }} />
        ))}
      </div>
      <HexAdder onAdd={addColor} />
    </div>
  );
}

// ---------- fornecedora select with "add new brand" option ----------
function FornecedoraSelect({ value, onChange }) {
  const isKnown = FORNECEDORAS.includes(value);
  const [customMode, setCustomMode] = useState(value && !isKnown);
  const [customValue, setCustomValue] = useState(isKnown ? "" : value);

  function handleSelect(e) {
    if (e.target.value === CUSTOM_OPTION) {
      setCustomMode(true);
      setCustomValue("");
      onChange("");
    } else {
      setCustomMode(false);
      onChange(e.target.value);
    }
  }

  return (
    <div>
      <select value={customMode ? CUSTOM_OPTION : value} onChange={handleSelect} style={selectStyle}>
        <option value="">Selecione...</option>
        {FORNECEDORAS.map((f) => <option key={f} value={f}>{f}</option>)}
        <option value={CUSTOM_OPTION}>+ Adicionar marca nova...</option>
      </select>
      {customMode && (
        <input
          value={customValue}
          onChange={(e) => { setCustomValue(e.target.value); onChange(e.target.value); }}
          placeholder="Nome da marca"
          style={{ ...inputStyle, marginTop: 8 }}
          autoFocus
        />
      )}
    </div>
  );
}

// ---------- competition badge (block style: name on top, status below — matches the grid mockup) ----------
function CompeticaoBadge({ comp, onClick }) {
  const { campeao, rebaixado } = deriveCompStatus(comp.colocacao);
  const color = rebaixado ? COLORS.thread : campeao ? COLORS.pitch : COLORS.ink;
  return (
    <button type="button" onClick={onClick} style={{ display: "flex", flexDirection: "column", gap: 3, padding: "8px 10px", borderRadius: 4, border: `1px solid ${COLORS.line}`, background: COLORS.canvas, cursor: "pointer", textAlign: "left", width: "100%" }}>
      <span style={{ fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.brass, fontWeight: 600 }}>{comp.nome}</span>
      <span style={{ display: "flex", alignItems: "center", gap: 4, fontFamily: "Archivo Variable", fontSize: 12, color, fontWeight: 700 }}>
        {campeao && <Trophy size={12} color={COLORS.pitch} />}
        {campeao ? "Campeão" : (comp.colocacao || "—")}
      </span>
    </button>
  );
}

function contrastColor(hex) {
  if (!/^#[0-9A-Fa-f]{6}$/.test(hex || "")) return COLORS.ink;
  const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? "#0D1410" : "#F4F1E8";
}

// wide back-view tee silhouette, shared by the fallback thumb and player avatar
function JerseySilhouette({ fill, stroke, numero, size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <path d="M12,27 L30,9 Q50,22 70,9 L88,27 L77,47 L66,37 L66,93 L34,93 L34,37 L23,47 Z" fill={fill} stroke={stroke} strokeWidth={3.5} strokeLinejoin="round" />
      {numero && <text x="50" y="70" textAnchor="middle" fontFamily="Archivo Variable" fontStretch="68%" fontSize="34" fontWeight="700" fill={stroke}>{numero}</text>}
    </svg>
  );
}

// ---------- top scorers detail modal ----------
function PlayerAvatar({ url, numero, primary, size = 60 }) {
  const [errored, setErrored] = useState(false);
  const showPhoto = url && !errored;
  const fill = /^#[0-9A-Fa-f]{6}$/.test(primary || "") ? primary : COLORS.brass;
  const stroke = contrastColor(fill);

  if (showPhoto) {
    return (
      <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
        <img src={url} alt="" onError={() => setErrored(true)} style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", border: `1px solid ${COLORS.line}`, display: "block" }} />
        {numero && (
          <div style={{ position: "absolute", bottom: -2, right: -2, background: COLORS.walnut, color: COLORS.canvas, borderRadius: "50%", width: 20, height: 20, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Archivo Variable", fontSize: 12, fontWeight: 700, border: `1.5px solid ${COLORS.canvas}` }}>
            {numero}
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: COLORS.line, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, overflow: "hidden" }}>
      <JerseySilhouette fill={fill} stroke={stroke} numero={numero} size={size * 0.96} />
    </div>
  );
}

function ArtilheirosDetailModal({ artilheiros, club, primary, onClose }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.72)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 60, padding: 20 }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: COLORS.canvas, borderRadius: 6, padding: 20, maxWidth: 420, width: "100%", maxHeight: "85vh", overflowY: "auto", borderTop: `3px solid ${COLORS.thread}` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
          <div>
            <div style={{ fontFamily: "Archivo Variable", fontStretch: "68%", fontWeight: 600, fontSize: 18, color: COLORS.ink }}>Artilheiros</div>
            <div style={{ fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.brass, marginTop: 2 }}>{club}</div>
          </div>
          <button onClick={onClose}><X size={18} color={COLORS.ink} /></button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {artilheiros.map((a, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 4px", borderBottom: i < artilheiros.length - 1 ? `1px solid ${COLORS.line}` : "none" }}>
              <div style={{ fontFamily: "Archivo Variable", fontStretch: "68%", fontWeight: 700, fontSize: 18, color: COLORS.brass, width: 20 }}>{i + 1}º</div>
              <PlayerAvatar url={a.fotoUrl} numero={a.numero} primary={primary} size={62} />
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: "Archivo Variable", fontSize: 13, fontWeight: 600, color: COLORS.ink }}>{a.jogador}</div>
                <div style={{ fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.brass }}>{a.gols ? `${a.gols} gols` : "gols não confirmados"}</div>
                {a.fonteUrl && (
                  <a href={a.fonteUrl} target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 3, marginTop: 3, fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.pitch, textDecoration: "underline" }}>
                    <ExternalLink size={9} /> fonte
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 14, fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.brass }}>Dado gerado por IA a partir de busca na web — pode conter imprecisões.</div>
      </div>
    </div>
  );
}

// ---------- competition detail modal ----------
function CompeticaoDetailModal({ comp, club, onClose }) {
  const { campeao, rebaixado } = deriveCompStatus(comp.colocacao);
  const color = rebaixado ? COLORS.thread : campeao ? COLORS.pitch : COLORS.ink;
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.72)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 60, padding: 20 }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: COLORS.canvas, borderRadius: 6, padding: 20, maxWidth: 420, width: "100%", maxHeight: "85vh", overflowY: "auto", borderTop: `3px solid ${color}` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
          <div>
            <div style={{ fontFamily: "Archivo Variable", fontStretch: "68%", fontWeight: 600, fontSize: 18, color: COLORS.ink }}>{comp.nome}</div>
            {comp.contexto && <div style={{ fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.brass, marginTop: 2 }}>{comp.contexto}</div>}
          </div>
          <button onClick={onClose}><X size={18} color={COLORS.ink} /></button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 12, marginBottom: 16 }}>
          {campeao && <Trophy size={16} color={COLORS.pitch} />}
          <span style={{ fontFamily: "Archivo Variable", fontSize: 13, fontWeight: 600, color }}>{club} — {campeao ? "Campeão" : (comp.colocacao || "colocação não informada")}</span>
        </div>

        {comp.tabelaVizinhos?.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.brass, marginBottom: 6 }}>Tabela — times próximos</div>
            <div style={{ border: `1px solid ${COLORS.line}`, borderRadius: 4, overflow: "hidden" }}>
              {comp.tabelaVizinhos.map((row, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "6px 10px", background: row.time === club ? COLORS.brassLight : i % 2 ? COLORS.card : COLORS.canvas, fontFamily: "Archivo Variable", fontSize: 11 }}>
                  <span>{row.pos}º {row.time}</span>
                  {row.pontos && <span>{row.pontos} pts</span>}
                </div>
              ))}
            </div>
          </div>
        )}

        {comp.resumoIA ? <div style={{ fontFamily: "Archivo Variable", fontSize: 13, color: COLORS.ink, lineHeight: 1.6 }}>{comp.resumoIA}</div> : <div style={{ fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.brass }}>Sem resumo cadastrado pra essa competição ainda.</div>}

        {comp.fonteUrl && (
          <a href={comp.fonteUrl} target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 4, marginTop: 12, fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.pitch, textDecoration: "underline" }}>
            <ExternalLink size={11} /> ver fonte
          </a>
        )}
        <div style={{ marginTop: 12, fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.brass }}>Dado gerado por IA a partir de busca na web — pode conter imprecisões.</div>
      </div>
    </div>
  );
}

// ---------- read-only performance preview (facts tied to club+season, not manually edited) ----------
function DesempenhoPreview({ competicoes, artilheiros, onOpenCompeticao, onOpenArtilheiros }) {
  const hasData = competicoes?.length > 0 || artilheiros?.length > 0;
  if (!hasData) {
    return <div style={{ fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.brass }}>Nenhum dado ainda — use "Buscar" ou "Identificar pela foto" acima. Isso vem da pesquisa, não é preenchido à mão.</div>;
  }
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
      {competicoes.map((comp, i) => <CompeticaoBadge key={i} comp={comp} onClick={() => onOpenCompeticao(comp)} />)}
      {artilheiros?.length > 0 && (
        <button type="button" onClick={onOpenArtilheiros} style={{ display: "flex", flexDirection: "column", gap: 3, padding: "8px 10px", borderRadius: 4, border: `1px solid ${COLORS.line}`, background: COLORS.canvas, cursor: "pointer", textAlign: "left" }}>
          <span style={{ fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.brass, fontWeight: 600 }}>Artilheiro</span>
          <span style={{ display: "flex", alignItems: "center", gap: 4, fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.thread, fontWeight: 700 }}>
            <Target size={12} color={COLORS.thread} /> {artilheiros[0].jogador}{artilheiros[0].gols ? ` (${artilheiros[0].gols})` : ""}
          </span>
        </button>
      )}
    </div>
  );
}

// ---------- item card (figurinha) ----------
function ItemCard({ item, num, onClick }) {
  const hasPhoto = Boolean(item.photoFront);
  const ink = hasPhoto ? "#0D1410" : contrastColor(item.primary);
  const tipo = TIPOS.find((t) => t.id === item.tipo)?.label;
  const big = item.season || "";
  const p = item.personalizacao;
  const hasPlayer = Boolean(p?.numero || p?.nome);
  const best = item.competicoes?.find((c) => /campe/i.test(c.colocacao || "")) || item.competicoes?.[0];
  const bestChamp = /campe/i.test(best?.colocacao || "");
  return (
    <button type="button" onClick={onClick} style={{ display: "block", textAlign: "left", padding: 0, border: "none", borderRadius: 10, overflow: "hidden", background: COLORS.card, cursor: "pointer", position: "relative", boxShadow: "0 0 0 1px rgba(255,255,255,0.06)" }}>
      <div style={{ position: "relative", background: hasPhoto ? "#FFFFFF" : item.primary, height: 178, overflow: "hidden" }}>
        <div aria-hidden style={{ position: "absolute", right: -6, top: -14, fontFamily: "Archivo Variable", fontStretch: "62%", fontWeight: 900, fontSize: big.length > 5 ? 74 : 104, lineHeight: 1, color: ink, opacity: hasPhoto ? 0.07 : 0.13, whiteSpace: "nowrap" }}>{big.length > 5 ? big.slice(0, 4) : big}</div>
        <div style={{ position: "absolute", left: 10, top: 9, fontFamily: "Archivo Variable", fontStretch: "75%", fontWeight: 800, fontSize: 13, color: ink, opacity: 0.8 }}>{String(num).padStart(3, "0")}</div>
        {item.status === "interesse" && (
          <div style={{ position: "absolute", right: 9, top: 9, background: COLORS.canvas, borderRadius: "50%", width: 24, height: 24, display: "flex", alignItems: "center", justifyContent: "center" }}><Heart size={12} color={COLORS.thread} fill={COLORS.thread} /></div>
        )}
        {!hasPhoto && <div style={{ position: "absolute", left: 10, bottom: 10, display: "flex", alignItems: "center", gap: 5, padding: "4px 10px", borderRadius: 14, background: COLORS.canvas, color: COLORS.ink, fontFamily: "Archivo Variable", fontWeight: 600, fontSize: 12 }}><Camera size={12} color={COLORS.walnut} /> sem foto</div>}
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", paddingTop: hasPhoto ? 0 : 10, filter: hasPhoto ? "none" : "drop-shadow(0 8px 10px rgba(0,0,0,0.35))" }}>
          {hasPhoto ? <img src={item.photoFront} alt={item.name} style={{ width: "100%", height: "100%", objectFit: "contain", padding: "26px 10px 8px" }} /> : <div style={{ opacity: 0.55 }}><JerseyArt primary={item.primary} secondary={item.colors?.[1]} padrao={item.padrao} size={104} /></div>}
        </div>
      </div>
      <div style={{ padding: "10px 12px 12px", background: COLORS.card }}>
        <div style={{ fontFamily: "Archivo Variable", fontStretch: "72%", fontWeight: 800, fontSize: 21, lineHeight: 1.02, color: COLORS.ink }}>{item.club || item.name}</div>
        <div style={{ marginTop: 5, fontFamily: "Archivo Variable", fontSize: 12.5, color: COLORS.brassLight }}>{item.season}{tipo ? ` ${tipo.toLowerCase()}` : ""}</div>
        <div style={{ marginTop: 1, fontFamily: "Archivo Variable", fontSize: 12.5, color: COLORS.brass, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{[item.fornecedora, ...(item.patrocinadores || []).slice(0, 2)].filter(Boolean).join(" · ") || item.country}</div>
        {(hasPlayer || best || item.valorPago || item.valorAlvo || item.valueEstimate || item.autografada || item.usadaEmJogo) && (
          <div style={{ marginTop: 9, paddingTop: 9, borderTop: `1px solid ${COLORS.line}`, display: "flex", flexDirection: "column", gap: 5, fontFamily: "Archivo Variable", fontSize: 12.5 }}>
            {hasPlayer && <div style={{ display: "flex", alignItems: "baseline", gap: 7, color: COLORS.ink }}>{p.numero && <span style={{ fontFamily: "Archivo Variable", fontStretch: "68%", fontWeight: 900, fontSize: 22, lineHeight: 1, color: COLORS.walnut }}>{p.numero}</span>}{p.nome && <span style={{ fontWeight: 700, fontSize: 14, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.nome}</span>}</div>}
            {best && <div style={{ display: "flex", alignItems: "center", gap: 5, color: bestChamp ? COLORS.walnut : COLORS.brassLight, fontWeight: bestChamp ? 700 : 500 }}><Trophy size={12} style={{ flexShrink: 0 }} /><span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{best.colocacao}</span></div>}
            {(item.valorPago || item.valueEstimate || (item.status === "interesse" && item.valorAlvo)) && <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 6 }}>{item.valorPago && <span style={{ color: COLORS.ink, fontWeight: 700 }}>R$ {item.valorPago}</span>}{item.status === "interesse" && item.valorAlvo && <span style={{ color: COLORS.walnut, fontWeight: 700 }}>até R$ {item.valorAlvo}</span>}{item.valueEstimate && <span style={{ color: COLORS.pitch, fontSize: 12 }}>vale {item.valueEstimate.replace(/R\$\s?/g, "")}</span>}</div>}
            {(item.autografada || item.usadaEmJogo) && <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>{item.autografada && <span style={{ padding: "1px 8px", borderRadius: 10, background: COLORS.walnut, color: "#0D1410", fontWeight: 700, fontSize: 11.5 }}>autografada</span>}{item.usadaEmJogo && <span style={{ padding: "1px 8px", borderRadius: 10, background: COLORS.walnut, color: "#0D1410", fontWeight: 700, fontSize: 11.5 }}>usada em jogo</span>}</div>}
          </div>
        )}
      </div>
    </button>
  );
}

// ---------- página da camisa ----------
function SectionTitle({ children }) {
  return <h2 style={{ fontFamily: "Archivo Variable", fontStretch: "70%", fontWeight: 800, fontSize: 26, color: COLORS.ink, margin: "0 0 10px" }}>{children}</h2>;
}
function FactRow({ label, children }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, padding: "12px 0", borderBottom: `1px solid ${COLORS.line}`, fontFamily: "Archivo Variable", fontSize: 15 }}>
      <span style={{ color: COLORS.brass }}>{label}</span>
      <span style={{ color: COLORS.ink, textAlign: "right", fontWeight: 500 }}>{children}</span>
    </div>
  );
}

function JerseyPage({ item, num, onClose, onEdit, onQuick, onFilter, onOpenCompeticao, onOpenArtilheiros }) {
  const [side, setSide] = useState("frente");
  const [tab, setTab] = useState("resumo");
  const hasPhoto = Boolean(item.photoFront);
  const ink = hasPhoto ? "#0D1410" : contrastColor(item.primary);
  const p = item.personalizacao;
  const tipo = TIPOS.find((t) => t.id === item.tipo)?.label;
  const aut = AUTENTICIDADES.find((a) => a.id === item.autenticidade)?.label;
  const photo = side === "costas" ? item.photoBack : item.photoFront;
  const hasBack = Boolean(item.photoBack) || !item.photoFront;
  const season = item.season || "";
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 40, background: COLORS.canvas, overflowY: "auto" }}>
      <div style={{ position: "relative", background: hasPhoto ? "#FFFFFF" : item.primary, minHeight: 420, overflow: "hidden" }}>
        <div aria-hidden style={{ position: "absolute", left: -10, bottom: -34, fontFamily: "Archivo Variable", fontStretch: "62%", fontWeight: 900, fontSize: season.length > 5 ? 150 : 230, lineHeight: 0.85, color: ink, opacity: hasPhoto ? 0.06 : 0.12, whiteSpace: "nowrap" }}>{season.length > 5 ? season.slice(0, 4) : season}</div>
        <div style={{ position: "relative", display: "flex", justifyContent: "space-between", padding: "18px 16px" }}>
          <button type="button" onClick={onClose} aria-label="Voltar" style={{ width: 42, height: 42, borderRadius: "50%", border: "none", background: COLORS.canvas, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><ArrowLeft size={20} color={COLORS.ink} /></button>
          <button type="button" onClick={onEdit} style={{ height: 42, padding: "0 16px", borderRadius: 21, border: "none", background: COLORS.canvas, display: "flex", alignItems: "center", gap: 7, fontFamily: "Archivo Variable", fontWeight: 600, fontSize: 14, color: COLORS.ink, cursor: "pointer" }}><Pencil size={15} /> Editar</button>
        </div>
        <div style={{ position: "relative", display: "flex", justifyContent: "center", padding: "6px 0 46px", filter: hasPhoto ? "none" : "drop-shadow(0 14px 16px rgba(0,0,0,0.38))" }}>
          {photo ? <img src={photo} alt={item.name} style={{ maxWidth: "88%", maxHeight: 320, objectFit: "contain" }} /> : <JerseyArt primary={item.primary} secondary={item.colors?.[1]} padrao={item.padrao} size={250} back={side === "costas"} numero={p?.numero} />}
        </div>
        {(!hasPhoto || hasBack) && (
          <div style={{ position: "absolute", left: 16, right: 16, bottom: 14, display: "flex", alignItems: "center", justifyContent: hasBack && hasPhoto ? "center" : "space-between", gap: 8 }}>
            {!hasPhoto && (
              <button type="button" onClick={onEdit} style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 20, border: "none", background: COLORS.canvas, color: COLORS.ink, fontFamily: "Archivo Variable", fontWeight: 600, fontSize: 13, cursor: "pointer", whiteSpace: "nowrap" }}><Camera size={14} color={COLORS.walnut} /> {hasBack ? "Foto" : "Adicionar foto"}</button>
            )}
            {hasBack && (
              <div style={{ display: "flex", background: COLORS.canvas, borderRadius: 20, padding: 3 }}>
                {["frente", "costas"].map((sd) => (
                  <button type="button" key={sd} onClick={() => setSide(sd)} style={{ padding: "6px 16px", borderRadius: 17, border: "none", background: side === sd ? COLORS.walnut : "transparent", color: side === sd ? "#0D1410" : COLORS.ink, fontFamily: "Archivo Variable", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>{sd === "frente" ? "Frente" : "Costas"}</button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div style={{ padding: "22px 20px 60px", maxWidth: 640, margin: "0 auto" }}>
        <div style={{ fontFamily: "Archivo Variable", fontSize: 14, color: COLORS.brass }}>{String(num).padStart(3, "0")} · {item.country}</div>
        <h1 style={{ fontFamily: "Archivo Variable", fontStretch: "66%", fontWeight: 900, fontSize: 54, lineHeight: 0.92, color: COLORS.ink, margin: "6px 0 8px" }}>{item.club || item.name}</h1>
        <div style={{ fontFamily: "Archivo Variable", fontSize: 17, color: COLORS.brassLight }}>{item.season}{tipo ? `, camisa ${tipo.toLowerCase()}` : ""}</div>

        <div style={{ display: "flex", gap: 22, marginTop: 24, borderBottom: `1px solid ${COLORS.line}` }}>
          {[{ id: "resumo", label: "Resumo" }, { id: "temporada", label: "Temporada" }, { id: "colecao", label: item.status === "possui" ? "Coleção" : "Interesse" }].map((t) => (
            <button type="button" key={t.id} onClick={() => setTab(t.id)} style={{ padding: "0 0 12px", marginBottom: -1, background: "none", border: "none", borderBottom: `3px solid ${tab === t.id ? COLORS.walnut : "transparent"}`, color: tab === t.id ? COLORS.ink : COLORS.brass, fontFamily: "Archivo Variable", fontWeight: 700, fontSize: 16, cursor: "pointer" }}>{t.label}</button>
          ))}
        </div>
        {tab === "resumo" && (<>
        {item.curiosidade && (
          <p style={{ fontFamily: "Archivo Variable", fontSize: 18, lineHeight: 1.5, color: COLORS.ink, margin: "26px 0 0", paddingLeft: 14, borderLeft: `4px solid ${COLORS.walnut}`, maxWidth: "60ch" }}>{item.curiosidade}</p>
        )}

        <div style={{ marginTop: 26 }}>
          <SectionTitle>A camisa</SectionTitle>
          <div style={{ borderTop: `1px solid ${COLORS.line}` }}>
            {item.fornecedora && <FactRow label="Material esportivo"><button type="button" onClick={() => onFilter("maker", item.fornecedora)} style={{ background: "none", border: "none", padding: 0, color: COLORS.ink, fontFamily: "inherit", fontSize: "inherit", fontWeight: 500, textDecoration: "underline", textDecorationColor: COLORS.line, textUnderlineOffset: 4, cursor: "pointer" }}>{item.fornecedora}</button></FactRow>}
            {item.patrocinadores?.length > 0 && <FactRow label="Patrocinadores"><span style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "flex-end" }}>{item.patrocinadores.map((t, i) => <button type="button" key={t} onClick={() => onFilter("sponsor", t)} style={{ padding: "4px 11px", borderRadius: 14, border: `1px solid ${i === 0 ? COLORS.walnut : COLORS.line}`, background: "none", color: i === 0 ? COLORS.walnut : COLORS.ink, fontFamily: "Archivo Variable", fontSize: 14, fontWeight: i === 0 ? 700 : 500, cursor: "pointer" }}>{t}</button>)}</span></FactRow>}
            {tipo && <FactRow label="Modelo">{tipo}</FactRow>}
            {aut && <FactRow label="Versão">{aut}{p?.ehVersaoJogador ? " (jogador confirmado)" : ""}</FactRow>}
            {item.colors?.length > 0 && <FactRow label="Cores"><ColorDots colors={item.colors} size={16} /></FactRow>}
            {p?.numero && <FactRow label="Nas costas">{p.numero}{p.nome ? ` ${p.nome}` : ""}</FactRow>}
          </div>
          {item.tags?.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginTop: 16 }}>
              {item.tags.map((t) => <span key={t} style={{ padding: "5px 12px", borderRadius: 16, border: `1px solid ${COLORS.line}`, background: COLORS.card, fontFamily: "Archivo Variable", fontSize: 13.5, color: COLORS.ink }}>{t}</span>)}
            </div>
          )}
          {item.notas && (
            <div style={{ marginTop: 22 }}>
              <SectionTitle>Minhas anotações</SectionTitle>
              <p style={{ fontFamily: "Archivo Variable", fontSize: 16, lineHeight: 1.55, color: COLORS.ink, margin: 0, whiteSpace: "pre-wrap" }}>{item.notas}</p>
            </div>
          )}
        </div>

        </>)}
        {tab === "colecao" && (<>
        <div style={{ marginTop: 22 }}>
          <SectionTitle>{item.status === "possui" ? "Na minha coleção" : "Na lista de interesse"}</SectionTitle>
          <div style={{ borderTop: `1px solid ${COLORS.line}` }}>
            {item.status === "interesse" && item.valorAlvo && <FactRow label="Quero pagar até"><span style={{ fontFamily: "Archivo Variable", fontStretch: "75%", fontWeight: 800, fontSize: 22, color: COLORS.walnut }}>R$ {item.valorAlvo}</span></FactRow>}
            {item.valueEstimate && item.status === "interesse" && <FactRow label="Vale hoje"><span style={{ color: COLORS.pitch, fontWeight: 700 }}>{item.valueEstimate}</span></FactRow>}
            {item.status === "interesse" && !item.valorAlvo && !item.valueEstimate && <p style={{ fontFamily: "Archivo Variable", fontSize: 14, lineHeight: 1.5, color: COLORS.brass, margin: "14px 0 0" }}>Toque em Editar para anotar quanto você quer pagar nessa camisa.</p>}
            {item.valorPago && <FactRow label="Paguei"><span style={{ fontFamily: "Archivo Variable", fontStretch: "75%", fontWeight: 800, fontSize: 22 }}>R$ {item.valorPago}</span></FactRow>}
            {item.valueEstimate && item.status !== "interesse" && <FactRow label="Vale hoje"><span style={{ color: COLORS.pitch, fontWeight: 700 }}>{item.valueEstimate}</span></FactRow>}
            {item.conservacao > 0 && <FactRow label="Estado"><StarRating value={item.conservacao} size={16} readOnly /></FactRow>}
            {item.gosto > 0 && <FactRow label="Quanto eu gosto"><StarRating value={item.gosto} size={16} readOnly /></FactRow>}
          </div>
          <button type="button" onClick={onQuick} style={{ marginTop: 14, width: "100%", padding: "13px 0", borderRadius: 8, border: `1.5px solid ${COLORS.walnut}`, background: "transparent", color: COLORS.walnut, fontFamily: "Archivo Variable", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>{item.status === "possui" ? "Avaliar estado e valor" : "Comprei essa camisa"}</button>
        </div>

        </>)}
        {tab === "temporada" && (<>
          {item.curiosidadeTemporada && <p style={{ fontFamily: "Archivo Variable", fontSize: 18, lineHeight: 1.5, color: COLORS.ink, margin: "24px 0 0", paddingLeft: 14, borderLeft: `4px solid ${COLORS.walnut}`, maxWidth: "60ch" }}>{item.curiosidadeTemporada}</p>}
        {(item.competicoes?.length > 0 || item.artilheiros?.length > 0) && (
          <div style={{ marginTop: 22 }}>
            <SectionTitle>A temporada</SectionTitle>
            <div style={{ borderTop: `1px solid ${COLORS.line}` }}>
              {item.competicoes?.map((comp, i) => {
                const champ = /campe/i.test(comp.colocacao || "");
                return (
                  <button type="button" key={i} onClick={() => onOpenCompeticao(comp)} style={{ display: "flex", width: "100%", justifyContent: "space-between", alignItems: "center", gap: 12, padding: "14px 0", background: "none", border: "none", borderBottom: `1px solid ${COLORS.line}`, cursor: "pointer", textAlign: "left" }}>
                    <span style={{ fontFamily: "Archivo Variable", fontSize: 16, fontWeight: 600, color: COLORS.ink }}>{comp.nome}</span>
                    <span style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: "Archivo Variable", fontSize: 15, color: champ ? COLORS.walnut : COLORS.brassLight, fontWeight: champ ? 700 : 500 }}>{champ && <Trophy size={15} />}{comp.colocacao}</span>
                  </button>
                );
              })}
              {item.artilheiros?.length > 0 && (
                <button type="button" onClick={onOpenArtilheiros} style={{ display: "flex", width: "100%", justifyContent: "space-between", alignItems: "center", gap: 12, padding: "14px 0", background: "none", border: "none", borderBottom: `1px solid ${COLORS.line}`, cursor: "pointer", textAlign: "left" }}>
                  <span style={{ fontFamily: "Archivo Variable", fontSize: 16, fontWeight: 600, color: COLORS.ink }}>Artilheiro</span>
                  <span style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: "Archivo Variable", fontSize: 15, color: COLORS.brassLight }}><Target size={15} color={COLORS.thread} />{item.artilheiros[0].jogador}{item.artilheiros[0].gols ? ` (${item.artilheiros[0].gols})` : ""}</span>
                </button>
              )}
            </div>
            <div style={{ marginTop: 10, fontFamily: "Archivo Variable", fontSize: 12.5, color: COLORS.brass }}>Dados gerados por IA a partir de busca na web. Podem conter imprecisões.</div>
          </div>
        )}
        {!(item.competicoes?.length > 0 || item.artilheiros?.length > 0 || item.curiosidadeTemporada) && <div style={{ marginTop: 24, fontFamily: "Archivo Variable", fontSize: 15, color: COLORS.brass, lineHeight: 1.5 }}>Ainda sem dados da temporada. Toque em Editar e use o botão de busca para a IA preencher campanha e artilheiros.</div>}
        </>)}
      </div>
    </div>
  );
}

function ClubeInput({ value, onChange, onPick, extra }) {
  const [open, setOpen] = useState(false);
  const sugg = useMemo(() => searchClubes(value, extra), [value, extra]);
  const exact = findClube(value, extra);
  const show = open && sugg.length > 0 && !(exact && sugg.length === 1 && norm(exact.n) === norm(value));
  return (
    <div style={{ position: "relative" }}>
      <input value={value} onChange={(e) => { onChange(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)} placeholder="Japão, Flamengo, Barcelona..." autoComplete="off" style={inputStyle} />
      {show && (
        <div style={{ position: "absolute", left: 0, right: 0, top: "100%", zIndex: 8, marginTop: 4, background: COLORS.card, border: `1px solid ${COLORS.line}`, borderRadius: 10, overflow: "hidden", boxShadow: "0 12px 30px rgba(0,0,0,0.5)" }}>
          {sugg.map((e) => (
            <button type="button" key={e.key} onMouseDown={(ev) => ev.preventDefault()} onClick={() => { onPick(e); setOpen(false); }} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "11px 12px", background: "none", border: "none", borderBottom: `1px solid ${COLORS.line}`, cursor: "pointer", textAlign: "left" }}>
              <span style={{ width: 16, height: 16, borderRadius: "50%", background: e.c[0], border: `2px solid ${e.c[1]}`, flexShrink: 0 }} />
              <span style={{ fontFamily: "Archivo Variable", fontSize: 15, fontWeight: 600, color: COLORS.ink }}>{e.n}</span>
              <span style={{ marginLeft: "auto", fontFamily: "Archivo Variable", fontSize: 12.5, color: COLORS.brass }}>{e.k === "s" ? "Seleção" : e.p}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const PATROCINADORES_COMUNS = ["LG", "Samsung", "Coca-Cola", "Banco do Brasil", "Caixa", "Itaú", "Bradesco", "Santander", "Petrobras", "Unimed", "Hyundai", "Fly Emirates", "Qatar Airways", "Rakuten", "Mastercard", "Vivo", "Claro", "TIM", "Skol", "Brahma", "Kia", "Sony", "Panasonic", "Nestlé", "Parmalat", "Semp Toshiba", "Pirelli", "Heineken"];
const TAGS_SUGERIDAS = ["Usada em jogo", "Autografada", "Edição limitada", "Comemorativa", "Com etiqueta", "Dedicatória", "Presente", "Final de campeonato", "Manga longa", "Goleiro", "Patrocínio raro"];

// ---------- lightweight quick-action modal: buy from wishlist, or re-rate without opening the full form ----------
function QuickActionModal({ item, mode, onClose, onSave }) {
  const [valorPago, setValorPago] = useState(item.valorPago || "");
  const [conservacao, setConservacao] = useState(item.conservacao || 0);
  const [gosto, setGosto] = useState(item.gosto || 0);
  const isPurchase = mode === "purchase";

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.72)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 55, padding: 20 }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: COLORS.canvas, borderRadius: 6, padding: 20, maxWidth: 380, width: "100%", borderTop: `3px solid ${isPurchase ? COLORS.pitch : COLORS.walnut}` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
          <div style={{ fontFamily: "Archivo Variable", fontStretch: "68%", fontWeight: 600, fontSize: 17, color: COLORS.ink }}>{isPurchase ? "Comprei essa camisa" : "Avaliar"}</div>
          <button onClick={onClose}><X size={18} color={COLORS.ink} /></button>
        </div>
        <div style={{ fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.brass, marginBottom: 16 }}>{item.name}</div>

        {!(isEdit && status === "interesse") && <Field label={isEdit ? "Valor pago (opcional)" : "Valor pago, ou quanto quer pagar (opcional)"}>
          <input value={valorPago} onChange={(e) => setValorPago(e.target.value.replace(/[^0-9.,]/g, ""))} placeholder="ex.: 250" style={inputStyle} inputMode="decimal" autoFocus={isPurchase} />
        </Field>}
        <Field label="Estado de conservação"><StarRating value={conservacao} onChange={setConservacao} size={22} /></Field>
        <Field label="Gosto pessoal"><StarRating value={gosto} onChange={setGosto} size={22} /></Field>

        <button
          type="button"
          onClick={() => onSave({ ...item, valorPago: valorPago.trim(), conservacao, gosto, status: "possui" })}
          style={{ width: "100%", padding: "12px 0", borderRadius: 3, background: isPurchase ? COLORS.pitch : COLORS.walnut, color: COLORS.canvas, fontFamily: "Archivo Variable", fontWeight: 600, fontSize: 13.5, cursor: "pointer" }}
        >
          {isPurchase ? "Mover pra minha coleção" : "Salvar avaliação"}
        </button>
      </div>
    </div>
  );
}

function EmptyState({ text }) {
  return <div style={{ textAlign: "center", padding: "50px 20px", fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.brass, border: `1px dashed ${COLORS.line}`, borderRadius: 4 }}>{text}</div>;
}

// ---------- jersey form modal (add + edit) ----------
function ItemFormModal({ item, known = [], onClose, onSave, onDelete }) {
  const isEdit = Boolean(item);
  const [name, setName] = useState(item?.name || "");
  const [club, setClub] = useState(item?.club || "");
  const [season, setSeason] = useState(item?.season || "");
  const [country, setCountry] = useState(item?.country || "");
  const [tipo, setTipo] = useState(item?.tipo || "titular");
  const [autenticidade, setAutenticidade] = useState(item?.autenticidade || "torcedor");
  const [fornecedora, setFornecedora] = useState(item?.fornecedora || "");
  const [primary, setPrimary] = useState(item?.primary || "#FAF8F2");
  const [colors, setColors] = useState(item?.colors || []);
  const [padrao, setPadrao] = useState(item?.padrao || "lisa");
  const [tagsList, setTagsList] = useState(() => {
    const base = [...(item?.tags || [])];
    if (item?.autografada && !base.includes("Autografada")) base.push("Autografada");
    if (item?.usadaEmJogo && !base.includes("Usada em jogo")) base.push("Usada em jogo");
    return base;
  });
  const [novaTag, setNovaTag] = useState("");
  const [patrocinadores, setPatrocinadores] = useState(item?.patrocinadores || []);
  const [novoPatro, setNovoPatro] = useState("");
  const [notas, setNotas] = useState(item?.notas || "");
  const [curiosidadeTemporada, setCuriosidadeTemporada] = useState(item?.curiosidadeTemporada || "");
  const colorsLocked = useRef(Boolean(item?.primary));
  const matchedRef = useRef(false);
  const extraClubes = useMemo(() => {
    const seen = new Set(CLUBES.map((c) => c.key));
    const out = [];
    for (const k of known) {
      const key = norm(k.club);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      out.push({ n: k.club, p: k.country || "", k: "c", c: [k.primary || "#FAF8F2", k.colors?.[1] || k.primary || "#FAF8F2"], pad: k.padrao || "lisa", key, aliases: [key] });
    }
    return out;
  }, [known]);
  const clubeInfo = findClube(club, extraClubes);
  const [autografada, setAutografada] = useState(item?.autografada || false);
  const [usadaEmJogo, setUsadaEmJogo] = useState(item?.usadaEmJogo || false);
  const [curiosidade, setCuriosidade] = useState(item?.curiosidade || "");
  const [competicoes, setCompeticoes] = useState(item?.competicoes || []);
  const [artilheiros, setArtilheiros] = useState(item?.artilheiros || emptyArtilheiros());
  const [personalizacao, setPersonalizacao] = useState(item?.personalizacao || emptyPersonalizacao());
  const [valueEstimate, setValueEstimate] = useState(item?.valueEstimate || "");
  const [valueNote, setValueNote] = useState(item?.valueNote || "");
  const [valueSourceUrl, setValueSourceUrl] = useState(item?.valueSourceUrl || "");
  const [valorPago, setValorPago] = useState(item?.valorPago || "");
  const [valorAlvo, setValorAlvo] = useState(item?.valorAlvo || "");
  const [conservacao, setConservacao] = useState(item?.conservacao || 0);
  const [gosto, setGosto] = useState(item?.gosto || 0);
  const [status, setStatus] = useState(item?.status || "possui");

  const [photoFront, setPhotoFront] = useState(item?.photoFront ? { previewUrl: item.photoFront } : null);
  const [photoBack, setPhotoBack] = useState(item?.photoBack ? { previewUrl: item.photoBack } : null);
  const [newFrontData, setNewFrontData] = useState(null);
  const [newBackData, setNewBackData] = useState(null);
  const frontInputRef = useRef(null);
  const backInputRef = useRef(null);

  const [identifying, setIdentifying] = useState(false);
  const [identifyError, setIdentifyError] = useState("");
  const [identified, setIdentified] = useState(false);

  const [researching, setResearching] = useState(false);
  const [researchError, setResearchError] = useState("");
  const [researched, setResearched] = useState(false);

  const [verifying, setVerifying] = useState(false);
  const [verifyNote, setVerifyNote] = useState("");

  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [previewComp, setPreviewComp] = useState(null);
  const [showArtilheirosModal, setShowArtilheirosModal] = useState(false);

  const canSave = club.trim().length > 0;
  const canResearch = club.trim().length > 0 && season.trim().length > 0 && !researching;
  const canVerify = club.trim().length > 0 && season.trim().length > 0 && personalizacao.numero.trim().length > 0 && !verifying;

  async function handleFrontChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const resized = await resizeImageFile(file);
      const clean = await normalizeJerseyPhoto(resized.previewUrl);
      setPhotoFront({ ...resized, previewUrl: clean });
      extractPalette(resized.previewUrl).then((pal) => { if (pal) { setPrimary(pal.primary); setColors(pal.colors); colorsLocked.current = true; } });
      setNewFrontData({ base64: resized.base64, mediaType: resized.mediaType });
      setIdentifyError("");
    } catch (err) { setIdentifyError("Não foi possível processar essa imagem."); }
  }

  async function handleBackChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const resized = await resizeImageFile(file);
      const cleanBack = await normalizeJerseyPhoto(resized.previewUrl);
      setPhotoBack({ ...resized, previewUrl: cleanBack });
      setNewBackData({ base64: resized.base64, mediaType: resized.mediaType });
    } catch (err) { /* silencioso */ }
  }

  function applyResult(r) {
    if (r.club) setClub(r.club);
    if (r.season) setSeason(r.season);
    if (r.country) setCountry(r.country);
    if (r.tipo) setTipo(r.tipo);
    if (r.fornecedora) setFornecedora(r.fornecedora);
    if (r.patrocinadores?.length) setPatrocinadores(r.patrocinadores);
    if (r.primary) { setPrimary(r.primary); colorsLocked.current = true; }
    if (r.colors?.length) setColors(r.colors);
    if (r.padrao) setPadrao(r.padrao);
    setCuriosidade(r.curiosidade || "");
    setCuriosidadeTemporada(r.curiosidadeTemporada || "");
    setCompeticoes(r.competicoes || []);
    setArtilheiros(r.artilheiros || emptyArtilheiros());
    if (r.personalizacao) setPersonalizacao(r.personalizacao);
    setValueEstimate(r.valueEstimate || "");
    setValueNote(r.valueNote || "");
    setValueSourceUrl(r.valueSourceUrl || "");
  }

  function applyClube(e) {
    matchedRef.current = true;
    setCountry(e.p);
    if (!colorsLocked.current) { setPrimary(e.c[0]); setColors(e.c); }
    setPadrao(e.pad);
  }
  function handleClubeChange(v) {
    setClub(v);
    const m = findClube(v, extraClubes);
    if (m) applyClube(m);
    else if (matchedRef.current) { matchedRef.current = false; setCountry(""); }
  }
  function pickClube(e) { setClub(e.n); applyClube(e); }
  const sugestoesPatro = useMemo(() => {
    const usados = [];
    for (const k of known) for (const x of k.patrocinadores || []) if (!usados.includes(x)) usados.push(x);
    const todos = [...usados, ...PATROCINADORES_COMUNS.filter((x) => !usados.includes(x))];
    return todos.slice(0, 12);
  }, [known]);
  function togglePatro(t) { setPatrocinadores((l) => (l.includes(t) ? l.filter((x) => x !== t) : [...l, t])); }
  function addPatro() {
    const t = novoPatro.trim();
    if (t && !patrocinadores.some((x) => x.toLowerCase() === t.toLowerCase())) setPatrocinadores((l) => [...l, t]);
    setNovoPatro("");
  }
  function toggleTag(t) { setTagsList((l) => (l.includes(t) ? l.filter((x) => x !== t) : [...l, t])); }
  function addNovaTag() {
    const t = novaTag.trim();
    if (t && !tagsList.some((x) => x.toLowerCase() === t.toLowerCase())) setTagsList((l) => [...l, t]);
    setNovaTag("");
  }

  async function handleIdentify() {
    if (!newFrontData) return;
    setIdentifying(true);
    setIdentifyError("");
    try {
      const r = await identifyAndResearchJersey({ frontBase64: newFrontData.base64, frontMediaType: newFrontData.mediaType, backBase64: newBackData?.base64, backMediaType: newBackData?.mediaType });
      applyResult(r);
      setIdentified(true);
    } catch (err) {
      setIdentifyError(`Identificação por foto indisponível agora (${err.message}). Use a busca por texto abaixo.`);
    } finally { setIdentifying(false); }
  }

  async function handleResearch() {
    setResearching(true);
    setResearchError("");
    try {
      const r = await researchJerseyByText({ club: club.trim(), season: season.trim(), tipo });
      applyResult({ ...r, club: club.trim(), season: season.trim() });
      setResearched(true);
    } catch (err) {
      setResearchError(`Não consegui buscar agora: ${err.message}. Pode preencher à mão.`);
    } finally { setResearching(false); }
  }

  async function handleVerifyPlayer() {
    setVerifying(true);
    setVerifyNote("");
    try {
      const r = await verifyPlayerNumber({ club: club.trim(), season: season.trim(), numero: personalizacao.numero.trim() });
      if (r.confiante && r.jogador) {
        const matches = personalizacao.nome && r.jogador.toLowerCase().includes(personalizacao.nome.toLowerCase().split(" ")[0]);
        setPersonalizacao((p) => ({ ...p, jogadorConfirmadoPelaIA: r.jogador, ehVersaoJogador: true }));
        setVerifyNote(matches ? `Confirmado: nº ${personalizacao.numero} era mesmo de ${r.jogador} nessa temporada.` : `Nessa temporada, o nº ${personalizacao.numero} era de ${r.jogador}. Se o nome na camisa é outro, pode ser uma personalização pessoal.`);
      } else {
        setVerifyNote("Não consegui confirmar um jogador real com esse número — provavelmente é uma personalização pessoal.");
      }
    } catch (err) {
      setVerifyNote(`Não consegui verificar agora: ${err.message}`);
    } finally { setVerifying(false); }
  }

  function buildItem() {
    return {
      id: item?.id || `i${Date.now()}`,
      name: `${club.trim()} · ${TIPOS.find((t) => t.id === tipo)?.label}`,
      club: club.trim(), season: season.trim(), country: country.trim(), tipo, autenticidade, fornecedora,
      primary, colors, padrao,
      tags: tagsList, notas, patrocinadores,
      autografada: tagsList.includes("Autografada"), usadaEmJogo: tagsList.includes("Usada em jogo"),
      photoFront: photoFront?.previewUrl || null,
      photoBack: photoBack?.previewUrl || null,
      curiosidade, curiosidadeTemporada, competicoes, artilheiros, personalizacao,
      valueEstimate, valueNote, valueSourceUrl,
      valorPago: valorPago.trim(), valorAlvo: valorAlvo.trim(), conservacao, gosto, status,
    };
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.72)", display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 50 }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: COLORS.canvas, width: "100%", maxWidth: 480, borderRadius: "10px 10px 0 0", padding: "20px 20px 28px", maxHeight: "92vh", overflowY: "auto", borderTop: `3px solid ${COLORS.walnut}` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ fontFamily: "Archivo Variable", fontStretch: "68%", fontSize: 20, fontWeight: 600, color: COLORS.ink }}>{isEdit ? "Editar camisa" : "Nova camisa"}</div>
          <button onClick={onClose}><X size={20} color={COLORS.ink} /></button>
        </div>

        <div style={{ background: COLORS.card, border: `1.5px solid ${COLORS.walnut}`, borderRadius: 4, padding: 14, marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
            <Camera size={14} color={COLORS.walnut} />
            <span style={{ fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.walnut }}>Fotos da camisa</span>
          </div>

          <div style={{ display: "flex", gap: 10, marginBottom: 10 }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.brass, marginBottom: 6 }}>FRENTE</div>
              {photoFront ? (
                <div>
                  <img src={photoFront.previewUrl} alt="Frente" style={{ width: "100%", height: 150, objectFit: "contain", background: "#fff", borderRadius: 3, border: `1px solid ${COLORS.line}`, marginBottom: 4 }} />
                  <button type="button" onClick={() => frontInputRef.current?.click()} style={{ fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.walnut, background: "none", border: "none", cursor: "pointer" }}>trocar</button>
                </div>
              ) : (
                <button type="button" onClick={() => frontInputRef.current?.click()} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, width: "100%", height: 90, borderRadius: 3, border: `1.5px dashed ${COLORS.brass}`, background: COLORS.canvas, cursor: "pointer" }}>
                  <Camera size={16} color={COLORS.brass} />
                  <span style={{ fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.ink }}>adicionar</span>
                </button>
              )}
              <input ref={frontInputRef} type="file" accept="image/*" onChange={handleFrontChange} style={{ display: "none" }} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.brass, marginBottom: 6 }}>COSTAS (opcional)</div>
              {photoBack ? (
                <div>
                  <img src={photoBack.previewUrl} alt="Costas" style={{ width: "100%", height: 150, objectFit: "contain", background: "#fff", borderRadius: 3, border: `1px solid ${COLORS.line}`, marginBottom: 4 }} />
                  <button type="button" onClick={() => backInputRef.current?.click()} style={{ fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.walnut, background: "none", border: "none", cursor: "pointer" }}>trocar</button>
                </div>
              ) : (
                <button type="button" onClick={() => backInputRef.current?.click()} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, width: "100%", height: 90, borderRadius: 3, border: `1.5px dashed ${COLORS.line}`, background: COLORS.canvas, cursor: "pointer" }}>
                  <Camera size={16} color={COLORS.brass} />
                  <span style={{ fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.ink }}>adicionar</span>
                </button>
              )}
              <input ref={backInputRef} type="file" accept="image/*" onChange={handleBackChange} style={{ display: "none" }} />
            </div>
          </div>

          <button type="button" onClick={handleIdentify} disabled={!newFrontData || identifying} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, width: "100%", padding: "10px 0", borderRadius: 3, background: newFrontData && !identifying ? COLORS.walnut : COLORS.line, color: COLORS.canvas, fontFamily: "Archivo Variable", fontWeight: 600, fontSize: 13, cursor: newFrontData && !identifying ? "pointer" : "not-allowed" }}>
            {identifying ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
            {identifying ? "Identificando... (até 20s)" : "Identificar tudo pela foto"}
          </button>
          {identifyError && <div style={{ fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.thread, marginTop: 8 }}>{identifyError}</div>}
          {identified && !identifyError && <div style={{ display: "flex", alignItems: "center", gap: 5, fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.pitch, marginTop: 8 }}><Check size={11} /> Preenchido pela IA — revise abaixo</div>}
          <div style={{ fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.brass, marginTop: 8 }}>A IA lê a foto, preenche os campos e você revisa antes de salvar.</div>
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          <Field label="Clube ou seleção" style={{ flex: 2 }}><ClubeInput value={club} onChange={handleClubeChange} onPick={pickClube} extra={extraClubes} /></Field>
          <Field label="Temporada" style={{ flex: 1 }}><input value={season} onChange={(e) => setSeason(e.target.value)} placeholder="2023" style={inputStyle} /></Field>
        </div>

        {club.trim() && (
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14, padding: "10px 12px", background: COLORS.card, border: `1px solid ${COLORS.line}`, borderRadius: 10 }}>
            <JerseyArt primary={primary} secondary={colors[1]} padrao={padrao} size={54} />
            <div style={{ fontFamily: "Archivo Variable", fontSize: 13.5, color: COLORS.brassLight, lineHeight: 1.4 }}>
              <div style={{ color: COLORS.ink, fontWeight: 700, fontSize: 15 }}>{clubeInfo?.k === "s" ? `Seleção · ${country}` : country || "País a descobrir"}</div>
              <div>Cores e padrão automáticos{photoFront ? ", a partir da foto" : ""}</div>
            </div>
            <div style={{ marginLeft: "auto" }}><ColorDots colors={colors.length ? colors : [primary]} size={14} /></div>
          </div>
        )}

        <div style={{ background: COLORS.card, border: `1px dashed ${COLORS.pitch}`, borderRadius: 10, padding: 12, marginBottom: 14 }}>
          <button type="button" onClick={handleResearch} disabled={!canResearch} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, width: "100%", padding: "11px 0", borderRadius: 8, background: canResearch ? COLORS.pitch : COLORS.line, color: "#0D1410", fontFamily: "Archivo Variable", fontWeight: 700, fontSize: 14, cursor: canResearch ? "pointer" : "not-allowed" }}>
            {researching ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
            {researching ? "Pesquisando..." : "Preencher o resto com IA"}
          </button>
          <div style={{ fontFamily: "Archivo Variable", fontSize: 12.5, color: COLORS.brass, marginTop: 8 }}>{!club.trim() || !season.trim() ? "Escolha o clube e a temporada para liberar." : "Busca fabricante, cores, curiosidades, campanha da temporada, artilheiros e valor."}</div>
          {researchError && <div style={{ fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.thread, marginTop: 8 }}>{researchError}</div>}
          {researched && !researchError && <div style={{ display: "flex", alignItems: "center", gap: 5, fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.pitch, marginTop: 8 }}><Check size={11} /> Preenchido pela IA, revise abaixo</div>}
        </div>

        <Field label="Modelo">
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {TIPOS.map((t) => <button type="button" key={t.id} onClick={() => setTipo(t.id)} style={{ ...tagButtonStyle, background: tipo === t.id ? COLORS.walnut : COLORS.card, color: tipo === t.id ? "#0D1410" : COLORS.ink }}>{t.label}</button>)}
          </div>
        </Field>

        <Field label="Autenticidade">
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {AUTENTICIDADES.map((a) => <button type="button" key={a.id} onClick={() => setAutenticidade(a.id)} style={{ ...tagButtonStyle, background: autenticidade === a.id ? COLORS.walnut : COLORS.card, color: autenticidade === a.id ? "#0D1410" : COLORS.ink }}>{a.label}</button>)}
          </div>
        </Field>

        <Field label="Material esportivo"><FornecedoraSelect value={fornecedora} onChange={setFornecedora} /></Field>

        <Field label="Patrocinadores">
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {[...patrocinadores, ...sugestoesPatro.filter((x) => !patrocinadores.includes(x))].map((t) => {
              const on = patrocinadores.includes(t);
              return <button type="button" key={t} onClick={() => togglePatro(t)} style={{ ...tagButtonStyle, background: on ? COLORS.walnut : COLORS.card, color: on ? "#0D1410" : COLORS.ink, fontWeight: on ? 700 : 500 }}>{t}</button>;
            })}
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            <input value={novoPatro} onChange={(e) => setNovoPatro(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addPatro(); } }} placeholder="Outro patrocinador" style={{ ...inputStyle, flex: 1 }} />
            <button type="button" onClick={addPatro} style={{ ...tagButtonStyle, background: COLORS.card, color: COLORS.ink }}>Adicionar</button>
          </div>
          <div style={{ fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.brass, marginTop: 6 }}>O primeiro da lista é o patrocinador master. A IA sugere ao ler a foto ou pesquisar.</div>
        </Field>

        {/* ---- personalização (nº e nome nas costas) ---- */}
        <div style={{ background: COLORS.card, border: `1px solid ${COLORS.line}`, borderRadius: 4, padding: 12, marginBottom: 14 }}>
          <div style={{ fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.walnut, marginBottom: 10 }}>Personalização (nº e nome nas costas)</div>
          <div style={{ display: "flex", gap: 10, marginBottom: 8 }}>
            <input value={personalizacao.numero} onChange={(e) => setPersonalizacao({ ...personalizacao, numero: e.target.value })} placeholder="Nº" style={{ ...inputStyle, flex: 1 }} />
            <input value={personalizacao.nome} onChange={(e) => setPersonalizacao({ ...personalizacao, nome: e.target.value })} placeholder="Nome nas costas" style={{ ...inputStyle, flex: 2 }} />
          </div>
          <button type="button" onClick={handleVerifyPlayer} disabled={!canVerify} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, width: "100%", padding: "8px 0", borderRadius: 3, background: canVerify ? COLORS.pitch : COLORS.line, color: COLORS.canvas, fontFamily: "Archivo Variable", fontWeight: 600, fontSize: 12, cursor: canVerify ? "pointer" : "not-allowed" }}>
            {verifying ? <Loader2 size={13} className="animate-spin" /> : <UserCheck size={13} />}
            {verifying ? "Verificando..." : "Verificar se é um jogador real"}
          </button>
          {!canVerify && personalizacao.numero.trim() && <div style={{ fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.brass, marginTop: 6 }}>Preencha clube e temporada pra verificar.</div>}
          {verifyNote && <div style={{ fontFamily: "Archivo Variable", fontSize: 12, color: personalizacao.ehVersaoJogador ? COLORS.pitch : COLORS.brass, marginTop: 8 }}>{verifyNote}</div>}
          {personalizacao.ehVersaoJogador && (
            <label style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8, fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.pitch }}>
              <input type="checkbox" checked={personalizacao.ehVersaoJogador} onChange={(e) => setPersonalizacao({ ...personalizacao, ehVersaoJogador: e.target.checked })} />
              marcar como camisa de jogador confirmado
            </label>
          )}
        </div>

        {(curiosidade || curiosidadeTemporada) && (
          <div style={{ background: COLORS.card, border: `1px solid ${COLORS.line}`, borderRadius: 10, padding: 12, marginBottom: 14, display: "flex", flexDirection: "column", gap: 10 }}>
            {curiosidade && <div><div style={{ fontFamily: "Archivo Variable", fontWeight: 700, fontSize: 13, color: COLORS.walnut, marginBottom: 3 }}>Sobre o design</div><div style={{ fontFamily: "Archivo Variable", fontSize: 14, lineHeight: 1.45, color: COLORS.ink }}>{curiosidade}</div></div>}
            {curiosidadeTemporada && <div><div style={{ fontFamily: "Archivo Variable", fontWeight: 700, fontSize: 13, color: COLORS.walnut, marginBottom: 3 }}>Sobre a temporada</div><div style={{ fontFamily: "Archivo Variable", fontSize: 14, lineHeight: 1.45, color: COLORS.ink }}>{curiosidadeTemporada}</div></div>}
            <div style={{ fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.brass }}>Gerado pela IA a partir de busca na web. Pode conter imprecisões.</div>
          </div>
        )}

        {(competicoes.length > 0 || artilheiros.length > 0) && (
          <>
            <div style={{ fontFamily: "Archivo Variable", fontWeight: 700, fontSize: 13, color: COLORS.walnut, marginBottom: 8 }}>Campanha da temporada</div>
            <div style={{ marginBottom: 14 }}>
              <DesempenhoPreview competicoes={competicoes} artilheiros={artilheiros} onOpenCompeticao={setPreviewComp} onOpenArtilheiros={() => setShowArtilheirosModal(true)} />
              <div style={{ fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.brass, marginTop: 6 }}>Dados da pesquisa para {club || "o clube"} em {season || "a temporada"}. Se mudar o clube ou a temporada, preencha com a IA de novo.</div>
            </div>
          </>
        )}

        {valueEstimate && (
          <div style={{ background: COLORS.card, border: `1px dashed ${COLORS.pitch}`, borderRadius: 4, padding: 12, marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: "Archivo Variable", fontSize: 13, color: COLORS.pitch, fontWeight: 600 }}><TrendingUp size={13} /> {valueEstimate}</div>
            {valueNote && <div style={{ marginTop: 4, fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.brass }}>{valueNote}</div>}
            {valueSourceUrl && (
              <a href={valueSourceUrl} target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 4, marginTop: 6, fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.pitch, textDecoration: "underline" }}>
                <ExternalLink size={10} /> fonte
              </a>
            )}
            <div style={{ marginTop: 6, fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.brass }}>Estimativa gerada por IA — não é garantia de preço real.</div>
          </div>
        )}

        <Field label="Etiquetas">
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {[...TAGS_SUGERIDAS, ...tagsList.filter((t) => !TAGS_SUGERIDAS.includes(t))].map((t) => {
              const on = tagsList.includes(t);
              return <button type="button" key={t} onClick={() => toggleTag(t)} style={{ ...tagButtonStyle, background: on ? COLORS.walnut : COLORS.card, color: on ? "#0D1410" : COLORS.ink, fontWeight: on ? 700 : 500 }}>{t}</button>;
            })}
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            <input value={novaTag} onChange={(e) => setNovaTag(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addNovaTag(); } }} placeholder="Criar sua própria etiqueta" style={{ ...inputStyle, flex: 1 }} />
            <button type="button" onClick={addNovaTag} style={{ ...tagButtonStyle, background: COLORS.card, color: COLORS.ink }}>Adicionar</button>
          </div>
        </Field>
        <Field label="Anotações">
          <textarea value={notas} onChange={(e) => setNotas(e.target.value)} rows={4} placeholder="Escreva o que quiser: onde comprou, quem te deu, a história dessa camisa..." style={textareaStyle} />
        </Field>

        <div style={{ borderTop: `1px solid ${COLORS.line}`, paddingTop: 14, marginTop: 4, marginBottom: 18 }}>
          <div style={{ fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.walnut, marginBottom: 12 }}>Sua avaliação</div>
          {isEdit && status === "interesse" && <Field label="Quanto quero pagar (opcional)"><input value={valorAlvo} onChange={(e) => setValorAlvo(e.target.value.replace(/[^0-9.,]/g, ""))} placeholder="ex.: 250" style={inputStyle} inputMode="decimal" /></Field>}
          <Field label="Valor pago (opcional)"><input value={valorPago} onChange={(e) => setValorPago(e.target.value.replace(/[^0-9.,]/g, ""))} placeholder="ex.: 250" style={inputStyle} inputMode="decimal" /></Field>
          <Field label="Estado de conservação"><StarRating value={conservacao} onChange={setConservacao} size={22} /></Field>
          <Field label="Gosto pessoal"><StarRating value={gosto} onChange={setGosto} size={22} /></Field>
        </div>

        {isEdit ? (
          <>
            <Field label="Status">
              <div style={{ display: "flex", gap: 6 }}>
                <button type="button" onClick={() => setStatus("possui")} style={{ ...tagButtonStyle, flex: 1, textAlign: "center", background: status === "possui" ? COLORS.walnut : COLORS.card, color: status === "possui" ? COLORS.canvas : COLORS.ink }}>Minha coleção</button>
                <button type="button" onClick={() => setStatus("interesse")} style={{ ...tagButtonStyle, flex: 1, textAlign: "center", background: status === "interesse" ? COLORS.thread : COLORS.card, color: status === "interesse" ? COLORS.canvas : COLORS.ink }}>Lista de interesse</button>
              </div>
            </Field>
            <div style={{ display: "flex", gap: 10 }}>
              <button type="button" onClick={() => { if (confirmingDelete) { onDelete(item.id); } else { setConfirmingDelete(true); } }} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "12px 16px", borderRadius: 3, background: "transparent", border: `1.5px solid ${COLORS.thread}`, color: COLORS.thread, fontFamily: "Archivo Variable", fontWeight: 600, fontSize: 13.5, cursor: "pointer" }}>
                <Trash2 size={14} /> {confirmingDelete ? "Confirmar exclusão" : "Excluir"}
              </button>
              <button type="button" disabled={!canSave} onClick={() => onSave(buildItem())} style={{ flex: 1, padding: "12px 0", borderRadius: 3, background: canSave ? COLORS.walnut : COLORS.line, color: COLORS.canvas, fontFamily: "Archivo Variable", fontWeight: 600, fontSize: 13.5, cursor: canSave ? "pointer" : "not-allowed" }}>Salvar alterações</button>
            </div>
          </>
        ) : (
          <div style={{ display: "flex", gap: 10 }}>
            <button type="button" disabled={!canSave} onClick={() => { const b = buildItem(); onSave({ ...b, status: "interesse", valorAlvo: b.valorAlvo || b.valorPago, valorPago: "" }); }} style={{ flex: 1, padding: "12px 0", borderRadius: 3, background: "transparent", border: `1.5px solid ${canSave ? COLORS.thread : COLORS.line}`, color: canSave ? COLORS.thread : COLORS.brass, fontFamily: "Archivo Variable", fontWeight: 600, fontSize: 13.5, cursor: canSave ? "pointer" : "not-allowed" }}>Tenho interesse</button>
            <button type="button" disabled={!canSave} onClick={() => onSave({ ...buildItem(), status: "possui" })} style={{ flex: 1, padding: "12px 0", borderRadius: 3, background: canSave ? COLORS.walnut : COLORS.line, color: COLORS.canvas, fontFamily: "Archivo Variable", fontWeight: 600, fontSize: 13.5, cursor: canSave ? "pointer" : "not-allowed" }}>Adicionar à coleção</button>
          </div>
        )}
      </div>
      {previewComp && <CompeticaoDetailModal comp={previewComp} club={club || "Time"} onClose={() => setPreviewComp(null)} />}
      {showArtilheirosModal && <ArtilheirosDetailModal artilheiros={artilheiros} club={club || "Time"} primary={primary} onClose={() => setShowArtilheirosModal(false)} />}
    </div>
  );
}

// ---------- main app ----------
export default function Manto() {
  const [items, setItems] = useState(SEED_ITEMS);
  const [view, setView] = useState("possui");
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("recent");
  const [groupByClub, setGroupByClub] = useState(false);
  const [sponsorFilter, setSponsorFilter] = useState("");
  const [makerFilter, setMakerFilter] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [formModal, setFormModal] = useState(null);
  const [detailId, setDetailId] = useState(null);
  const [competicaoModal, setCompeticaoModal] = useState(null);
  const [artilheirosModal, setArtilheirosModal] = useState(null); // { artilheiros, club }
  const [quickActionItem, setQuickActionItem] = useState(null); // { item, mode }
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const stored = localStorage.getItem("manto:data");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed.items?.length) setItems(parsed.items);
        }
      } catch (e) { /* sem dados ainda */ } finally { setLoaded(true); }
    })();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem("manto:data", JSON.stringify({ items })); } catch (e) { /* sem espaço */ }
  }, [items, loaded]);

  const viewItems = useMemo(() => items.filter((i) => i.status === view), [items, view]);

  const filteredSorted = useMemo(() => {
    let list = viewItems;
    if (filter !== "all") list = list.filter((i) => i.tipo === filter);
    if (sponsorFilter) list = list.filter((i) => (i.patrocinadores || []).includes(sponsorFilter));
    if (makerFilter) list = list.filter((i) => i.fornecedora === makerFilter);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((i) => (i.patrocinadores || []).some((x) => x.toLowerCase().includes(q)) || i.name.toLowerCase().includes(q) || i.club?.toLowerCase().includes(q) || i.season?.toLowerCase().includes(q) || i.fornecedora?.toLowerCase().includes(q) || i.personalizacao?.nome?.toLowerCase().includes(q) || i.personalizacao?.numero?.toLowerCase?.().includes(q) || i.tags?.some((t) => t.toLowerCase().includes(q)));
    }
    const sorted = [...list];
    if (sortBy === "valorPago") sorted.sort((a, b) => (parseFloat((b.valorPago || "0").replace(",", ".")) || 0) - (parseFloat((a.valorPago || "0").replace(",", ".")) || 0));
    else if (sortBy === "season") sorted.sort((a, b) => (b.season || "").localeCompare(a.season || ""));
    else if (sortBy === "club") sorted.sort((a, b) => (a.club || "").localeCompare(b.club || ""));
    return sorted;
  }, [viewItems, filter, query, sortBy, sponsorFilter, makerFilter]);

  const sponsorOptions = useMemo(() => [...new Set(viewItems.flatMap((i) => i.patrocinadores || []))].sort((a, b) => a.localeCompare(b)), [viewItems]);
  const makerOptions = useMemo(() => [...new Set(viewItems.map((i) => i.fornecedora).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [viewItems]);

  const activeFilters = (sortBy !== "recent" ? 1 : 0) + (groupByClub ? 1 : 0) + (sponsorFilter ? 1 : 0) + (makerFilter ? 1 : 0);

  const grouped = useMemo(() => {
    if (!groupByClub) return null;
    const map = {};
    filteredSorted.forEach((i) => { const key = i.club || "Sem clube definido"; if (!map[key]) map[key] = []; map[key].push(i); });
    return Object.entries(map).sort((a, b) => a[0].localeCompare(b[0]));
  }, [filteredSorted, groupByClub]);

  const clubesUnicos = useMemo(() => new Set(viewItems.map((i) => i.club).filter(Boolean)).size, [viewItems]);
  const totalInvestido = useMemo(() => items.filter((i) => i.status === "possui").reduce((sum, i) => sum + (parseFloat((i.valorPago || "0").replace(",", ".")) || 0), 0), [items]);
  const totalEstimado = useMemo(() => items.filter((i) => i.status === "possui").reduce((sum, i) => sum + parseEstimateMidpoint(i.valueEstimate), 0), [items]);

  function handleSave(newItem) {
    setItems((its) => { const exists = its.some((i) => i.id === newItem.id); return exists ? its.map((i) => (i.id === newItem.id ? newItem : i)) : [...its, newItem]; });
    setFormModal(null);
    setView(newItem.status);
  }

  function handleDelete(id) {
    setItems((its) => its.filter((i) => i.id !== id));
    setFormModal(null);
    setDetailId(null);
  }

  return (
    <div style={{ minHeight: "100vh", background: COLORS.canvas, fontFamily: "Archivo Variable", paddingBottom: 40 }}>
      <style>{FONTS_CSS}</style>

      <div style={{ padding: "30px 20px 18px", borderBottom: `1px solid ${COLORS.line}` }}>
        <h1 style={{ fontFamily: "Archivo Variable", fontStretch: "62%", fontWeight: 800, fontSize: 52, color: COLORS.ink, letterSpacing: "-0.015em", lineHeight: 0.9, margin: 0 }}>manto</h1>
        <div style={{ display: "flex", gap: 22, marginTop: 14, flexWrap: "wrap" }}>
          {(view === "possui"
            ? [
                { n: viewItems.length, l: viewItems.length === 1 ? "peça" : "peças" },
                { n: clubesUnicos, l: clubesUnicos === 1 ? "time" : "times" },
                ...(totalInvestido > 0 ? [{ n: `R$ ${Math.round(totalInvestido).toLocaleString("pt-BR")}`, l: "investidos" }] : []),
                ...(totalEstimado > 0 ? [{ n: `R$ ${Math.round(totalEstimado).toLocaleString("pt-BR")}`, l: "estimados" }] : []),
              ]
            : [{ n: viewItems.length, l: "na lista de interesse" }]
          ).map((st) => (
            <div key={st.l}>
              <div style={{ fontFamily: "Archivo Variable", fontStretch: "68%", fontWeight: 800, fontSize: 30, lineHeight: 1, color: COLORS.walnut }}>{st.n}</div>
              <div style={{ fontFamily: "Archivo Variable", fontSize: 12.5, color: COLORS.brass, marginTop: 3 }}>{st.l}</div>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", marginTop: 14, background: COLORS.card, border: `1px solid ${COLORS.line}`, borderRadius: 3, padding: 3 }}>
          {[{ id: "possui", label: "Minha coleção" }, { id: "interesse", label: "Lista de interesse" }].map((v) => (
            <button type="button" key={v.id} onClick={() => setView(v.id)} style={{ flex: 1, padding: "8px 0", borderRadius: 2, border: "none", background: view === v.id ? COLORS.walnut : "transparent", color: view === v.id ? COLORS.canvas : COLORS.ink, fontFamily: "Archivo Variable", fontWeight: 600, fontSize: 12.5, cursor: "pointer" }}>{v.label}</button>
          ))}
        </div>

        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, background: COLORS.card, border: `1px solid ${COLORS.line}`, borderRadius: 3, padding: "8px 10px" }}>
            <Search size={15} color={COLORS.brass} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar clube, ano, patrocinador..." style={{ border: "none", outline: "none", background: "none", fontFamily: "Archivo Variable", fontSize: 13, flex: 1, minWidth: 0, color: COLORS.ink }} />
          </div>
          <button type="button" onClick={() => setShowFilters((v) => !v)} aria-expanded={showFilters} style={{ position: "relative", display: "flex", alignItems: "center", gap: 6, padding: "0 12px", borderRadius: 3, border: `1px solid ${showFilters || activeFilters > 0 ? COLORS.walnut : COLORS.line}`, background: showFilters ? COLORS.walnut : COLORS.card, color: showFilters ? COLORS.canvas : COLORS.ink, fontFamily: "Archivo Variable", fontWeight: 600, fontSize: 12.5, cursor: "pointer" }}>
            <SlidersHorizontal size={14} /> Filtros
            {activeFilters > 0 && <span style={{ minWidth: 17, height: 17, borderRadius: 9, background: showFilters ? COLORS.canvas : COLORS.walnut, color: showFilters ? COLORS.walnut : COLORS.canvas, fontSize: 11, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{activeFilters}</span>}
          </button>
        </div>

        {showFilters && (
          <div style={{ marginTop: 10, padding: 12, background: COLORS.card, border: `1px solid ${COLORS.line}`, borderRadius: 3, display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <ArrowUpDown size={13} color={COLORS.brass} />
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={{ ...inputStyle, flex: 1, padding: "8px 8px", fontSize: 13 }}>{SORT_OPTIONS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select>
              <button type="button" onClick={() => setGroupByClub((v) => !v)} style={{ display: "flex", alignItems: "center", gap: 5, padding: "8px 10px", borderRadius: 3, border: `1px solid ${groupByClub ? COLORS.walnut : COLORS.line}`, background: groupByClub ? COLORS.walnut : "transparent", color: groupByClub ? COLORS.canvas : COLORS.ink, fontFamily: "Archivo Variable", fontSize: 12.5, cursor: "pointer", whiteSpace: "nowrap" }}>
                <Layers size={12} /> por clube
              </button>
            </div>
            {(sponsorOptions.length > 0 || makerOptions.length > 0) && (
              <div style={{ display: "flex", gap: 8 }}>
                <select value={sponsorFilter} onChange={(e) => setSponsorFilter(e.target.value)} aria-label="Patrocinador" style={{ ...inputStyle, flex: 1, minWidth: 0, padding: "8px 8px", fontSize: 13, color: sponsorFilter ? COLORS.walnut : COLORS.ink }}>
                  <option value="">Patrocinador</option>
                  {sponsorOptions.map((x) => <option key={x} value={x}>{x}</option>)}
                </select>
                <select value={makerFilter} onChange={(e) => setMakerFilter(e.target.value)} aria-label="Material esportivo" style={{ ...inputStyle, flex: 1, minWidth: 0, padding: "8px 8px", fontSize: 13, color: makerFilter ? COLORS.walnut : COLORS.ink }}>
                  <option value="">Material esportivo</option>
                  {makerOptions.map((x) => <option key={x} value={x}>{x}</option>)}
                </select>
              </div>
            )}
          </div>
        )}

        {(sponsorFilter || makerFilter) && (
          <div style={{ display: "flex", gap: 6, marginTop: 10, flexWrap: "wrap" }}>
            {[{ v: sponsorFilter, l: "Patrocínio", clear: () => setSponsorFilter("") }, { v: makerFilter, l: "Material", clear: () => setMakerFilter("") }].filter((c) => c.v).map((c) => (
              <button type="button" key={c.l} onClick={c.clear} aria-label={`Remover filtro ${c.l}`} style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 10px", borderRadius: 3, border: `1px solid ${COLORS.walnut}`, background: "transparent", color: COLORS.walnut, fontFamily: "Archivo Variable", fontWeight: 600, fontSize: 12.5, cursor: "pointer" }}>
                {c.l}: {c.v} <X size={13} />
              </button>
            ))}
          </div>
        )}
      </div>

      <div style={{ display: "flex", gap: 6, overflowX: "auto", padding: "14px 20px", borderBottom: `1px solid ${COLORS.line}` }}>
        {[{ id: "all", label: "Tudo" }, ...TIPOS].map((t) => (
          <button type="button" key={t.id} onClick={() => setFilter(t.id)} style={{ whiteSpace: "nowrap", padding: "7px 12px", borderRadius: 3, border: `1px solid ${filter === t.id ? COLORS.walnut : COLORS.line}`, background: filter === t.id ? COLORS.walnut : "transparent", color: filter === t.id ? COLORS.canvas : COLORS.ink, fontFamily: "Archivo Variable", fontSize: 12, cursor: "pointer" }}>{t.label}</button>
        ))}
      </div>

      <div style={{ padding: "18px 20px" }}>
        {filteredSorted.length === 0 ? (
          <EmptyState text={view === "possui" ? "Nenhuma camisa encontrada. Adicione a primeira pelo botão +." : "Nada na lista de interesse ainda."} />
        ) : grouped ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            {grouped.map(([club, clubItems]) => (
              <div key={club}>
                <div style={{ fontFamily: "Archivo Variable", fontStretch: "68%", fontWeight: 600, fontSize: 15, color: COLORS.walnut, marginBottom: 10 }}>{club} <span style={{ fontFamily: "Archivo Variable", fontSize: 12, color: COLORS.brass, fontWeight: 400 }}>· {clubItems.length}</span></div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12, alignItems: "start" }}>
                  {clubItems.map((item, idx) => <ItemCard key={item.id} item={item} num={items.findIndex((x) => x.id === item.id) + 1} onClick={() => setDetailId(item.id)} />)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12, alignItems: "start" }}>
            {filteredSorted.map((item, idx) => <ItemCard key={item.id} item={item} num={items.findIndex((x) => x.id === item.id) + 1} onClick={() => setDetailId(item.id)} />)}
          </div>
        )}
      </div>

      <button type="button" onClick={() => setFormModal({ mode: "add" })} style={{ position: "fixed", bottom: 24, right: 20, width: 52, height: 52, borderRadius: "50%", background: COLORS.walnut, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 12px rgba(0,0,0,0.72)", border: "none", cursor: "pointer" }}>
        <Plus size={24} color={COLORS.canvas} />
      </button>

      {detailId && items.find((i) => i.id === detailId) && (() => {
        const it = items.find((i) => i.id === detailId);
        return <JerseyPage item={it} num={items.findIndex((x) => x.id === it.id) + 1} onClose={() => setDetailId(null)} onEdit={() => setFormModal({ mode: "edit", item: it })} onQuick={() => setQuickActionItem({ item: it, mode: it.status === "possui" ? "rate" : "purchase" })} onFilter={(kind, v) => { setDetailId(null); if (kind === "sponsor") { setSponsorFilter(v); } else { setMakerFilter(v); } }} onOpenCompeticao={(comp) => setCompeticaoModal({ comp, club: it.club })} onOpenArtilheiros={() => setArtilheirosModal({ artilheiros: it.artilheiros, club: it.club, primary: it.primary })} />;
      })()}
      {formModal && <ItemFormModal known={items} item={formModal.mode === "edit" ? formModal.item : null} onClose={() => setFormModal(null)} onSave={handleSave} onDelete={handleDelete} />}
      {competicaoModal && <CompeticaoDetailModal comp={competicaoModal.comp} club={competicaoModal.club} onClose={() => setCompeticaoModal(null)} />}
      {artilheirosModal && <ArtilheirosDetailModal artilheiros={artilheirosModal.artilheiros} club={artilheirosModal.club} primary={artilheirosModal.primary} onClose={() => setArtilheirosModal(null)} />}
      {quickActionItem && (
        <QuickActionModal
          item={quickActionItem.item}
          mode={quickActionItem.mode}
          onClose={() => setQuickActionItem(null)}
          onSave={(updated) => { handleSave(updated); setQuickActionItem(null); }}
        />
      )}
    </div>
  );
}
