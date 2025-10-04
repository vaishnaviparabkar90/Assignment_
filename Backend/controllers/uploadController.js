import fs from "fs";
import csv from "csv-parser";
import Upload from "../models/Upload.js";
import { v4 as uuidv4 } from "uuid";

export const handleUpload = async (req, res) => {
  try {
    let parsedData = [];

    if (req.file) {
      const filePath = req.file.path;

      if (req.file.mimetype.includes("json")) {
        const raw = fs.readFileSync(filePath, "utf-8");
        parsedData = JSON.parse(raw).slice(0, 200);

      } else if (req.file.mimetype.includes("csv")) {
        const rows = [];
        await new Promise((resolve, reject) => {
          fs.createReadStream(filePath)
            .pipe(csv())
            .on("data", (row) => {
              if (rows.length < 200) rows.push(row);
            })
            .on("end", () => {
              parsedData = rows;
              resolve();
            })
            .on("error", (err) => reject(err));
        });

      } else {
        return res.status(400).json({ error: "Unsupported file type" });
      }

    } else if (req.body.text) {
      try {
        parsedData = JSON.parse(req.body.text).slice(0, 200);
      } catch (err) {
        return res.status(400).json({ error: "Invalid JSON string" });
      }
    } else {
      return res.status(400).json({ error: "No file or text provided" });
    }

    // 1️⃣ Detect normalized fields
    const detectedFields = parsedData.length > 0
      ? Object.keys(parsedData[0]).map(f => f.toLowerCase().replace(/[\s_]/g, ""))
      : [];

    await saveUpload(parsedData, detectedFields, req, res);

  } catch (err) {
    console.error("Upload failed:", err);
    res.status(500).json({ error: "Upload failed" });
  }
};

// Save full upload info to DB
async function saveUpload(parsedData, detectedFields, req, res) {
  try {
    const uploadId = "u_" + uuidv4();
    const rowsParsed = parsedData.length;

    const upload = new Upload({
      uploadId,
      rowsParsed,
      parsedContent: parsedData,
      detectedFields,
      country: req.body.country || null,
      erp: req.body.erp || null,
    });

    await upload.save();
    console.log("Upload saved to DB with ID:", uploadId);

    res.json({
      uploadId,
      rowsParsed,
      detectedFields
    });
  } catch (err) {
    console.error("DB save failed:", err);
    res.status(500).json({ error: "Failed to save upload info" });
  }
}
