import Upload from "../models/Upload.js";
import { v4 as uuidv4 } from "uuid";
import Report from "../models/Report.js";
// Only field paths from GETS v0.1
const  GETS_SCHEMA = [
  "invoice.id","invoice.issue_date","invoice.currency","invoice.total_excl_vat","invoice.vat_amount",
"invoice.total_incl_vat","seller.name","seller.trn","seller.country","seller.city","buyer.name","buyer.trn","buyer.country","buyer.city","lines[].sku","lines[].description","lines[].qty", "lines[].unit_price","lines[].line_total"
];
function normalizeHeader(header) {
  return header.toLowerCase().replace(/[\s_\.]/g, "");
}
function runRules(rows) {
  const allowedCurrencies = ["AED", "SAR", "MYR", "USD"];
  const results = [];

  rows.forEach((row, rowIndex) => {
    // 1️⃣ TOTALS_BALANCE
    let totalsBalance = false;
    if (
      row.total_excl_vat != null &&
      row.vat_amount != null &&
      row.total_incl_vat != null
    ) {
      totalsBalance =
        Math.abs((row.total_excl_vat || 0) + (row.vat_amount || 0) - (row.total_incl_vat || 0)) <= 0.01;
    }

    // 2️⃣ LINE_MATH
    let lineMath = false;
    let exampleLine = null;
    if (row.lines && Array.isArray(row.lines) && row.lines.length > 0) {
      lineMath = true;
      for (let i = 0; i < row.lines.length; i++) {
        const line = row.lines[i];
        if (
          line.qty == null ||
          line.unit_price == null ||
          line.line_total == null
        ) {
          lineMath = false;
          exampleLine = i;
          break;
        }
        const expected = (line.qty || 0) * (line.unit_price || 0);
        if (Math.abs(line.line_total - expected) > 0.01) {
          lineMath = false;
          exampleLine = i;
          break;
        }
      }
    }

    // 3️⃣ DATE_ISO
    const dateIso = row.date ? /^\d{4}-\d{2}-\d{2}$/.test(row.date) : false;

    // 4️⃣ CURRENCY_ALLOWED
    const currencyAllowed = row.currency
      ? allowedCurrencies.includes(row.currency)
      : false;

    // 5️⃣ TRN_PRESENT
    const trnPresent =
      row.buyer_trn != null && row.seller_trn != null ? true : false;

    results.push({
      rowIndex,
      TOTALS_BALANCE: totalsBalance,
      LINE_MATH: lineMath,
      exampleLine: exampleLine,
      DATE_ISO: dateIso,
      CURRENCY_ALLOWED: currencyAllowed,
      TRN_PRESENT: trnPresent,
    });
  });

  return results;
}
function evaluateScore(coverage,rulesResults,questionnaire,parsedData){
  let dataScore = 0;
  let qscore=0;
  const weights = {
    data: 0.25,
    coverage: 0.35,
    rules: 0.30,
    posture: 0.10,
  };
if (parsedData && parsedData.length > 0) {
  const totalRows = parsedData.length;
  let validRows = 0;
  parsedData.forEach(row => {
    const typesValid =
      typeof row.total_excl_vat === "number" &&
      typeof row.vat_amount === "number" &&
      typeof row.total_incl_vat === "number" &&
      typeof row.date === "string" &&
      typeof row.currency === "string";
      
    if (typesValid) validRows++;
  });
  dataScore = Math.round((validRows / totalRows) * 100);
  //console.log(`Data Score: ${dataScore}% (${validRows}/${totalRows} valid rows)`);
} else {
  console.log("No parsed data available. Data Score: 0%");
}
const { matched, close, missing } = coverage; // destructure the object
const totalFields = matched.length + close.length + missing.length;
const coverageScore = Math.round(
  ((matched.length + 0.5 * close.length) / totalFields) * 100
);

//console.log("Coverage Score:", coverageScore);

let totalScore = 0;
rulesResults.forEach(row => {
  const passedRules = [
    row.TOTALS_BALANCE,
    row.LINE_MATH,
    row.DATE_ISO,
    row.CURRENCY_ALLOWED,
    row.TRN_PRESENT
  ].filter(Boolean).length;
  totalScore += passedRules / 5; // row score 0–1
});
const rulesScore = Math.round((totalScore / rulesResults.length) * 100); // scale to 0–100
//console.log("Rules Score:", rulesScore);  
if (questionnaire){
  const keys = ["webhooks", "sandbox_env", "retries"];
  let passed = 0;
  //console.log("Questionnaire Responses:", questionnaire);
  keys.forEach((k) => {
    if (questionnaire[k]) passed++;
  });
  qscore = Math.round((passed / keys.length) * 100);
  //console.log("Questionnaire Score:", qscore);
}
const overall = Math.round(
    dataScore * weights.data +
    coverageScore * weights.coverage +
    rulesScore * weights.rules +
    qscore * weights.posture
  );
   let label;
  if (overall >= 80) label = "High";
  else if (overall >= 50) label = "Medium";
  else label = "Low";
  return {dataScore,coverageScore,rulesScore,qscore,overall,label};
}

