/**
 * Parse raw OCR text into structured medical data.
 * Uses regex heuristics to extract common fields from prescriptions/reports.
 */
const parseOCRText = (text = '') => {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const lower = text.toLowerCase();

  // ── Hospital Name ──────────────────────────────────────────────────────────
  let hospital_name = '';
  const hospPatterns = [
    /(?:hospital|clinic|medical centre|health centre|nursing home)[:\s]+([^\n,]+)/i,
    /^([A-Z][A-Za-z\s]+(?:Hospital|Clinic|Medical|Health|Centre|Center))/m,
  ];
  for (const p of hospPatterns) {
    const m = text.match(p);
    if (m) { hospital_name = m[1]?.trim() || m[0]?.trim(); break; }
  }
  // Fallback: first line that looks like a proper noun title
  if (!hospital_name && lines[0] && /^[A-Z]/.test(lines[0]) && lines[0].length < 80) {
    hospital_name = lines[0];
  }

  // ── Doctor Name ────────────────────────────────────────────────────────────
  let doctor_name = '';
  const drPatterns = [
    /(?:dr\.?|doctor|physician|consultant)[:\s]+([A-Za-z\s.]+)/i,
    /(?:^|\n)Dr\.?\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/m,
  ];
  for (const p of drPatterns) {
    const m = text.match(p);
    if (m) { doctor_name = m[1]?.trim(); break; }
  }

  // ── Date ───────────────────────────────────────────────────────────────────
  let visit_date = '';
  const datePatterns = [
    /(?:date|visit date|dated)[:\s]+(\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4})/i,
    /(\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{4})/,
    /(\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{4})/i,
  ];
  for (const p of datePatterns) {
    const m = text.match(p);
    if (m) { visit_date = m[1]?.trim(); break; }
  }

  // ── Disease / Diagnosis ────────────────────────────────────────────────────
  let disease = '';
  const diagPatterns = [
    /(?:diagnosis|diagnosed|condition|disease|complaint|chief complaint)[:\s]+([^\n,;]+)/i,
    /(?:dx|impression)[:\s]+([^\n,;]+)/i,
  ];
  for (const p of diagPatterns) {
    const m = text.match(p);
    if (m) { disease = m[1]?.trim(); break; }
  }

  // ── Medicines ──────────────────────────────────────────────────────────────
  const medicines = [];
  const medSection = text.match(/(?:rx|prescription|medicines?|medications?|drugs?)[:\s]*([\s\S]*?)(?:\n\n|test|investigation|$)/i);
  if (medSection) {
    const medLines = medSection[1].split('\n').map(l => l.trim()).filter(l => l.length > 2 && l.length < 100);
    for (const line of medLines.slice(0, 10)) {
      // Skip lines that look like headers or addresses
      if (/^[A-Z][a-z]/.test(line) || /\d+\s*(?:mg|ml|tab|cap|syrup)/i.test(line)) {
        medicines.push(line);
      }
    }
  }
  // Fallback: look for dosage patterns anywhere
  if (medicines.length === 0) {
    const medMatches = text.matchAll(/([A-Z][a-z]+(?:\s+[A-Z]?[a-z]+)?)\s+\d+\s*(?:mg|ml|mcg|tab|cap)/gi);
    for (const m of medMatches) {
      if (medicines.length < 8) medicines.push(m[0].trim());
    }
  }

  // ── Test Reports ───────────────────────────────────────────────────────────
  const test_reports = [];
  const testSection = text.match(/(?:tests?|investigations?|lab|reports?)[:\s]*([\s\S]*?)(?:\n\n|medicine|rx|$)/i);
  if (testSection) {
    const testLines = testSection[1].split('\n').map(l => l.trim()).filter(l => l.length > 2 && l.length < 100);
    for (const line of testLines.slice(0, 8)) {
      if (/[A-Za-z]/.test(line)) test_reports.push(line);
    }
  }

  // ── Notes ──────────────────────────────────────────────────────────────────
  let notes = '';
  const notesMatch = text.match(/(?:notes?|advice|instructions?|follow.?up)[:\s]+([^\n]{5,200})/i);
  if (notesMatch) notes = notesMatch[1].trim();

  return {
    hospital_name: hospital_name.slice(0, 200),
    doctor_name: doctor_name.slice(0, 100),
    visit_date: visit_date.slice(0, 50),
    disease: disease.slice(0, 200),
    medicines: medicines.slice(0, 10),
    test_reports: test_reports.slice(0, 10),
    notes: notes.slice(0, 500),
  };
};

module.exports = parseOCRText;
