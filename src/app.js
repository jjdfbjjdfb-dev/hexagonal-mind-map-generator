// === Feature Switcher Logic ===
const btn1 = document.getElementById('btn-feat1');
const btn2 = document.getElementById('btn-feat2');
const view1 = document.getElementById('feature-1');
const view2 = document.getElementById('feature-2');

btn1.addEventListener('click', () => {
  view1.classList.replace('hidden', 'active');
  view2.classList.replace('active', 'hidden');
  btn1.classList.add('active');
  btn2.classList.remove('active');
});

btn2.addEventListener('click', () => {
  view2.classList.replace('hidden', 'active');
  view1.classList.replace('active', 'hidden');
  btn2.classList.add('active');
  btn1.classList.remove('active');
});

// === Feature 1: Hexagonal Tarsia Generator ===
const DIRS = [
  [0, 1],   // Edge 0 (60 deg, Bottom-Right)
  [-1, 1],  // Edge 1 (120 deg, Bottom-Left)
  [-1, 0],  // Edge 2 (180 deg, Left)
  [0, -1],  // Edge 3 (240 deg, Top-Left)
  [1, -1],  // Edge 4 (300 deg, Top-Right)
  [1, 0],   // Edge 5 (0 deg, Right)
];

const SYMMETRICAL_RADIUS = {
  7: 1,
  19: 2,
  37: 3,
  61: 4,
  91: 5,
};

function parseDelimitedLine(line, delimiter = ",") {
  const result = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function parseInputs() {
  const rawPairs = document.getElementById("pairsInput").value.split(/\r?\n/);
  const pairs = [];
  for (const line of rawPairs) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    let parts;
    if (trimmed.includes("|")) {
      parts = trimmed.split("|").map((s) => s.trim());
    } else if (trimmed.includes("\t")) {
      parts = trimmed.split("\t").map((s) => s.trim());
    } else if (trimmed.includes(":")) {
      parts = parseDelimitedLine(trimmed, ":");
    } else {
      parts = parseDelimitedLine(trimmed, ",");
    }

    if (parts.length >= 2 && parts[0] && parts[1]) {
      if (
        parts[0].toLowerCase() === "term" &&
        parts[1].toLowerCase() === "definition"
      ) {
        continue;
      }
      pairs.push([parts[0], parts[1]]);
    }
  }

  const rawDist = document.getElementById("distractorsInput").value.split(/\r?\n/);
  const distractors = rawDist.map((s) => s.trim()).filter(Boolean);
  return { pairs, distractors };
}

function handleCSVImport(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const lines = e.target.result.split(/\r?\n/);
    const pairLines = [];
    const distLines = [];
    for (const row of lines) {
      if (!row.trim()) continue;
      const delimiter = row.includes(":") && !row.includes(",") ? ":" : ",";
      const cols = parseDelimitedLine(row, delimiter);
      if (
        cols[0].toLowerCase() === "term" &&
        (cols[1] || "").toLowerCase() === "definition"
      ) {
        continue;
      }
      if (cols.length >= 2 && cols[1]) {
        pairLines.push(`${cols[0]} | ${cols[1]}`);
      } else if (cols[0]) {
        distLines.push(cols[0]);
      }
    }
    if (pairLines.length) {
      document.getElementById("pairsInput").value = pairLines.join("\n");
    }
    if (distLines.length) {
      document.getElementById("distractorsInput").value = distLines.join("\n");
    }
    buildPuzzle();
  };
  reader.readAsText(file);
}

function escapeCSVField(val) {
  if (/[",\r\n]/.test(val)) {
    return `"${val.replace(/"/g, '""')}"`;
  }
  return val;
}

function exportDeckCSV() {
  const { pairs, distractors } = parseInputs();
  const title =
    document.getElementById("puzzleTitleInput").value.trim() || "ap_bio_tarsia";
  const rows = ["Term,Definition"];
  for (const [term, def] of pairs) {
    rows.push(`${escapeCSVField(term)},${escapeCSVField(def)}`);
  }
  for (const dist of distractors) {
    rows.push(`${escapeCSVField(dist)},`);
  }

  const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "_")}_deck.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function generateLookupCodes(count) {
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const digits = "23456789";
  const pool = [];
  for (const a of letters) {
    for (const b of digits) {
      pool.push(`${a}${b}`);
    }
  }
  return shuffle(pool).slice(0, count);
}

