// routes/report.js
import express from "express";
import Report from "../models/Report.js"; // adjust path if needed

const router = express.Router();

// GET /report/:id
router.get("/:reportId", async (req, res) => {
  const { reportId } = req.params;

  try {
    const report = await Report.findOne({ reportId });

    if (!report) {
      return res.status(404).json({ error: "Report not found" });
    }

    res.json(report); // send full report as JSON
  } catch (err) {
    console.error("Error fetching report:", err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
