import React, { useState } from "react";
import FileUpload from "./FileUpload";
import "bootstrap/dist/css/bootstrap.min.css";
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import AnalysisPage from "./AnalysisPage";
const App = () => {
  const [step, setStep] = useState(1);
  const [parsedData, setParsedData] = useState([]);
const [report, setReport] = useState(null);
  const nextStep = () => setStep((prev) => prev + 1);
  const prevStep = () => setStep((prev) => (prev > 1 ? prev - 1 : 1));

  return (
    <div
      className="d-flex justify-content-center align-items-start min-vh-100 py-5"
      style={{ backgroundColor: "#d0f0fd" }} // soft sky-blue background
    >
      <div className="card p-4 shadow-lg" style={{ maxWidth: "900px", width: "100%", borderRadius: "15px" }}>
        <h1 className="text-center mb-4">E-Invoicing Readiness Tool</h1>

        {/* Step indicators */}
        <div className="d-flex justify-content-center mb-4 gap-4 fw-bold">
          <span className={step === 1 ? "text-primary" : "text-secondary"}>1. Context</span>
          <span className={step === 2 ? "text-primary" : "text-secondary"}>2. Upload</span>
          <span className={step === 3 ? "text-primary" : "text-secondary"}>3. Results</span>
        </div>
        <hr style={{ borderTop: "2px solid #00aaff" }} /> {/* stronger line */}

       {/* Step 1 */}
{step === 1 && (
  <div className="text-center py-4">
  <h2>Welcome to the E-Invoicing Readiness Analyzer</h2>
<p className="mt-3 fs-5">
  This tool helps you validate your invoice data against the standard GETS schema 
  to check readiness for e-invoicing compliance.
</p>
<ul className="list-unstyled d-inline-block text-start fs-5 mt-3">
  <li><strong>Step 1:</strong> Review this brief guide before starting.</li>
  <li><strong>Step 2:</strong> Upload your CSV or JSON file containing invoice data.</li>
  <li><strong>Step 3:</strong> The system will analyze your file and display results — 
      including data preview, type checks, coverage, and compliance scores.</li>
</ul>
<div className="mt-3">
  <button className="btn btn-primary px-4" onClick={nextStep}>
    Start Upload
  </button>
</div>
</div>
)}


        {/* Step 2 */}
        {step === 2 && (
          <div className="text-center py-4">
            <FileUpload setParsedData={setParsedData} setReport={setReport}  nextStep={nextStep} />
            <div className="mt-2">
              <button className="btn btn-secondary" onClick={prevStep}>
                Back
              </button>
            </div>
          </div>
        )}

        {/* Step 3 */}
        {step === 3 && (
          <div className="py-4">
            <AnalysisPage report={report} />          
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
