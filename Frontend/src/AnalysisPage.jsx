// AnalysisPage.jsx
import React from "react";
import { Badge, ProgressBar, Table, Button } from "react-bootstrap";
import { useState } from "react";
const AnalysisPage = ({ report }) => {
      const [copied, setCopied] = useState(false);
const backendBase = import.meta.env.VITE_BACKEND_URL;
console.log(backendBase);
  const downloadJSON = () => {
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `report_${report.reportId}.json`;
    link.click();
  };

  return (
    <div className="container mt-2"style={{ backgroundColor: "#f5f0f0ff" }}>
      <h2 className="mb-4 text-lg-center">Analysis Report</h2>

      {/* Scores & Coverage Side by Side */}
      <div className="row mb-4">
        {/* Scores */}
        <div className="col-md-6 mb-3">
          <div className="p-4 border rounded shadow-sm h-150">
            <h4>Scores</h4>
            <div className="mb-2">Data: <ProgressBar now={report.scores.data} label={`${report.scores.data}%`} /></div>
            <div className="mb-2">Coverage: <ProgressBar now={report.scores.coverage} label={`${report.scores.coverage}%`}  /></div>
            <div className="mb-2">Rules: <ProgressBar now={report.scores.rules} label={`${report.scores.rules}%`}  /></div>
            <div className="mb-2">Posture: <ProgressBar now={report.scores.posture} label={`${report.scores.posture}%`}  /></div>
            <div className="mb-2">Overall: <ProgressBar now={report.scores.overall} label={`${report.scores.overall}%`} variant="success" /></div>
          </div>
        </div>

        {/* Coverage */}
        <div className="col-md-6 mb-3">
          <div className="p-3 border rounded shadow-sm h-100">
            <h4>Coverage</h4>
            <div className="mb-2"><strong>Matched:</strong> {report.coverage.matched.map((f, i) => <Badge key={i} bg="success" className="me-1 mb-1">{f}</Badge>)}</div>
            <div className="mb-2"><strong>Close:</strong> {report.coverage.close.map((f, i) => <Badge key={i} bg="info" className="me-1 mb-1">{f.target || f}</Badge>)}</div>
            <div className="mb-2"><strong>Missing:</strong> {report.coverage.missing.map((f, i) => <Badge key={i} bg="danger" className="me-1 mb-1">{f}</Badge>)}</div>
          </div>
        </div>
      </div>

      {/* Rule Findings */}
      <div className="mb-4">
        <div className="p-3 border rounded shadow-sm">
          <h4>Rule Findings</h4>
          <Table striped bordered hover responsive>
            <thead>
              <tr>
                <th>Row</th>
                <th>TOTALS_BALANCE</th>
                <th>LINE_MATH</th>
                <th>Example Line</th>
                <th>DATE_ISO</th>
                <th>CURRENCY_ALLOWED</th>
                <th>TRN_PRESENT</th>
              </tr>
            </thead>
            <tbody>
              {report.ruleFindings.map((r, idx) => (
                <tr key={idx}>
                  <td>{r.rowIndex}</td>
                  <td>{r.TOTALS_BALANCE ? "✅" : "❌"}</td>
                  <td>{r.LINE_MATH ? "✅" : "❌"}</td>
                  <td>{r.exampleLine !== null ? r.exampleLine : "-"}</td>
                  <td>{r.DATE_ISO ? "✅" : "❌"}</td>
                  <td>{r.CURRENCY_ALLOWED ? "✅" : "❌"}</td>
                  <td>{r.TRN_PRESENT ? "✅" : "❌"}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </div>



      {/* Metadata */}
      <div className="mb-4">
        <div className="p-3 border rounded shadow-sm">
          <h4>Metadata</h4>
          <ul>
            <li>Rows Parsed: {report.meta.rowsParsed}</li>
            <li>Lines Total: {report.meta.linesTotal}</li>
            <li>Country: {report.meta.country}</li>
            <li>ERP: {report.meta.erp}</li>
            <li>DB: {report.meta.db}</li>
          </ul>
        </div>
      </div>

      {/* Actions */}
      <div className="mb-4 text-center">
        <Button variant="primary" className="me-2" onClick={downloadJSON}>Download JSON</Button>
        <Button
    variant={copied ? "success" : "secondary"}
    onClick={async () => {
      try {
    navigator.clipboard.writeText(`${backendBase}/report/${report.reportId}`)
        setCopied(true);
        setTimeout(() => setCopied(false), 2000); // reset after 2s
      } catch (err) {
        console.error("Failed to copy:", err);
        alert("Failed to copy link. Try manually.");
      }
    }}
  >
    {copied ? "Copied!" : "Copy Shareable Link"}
  </Button>
      </div>
    </div>
  );
};

export default AnalysisPage;
