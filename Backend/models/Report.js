import mongoose from "mongoose";

const ruleFindingSchema = new mongoose.Schema({
  rowIndex: { type: Number, required: true },
  TOTALS_BALANCE: { type: Boolean, required: true },
  LINE_MATH: { type: Boolean, required: true },
  exampleLine: { type: Number, default: null },
  DATE_ISO: { type: Boolean, required: true },
  CURRENCY_ALLOWED: { type: Boolean, required: true },
  TRN_PRESENT: { type: Boolean, required: true },
});


const coverageSchema = new mongoose.Schema({
  matched: [{ type: String }],
  close: [{ type: String }],   // change from object to string
  missing: [{ type: String }],
});


const reportSchema = new mongoose.Schema({
  reportId: { type: String, required: true, unique: true },
  scores: {
    data: { type: Number, default: 0 },
    coverage: { type: Number, default: 0 },
    rules: { type: Number, default: 0 },
    posture: { type: Number, default: 0 },
    overall: { type: Number, default: 0 },
  },
  coverage: coverageSchema,
  ruleFindings: [ruleFindingSchema],
  gaps: [{ type: String }],
  meta: {
    rowsParsed: { type: Number, default: 0 },
    linesTotal: { type: Number, default: 0 },
    country: { type: String, default: "" },
    erp: { type: String, default: "" },
    db: { type: String, default: "" },
  },
}, { timestamps: true });

const Report = mongoose.model("Report", reportSchema);

export default Report;
