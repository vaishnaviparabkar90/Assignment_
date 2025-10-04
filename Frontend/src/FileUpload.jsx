import React, { useState } from "react";

const FileUpload = ({setReport ,nextStep }) => {
  const [uploading, setUploading] = useState(false);
const backendBase = import.meta.env.VITE_BACKEND_URL;
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("country", "AE");
      formData.append("erp", "SAP");

      const response = await fetch(`${backendBase}/upload`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      console.log("Upload response:", data);

      if (response.ok) {
  const { uploadId } = data; // get the uploadId from /upload response
  alert(`Upload successful! Upload ID: ${uploadId}`);

  try {
    // automatically request analysis
    const analyzeResponse = await fetch(`${backendBase}/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        uploadId,
        questionnaire: { webhooks: true, sandbox_env: true, retries: false },
      }),
    });

    const report = await analyzeResponse.json();
    console.log("Analysis result:", report);
    setReport(report);
    nextStep();
  } catch (err) {
    console.error("Analysis failed:", err);
    alert("Analysis failed. Check console for details.");
  }
} else {
  alert(`Upload failed: ${data.error}`);
}

    } catch (err) {
      console.error("Upload failed:", err);
      alert("Upload failed. Check console for details.");
    } finally {
      setUploading(false);
    }
  };

  const handleButtonClick = () => document.getElementById("fileInput").click();

  return (
    <div className="text-center my-4">
      <input
        id="fileInput"
        type="file"
        accept=".csv,application/json"
        style={{ display: "none" }}
        onChange={handleFileChange}
      />
      <button
        className="btn btn-primary"
        onClick={handleButtonClick}
        disabled={uploading}
      >
        {uploading ? "Uploading..." : "Select CSV / JSON File"}
      </button>
    </div>
  );
};

export default FileUpload;