function buildSymmetricalHexGrid(numHexes) {
  const radius = SYMMETRICAL_RADIUS[numHexes] || 4;
  const hexes = [];
  for (let q = -radius; q <= radius; q++) {
    for (let r = -radius; r <= radius; r++) {
      const s = -q - r;
      if (Math.max(Math.abs(q), Math.abs(r), Math.abs(s)) <= radius) {
        hexes.push([q, r]);
      }
    }
  }
  hexes.sort((a, b) => {
    const da = Math.max(Math.abs(a[0]), Math.abs(a[1]), Math.abs(-a[0] - a[1]));
    const db = Math.max(Math.abs(b[0]), Math.abs(b[1]), Math.abs(-b[0] - b[1]));
    return da - db || a[0] - b[0] || a[1] - b[1];
  });
  return hexes;
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function wrapText(text, maxChars) {
  const words = text.split(/\s+/);
  const lines = [];
  let current = "";
  for (const w of words) {
    if (!current) {
      current = w;
    } else if ((current + " " + w).length <= maxChars) {
      current += " " + w;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  if (lines.length > 3) {
    lines.length = 3;
    lines[2] = lines[2].slice(0, Math.max(1, maxChars - 1)) + "…";
  }
  return lines;
}

function escapeXML(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function renderHexSVGGroup(cx, cy, R, edges, centerLabel, dashed) {
  const pts = [];
  const innerRadius = R * 0.17;
  let guideLines = "";

  for (let i = 0; i < 6; i++) {
    const ang = ((30 + 60 * i) * Math.PI) / 180;
    const vx = cx + R * Math.cos(ang);
    const vy = cy + R * Math.sin(ang);
    pts.push(`${vx.toFixed(2)},${vy.toFixed(2)}`);

    const ix = cx + innerRadius * Math.cos(ang);
    const iy = cy + innerRadius * Math.sin(ang);
    guideLines += `<line x1="${ix.toFixed(2)}" y1="${iy.toFixed(2)}" x2="${vx.toFixed(
      2
    )}" y2="${vy.toFixed(2)}" stroke="#cbd5e1" stroke-width="${
      dashed ? 0.9 : 0.7
    }" />`;
  }

  let svg = guideLines;
  svg += `<polygon points="${pts.join(" ")}" fill="none" stroke="#1e293b" stroke-width="${
    dashed ? 1.5 : 1.8
  }" ${dashed ? 'stroke-dasharray="7,4"' : ""} />`;

  if (centerLabel) {
    svg += `<text x="${cx}" y="${cy + R * 0.035}" text-anchor="middle" font-size="${Math.max(
      9,
      R * 0.095
    )}" font-weight="700" fill="#64748b">${escapeXML(centerLabel)}</text>`;
  }

  const inset = R * 0.65;
  const maxWidth = R * 0.72;

  for (let i = 0; i < 6; i++) {
    const label = edges[i];
    if (!label) continue;
    const alphaDeg = 60 + 60 * i;
    const alphaRad = (alphaDeg * Math.PI) / 180;
    const tx = cx + inset * Math.cos(alphaRad);
    const ty = cy + inset * Math.sin(alphaRad);
    const rot = alphaDeg + 90;

    let fontSize = Math.max(7.2, Math.min(13, R * 0.072));
    let maxChars = Math.max(11, Math.floor(maxWidth / (fontSize * 0.54)));
    let lines = wrapText(label, maxChars);
    if (lines.length >= 3) {
      fontSize *= 0.86;
      maxChars = Math.max(13, Math.floor(maxWidth / (fontSize * 0.54)));
      lines = wrapText(label, maxChars);
    }

    const lineHeight = fontSize * 1.18;
    const startY = -((lines.length - 1) * lineHeight) / 2 + fontSize * 0.32;
    const weight = label.length <= 22 ? "700" : "400";

    svg += `<g transform="translate(${tx.toFixed(2)}, ${ty.toFixed(2)}) rotate(${rot})">`;
    lines.forEach((ln, idx) => {
      svg += `<text x="0" y="${(startY + idx * lineHeight).toFixed(
        2
      )}" text-anchor="middle" font-size="${fontSize.toFixed(
        1
      )}" font-weight="${weight}" fill="#0f172a">${escapeXML(ln)}</text>`;
    });
    svg += `</g>`;
  }
  return svg;
}

function buildPuzzle() {
  const { pairs, distractors } = parseInputs();
  const container = document.getElementById("sheetsContainer");
  if (pairs.length < 1) {
    container.innerHTML = "";
    document.getElementById("statsLabel").textContent =
      "Enter at least 1 Term | Definition pair to generate.";
    return;
  }

  const selectedSize = parseInt(document.getElementById("gridSizeSelect").value, 10);
  const difficulty = document.getElementById("difficultySelect").value;
  const customTitle =
    document.getElementById("puzzleTitleInput").value.trim() ||
    "AP Biology Hexagonal Tarsia";

  const hexes = buildSymmetricalHexGrid(selectedSize);
  const indexMap = new Map(hexes.map(([q, r], idx) => [`${q},${r}`, idx]));
  const lookupCodes = generateLookupCodes(hexes.length);

  const internalEdges = [];
  const perimeterEdges = [];

  hexes.forEach(([q, r], idx) => {
    DIRS.forEach(([dq, dr], edgeI) => {
      const nbKey = `${q + dq},${r + dr}`;
      if (indexMap.has(nbKey)) {
        const nbIdx = indexMap.get(nbKey);
        if (idx < nbIdx) {
          internalEdges.push([
            [idx, edgeI],
            [nbIdx, (edgeI + 3) % 6],
          ]);
        }
      } else {
        perimeterEdges.push([idx, edgeI]);
      }
    });
  });

  // Allocate pairs to internal seams; overflow unused pairs into distractors
  const shuffledPairs = shuffle([...pairs]);
  const seamsNeeded = internalEdges.length;
  let pairPool = [];
  let overflowPairs = [];

  if (shuffledPairs.length >= seamsNeeded) {
    pairPool = shuffledPairs.slice(0, seamsNeeded);
    overflowPairs = shuffledPairs.slice(seamsNeeded);
  } else {
    pairPool = [...shuffledPairs];
    while (pairPool.length < seamsNeeded) {
      pairPool = pairPool.concat(shuffle([...pairs]));
    }
  }

  const tiles = hexes.map(([q, r], i) => ({
    id: i + 1,
    code: lookupCodes[i],
    q,
    r,
    edges: ["", "", "", "", "", ""],
  }));

  const activeSet = new Set();
  for (const [[a, ea], [b, eb]] of internalEdges) {
    const [term, def] = pairPool.pop();
    activeSet.add(term.toLowerCase());
    activeSet.add(def.toLowerCase());
    if (Math.random() < 0.5) {
      tiles[a].edges[ea] = term;
      tiles[b].edges[eb] = def;
    } else {
      tiles[a].edges[ea] = def;
      tiles[b].edges[eb] = term;
    }
  }

  let overflowUsed = 0;
  if (difficulty === "hard") {
    const overflowTerms = shuffle(
      overflowPairs.flat().filter((item) => !activeSet.has(item.toLowerCase()))
    );
    const overflowSet = new Set(overflowTerms);
    const manualDist = distractors.filter((d) => !activeSet.has(d.toLowerCase()));
    const combinedDist = [...overflowTerms, ...manualDist];
    const fallbackDist = combinedDist.length ? combinedDist : ["Unmatched Term"];

    let distPool = [];
    for (const [tIdx, eIdx] of perimeterEdges) {
      if (!distPool.length) {
        distPool = overflowTerms.length
          ? [...fallbackDist]
          : shuffle([...fallbackDist]);
      }
      let pickIdx = distPool.findIndex((d) => !tiles[tIdx].edges.includes(d));
      if (pickIdx === -1) pickIdx = 0;
      const chosen = distPool.splice(pickIdx, 1)[0];
      tiles[tIdx].edges[eIdx] = chosen;
      if (overflowSet.has(chosen)) overflowUsed++;
    }
  }

  container.innerHTML = "";

  // 1. SINGLE-PAGE MASTER ANSWER KEY
  const R_master = 100;
  const coords = tiles.map((t) => ({
    x: R_master * Math.sqrt(3) * (t.q + t.r / 2),
    y: R_master * 1.5 * t.r,
  }));
  const minX = Math.min(...coords.map((c) => c.x - R_master * 0.9));
  const maxX = Math.max(...coords.map((c) => c.x + R_master * 0.9));
  const minY = Math.min(...coords.map((c) => c.y - R_master * 1.05));
  const maxY = Math.max(...coords.map((c) => c.y + R_master * 1.05));

  let masterInner = "";
  tiles.forEach((t, i) => {
    masterInner += renderHexSVGGroup(
      coords[i].x,
      coords[i].y,
      R_master,
      t.edges,
      `#${t.id}·${t.code}`,
      false
    );
  });

  const perimeterSummary =
    difficulty === "hard"
      ? `Perimeter Distractors: ${perimeterEdges.length}${
          overflowUsed ? ` (${overflowUsed} from overflow)` : ""
        }`
      : `Perimeter: Blank (Standard Mode)`;

  const masterSheet = document.createElement("div");
  masterSheet.className = "sheet";
  masterSheet.innerHTML = `
    <div class="sheet-header">
      <h2>${escapeXML(customTitle)} — MASTER ANSWER KEY</h2>
      <span>Tiles: ${tiles.length} | Matched Seams: ${seamsNeeded} | ${perimeterSummary}</span>
    </div>
    <div class="master-body">
      <svg viewBox="${minX} ${minY} ${maxX - minX} ${maxY - minY}">${masterInner}</svg>
    </div>
  `;
  container.appendChild(masterSheet);

  // 2. STUDENT CUTOUT SHEETS (EXACTLY 4 HEXAGONS PER PAGE)
  const scrambled = shuffle(
    tiles.map((t) => {
      const rot = Math.floor(Math.random() * 6);
      return {
        code: t.code,
        edges: Array.from({ length: 6 }, (_, i) => t.edges[(i - rot + 6) % 6]),
      };
    })
  );

  const totalPages = Math.ceil(scrambled.length / 4);
  const R_student = 175;

  for (let p = 0; p < totalPages; p++) {
    const batch = scrambled.slice(p * 4, p * 4 + 4);
    const gridHTML = batch
      .map(
        (tile) => `
      <svg viewBox="-170 -190 340 380">
        ${renderHexSVGGroup(0, 0, R_student, tile.edges, tile.code, true)}
      </svg>
    `
      )
      .join("");

    const sheet = document.createElement("div");
    sheet.className = "sheet";
    sheet.innerHTML = `
      <div class="sheet-header">
        <h2>${escapeXML(customTitle)} — Student Sheet (${p + 1} of ${totalPages})</h2>
        <span>Cut along the dashed lines and match connected terms &amp; definitions.</span>
      </div>
      <div class="student-grid">${gridHTML}</div>
    `;
    container.appendChild(sheet);
  }

  document.getElementById("statsLabel").textContent =
    `${tiles.length} Hexagons (${seamsNeeded} seams) → 1 Master Page + ${totalPages} Print Sheet(s) (4/page)` +
    (overflowUsed ? ` • ${overflowUsed} overflow terms used as distractors` : "");
}

function initFeature1() {
  document.getElementById("pairsInput").addEventListener("input", buildPuzzle);
  document.getElementById("distractorsInput").addEventListener("input", buildPuzzle);
  document.getElementById("gridSizeSelect").addEventListener("change", buildPuzzle);
  document.getElementById("difficultySelect").addEventListener("change", buildPuzzle);
  document.getElementById("puzzleTitleInput").addEventListener("input", buildPuzzle);
  document.getElementById("generateBtn").addEventListener("click", buildPuzzle);
  document.getElementById("csvFile").addEventListener("change", handleCSVImport);
  document.getElementById("exportCsvBtn").addEventListener("click", exportDeckCSV);
  document.getElementById("printBtn").addEventListener("click", async () => {
    const title = document.getElementById("puzzleTitleInput").value.trim();
    if (window.electronAPI && window.electronAPI.savePDF) {
      await window.electronAPI.savePDF(title);
    } else {
      window.print();
    }
  });
  buildPuzzle();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initFeature1);
} else {
  initFeature1();
}

// === Feature 2: Google Sheets to Colon CSV Converter ===
const sheetsInput = document.getElementById('sheetsInput');
const csvOutput = document.getElementById('csvOutput');
const rowCount = document.getElementById('rowCount');
const trimCellsCheckbox = document.getElementById('trimCells');
const skipEmptyCheckbox = document.getElementById('skipEmpty');
const stripInternalColonsCheckbox = document.getElementById('stripInternalColons');
const fileNameInput = document.getElementById('fileName');
const downloadBtn = document.getElementById('downloadBtn');
const copyBtn = document.getElementById('copyBtn');
const clearBtn = document.getElementById('clearBtn');

function parseSheetsTSV(text) {
  const hasTabs = text.includes('\t');

  if (!hasTabs) {
    return text
      .split(/\r?\n/)
      .map((line) => line.split(/\s{2,}/));
  }

  const rows = [];
  let currentRow = [];
  let currentCell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        currentCell += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        currentCell += char;
      }
    } else {
      if (char === '"' && currentCell === '') {
        inQuotes = true;
      } else if (char === '\t') {
        currentRow.push(currentCell);
        currentCell = '';
      } else if (char === '\r' && nextChar === '\n') {
        currentRow.push(currentCell);
        rows.push(currentRow);
        currentRow = [];
        currentCell = '';
        i++;
      } else if (char === '\n' || char === '\r') {
        currentRow.push(currentCell);
        rows.push(currentRow);
        currentRow = [];
        currentCell = '';
      } else {
        currentCell += char;
      }
    }
  }

  if (currentCell !== '' || currentRow.length > 0) {
    currentRow.push(currentCell);
    rows.push(currentRow);
  }

  return rows;
}

