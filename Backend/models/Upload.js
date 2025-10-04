import mongoose from "mongoose";

const uploadSchema = new mongoose.Schema({
  uploadId: { type: String, unique: true, required: true },
  rowsParsed: { type: Number, required: true },
  parsedContent: { type: Array, required: true },        // store actual parsed rows
  detectedFields: { type: [String], required: true },    // store normalized field names
  country: { type: String },
  erp: { type: String },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Upload", uploadSchema);