function detectFields(uploadedHeaders) {
  const normalizedUploaded = uploadedHeaders.map(normalizeHeader);
//console.log("Normalized Uploaded Headers:", normalizedUploaded);
  const matched = [];
  const close = [];
  const missing = [];
  for (const getsField of GETS_SCHEMA) {
    const normGets = normalizeHeader(getsField);
//console.log(normGets); 
    // Exact match
    if (normalizedUploaded.includes(normGets)) {
      matched.push(getsField);
      continue;
    }
    //  Close match via includes (bidirectional)
    let foundClose = false;
    for (const h of normalizedUploaded) {
      if (h.includes(normGets) || normGets.includes(h)) {
        close.push(getsField); 
        foundClose = true;
        break;
      }
    }
    if (!foundClose) {
      //  Missing
      missing.push(getsField);
    }
  }
  return { matched, close, missing };
}
export const handleAnalyze = async (req, res) => {
  try {
    const { uploadId, questionnaire } = req.body;

    if (!uploadId) {
      return res.status(400).json({ error: "uploadId is required" });
    }
    const upload = await Upload.findOne({ uploadId });
    if (!upload) {
      return res.status(404).json({ error: "Upload not found" });
    }
    const parsedData = upload.parsedContent; // get the actual parsed rows from DB
   const rowsToAnalyze = parsedData.slice(0, 200);
    const uploadedHeaders = Object.keys(rowsToAnalyze[0] || {});
const coverage = detectFields(uploadedHeaders);
   console.log(coverage);
   const rulesResults = runRules(parsedData);
   console.log(rulesResults);
   const ScoreObj=evaluateScore(coverage,rulesResults,questionnaire,parsedData);
    console.log(ScoreObj);
 //return res.json({ coverage, rowsToAnalyze  });
 const gaps = [];
coverage.missing.forEach(field => gaps.push(`Missing ${field}`));
rulesResults.forEach(row => {
  if (!row.TOTALS_BALANCE) gaps.push(`Rule TOTALS_BALANCE failed at row ${row.rowIndex}`);
  if (!row.LINE_MATH && row.exampleLine !== null) 
    gaps.push(`Rule LINE_MATH failed at row ${row.rowIndex}, line ${row.exampleLine}`);
  if (!row.DATE_ISO) gaps.push(`Rule DATE_ISO failed at row ${row.rowIndex}`);
  if (!row.CURRENCY_ALLOWED && row.currency) 
    gaps.push(`Rule CURRENCY_ALLOWED failed at row ${row.rowIndex}, value ${row.currency}`);
  if (!row.TRN_PRESENT) gaps.push(`Rule TRN_PRESENT failed at row ${row.rowIndex}`);
});
 const rowsParsed = parsedData.length;
  let linesTotal = 0;
  parsedData.forEach(r => {
    if (Array.isArray(r.lines)) linesTotal += r.lines.length;
  });
const report = {
    reportId: `r_${uuidv4()}`,
    scores: {
      data: ScoreObj.dataScore,
      coverage: ScoreObj.coverageScore,
      rules: ScoreObj.rulesScore,
      posture: ScoreObj.qscore,
      overall: ScoreObj.overall,
    },
    coverage: coverage,
    ruleFindings: rulesResults,
    gaps,
    meta: {
      rowsParsed,
      linesTotal,
      country: "UAE",   
      erp: "SAP",       
      db: "mongodb",    
    },
  };
  console.log(report);
  const savedReport = await Report.create(report);
  return res.json(report);
  } catch (err) {
    console.error("Analyze failed:", err);
    res.status(500).json({ error: "Analysis failed" });
  }
};