function toColonCSV(rows, { trimCells, skipEmpty, stripInternalColons }) {
  const outputLines = [];
  let singleCellRows = 0;

  for (const row of rows) {
    const cleanedCells = row.map((cell) => {
      let val = trimCells ? cell.trim() : cell;
      if (stripInternalColons) {
        val = val.replace(/:/g, '');
      }
      return val;
    });

    if (skipEmpty && cleanedCells.every((cell) => cell === '')) {
      continue;
    }

    if (cleanedCells.length < 2) {
      singleCellRows++;
    }

    const serializedCells = cleanedCells.map((cell) => {
      if (/[:\"\r\n]/.test(cell)) {
        return `"${cell.replace(/"/g, '""')}"`;
      }
      return cell;
    });

    outputLines.push(serializedCells.join(':'));
  }

  return {
    csvText: outputLines.join('\n'),
    count: outputLines.length,
    singleCellRows,
  };
}

function updateConversion() {
  const rawText = sheetsInput.value;

  if (!rawText) {
    csvOutput.value = '';
    rowCount.textContent = '0 rows';
    downloadBtn.disabled = true;
    copyBtn.disabled = true;
    return;
  }

  const parsedRows = parseSheetsTSV(rawText);
  const { csvText, count, singleCellRows } = toColonCSV(parsedRows, {
    trimCells: trimCellsCheckbox.checked,
    skipEmpty: skipEmptyCheckbox.checked,
    stripInternalColons: stripInternalColonsCheckbox.checked,
  });

  csvOutput.value = csvText;
  rowCount.textContent = singleCellRows > 0
    ? `${count} rows (${singleCellRows} missing tab)`
    : `${count} ${count === 1 ? 'row' : 'rows'}`;

  const hasOutput = csvText.length > 0;
  downloadBtn.disabled = !hasOutput;
  copyBtn.disabled = !hasOutput;
}

function downloadCSV() {
  const content = csvOutput.value;
  if (!content) return;

  let filename = fileNameInput.value.trim() || 'sheets_pairs.csv';
  if (!filename.toLowerCase().endsWith('.csv')) {
    filename += '.csv';
  }

  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

async function copyOutput() {
  if (!csvOutput.value) return;

  try {
    await navigator.clipboard.writeText(csvOutput.value);
    const originalText = copyBtn.textContent;
    copyBtn.textContent = 'Copied!';
    setTimeout(() => {
      copyBtn.textContent = originalText;
    }, 1500);
  } catch {
    csvOutput.select();
    document.execCommand('copy');
  }
}

sheetsInput.addEventListener('input', updateConversion);
trimCellsCheckbox.addEventListener('change', updateConversion);
skipEmptyCheckbox.addEventListener('change', updateConversion);
stripInternalColonsCheckbox.addEventListener('change', updateConversion);
downloadBtn.addEventListener('click', downloadCSV);
copyBtn.addEventListener('click', copyOutput);
clearBtn.addEventListener('click', () => {
  sheetsInput.value = '';
  updateConversion();
  sheetsInput.focus();
});