import { useState } from "react";
import api from "../services/api";

interface ApplicationFormProps {
  application?: any;
  onClose: () => void;
  onSaved: () => void;
}

export function ApplicationForm({
  application,
  onClose,
  onSaved,
}: ApplicationFormProps) {
  const [form, setForm] = useState({
    companyName: application?.companyName || "",
    jobTitle: application?.jobTitle || "",
    jobDescription: application?.jobDescription || "",
    location: application?.location || "",
    employmentType: application?.employmentType || "FULL_TIME",
    workArrangement: application?.workArrangement || "ON_SITE",
    applicationDate:
      application?.applicationDate ||
      new Date().toLocaleDateString("en-CA"),
    jobUrl: application?.jobUrl || "",
    salaryExpectation: application?.salaryExpectation ?? "",
    notes: application?.notes || "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function updateField(name: string, value: string) {
    setForm(previous => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const payload = {
      ...form,
      location: form.location || null,
      jobDescription: form.jobDescription || null,
      jobUrl: form.jobUrl || null,
      salaryExpectation:
        form.salaryExpectation === "" ? null : Number(form.salaryExpectation),
      notes: form.notes || null,
    };

    try {
      if (application?.id) {
        await api.put(`/applications/${application.id}`, payload);
      } else {
        await api.post("/applications", payload);
      }

      onSaved();
      onClose();
    } catch (err: any) {
      const responseData = err.response?.data;
      setError(
        responseData?.message ||
        responseData?.detail ||
        (responseData?.errors
          ? Object.values(responseData.errors).join(", ")
          : null) ||
        "Unable to save application. Please check your details."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-overlay" onMouseDown={e => {
      if (e.target === e.currentTarget && !loading) onClose();
    }}>
      <div className="application-modal">
        <div className="modal-header">
          <div>
            <h2>{application ? "Edit application" : "Add application"}</h2>
            <p>Enter the details of your job application.</p>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            disabled={loading}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-field">
              <label>Company name *</label>
              <input
                required
                maxLength={150}
                value={form.companyName}
                onChange={e => updateField("companyName", e.target.value)}
                placeholder="e.g. Google"
              />
            </div>

            <div className="form-field">
              <label>Job title *</label>
              <input
                required
                maxLength={150}
                value={form.jobTitle}
                onChange={e => updateField("jobTitle", e.target.value)}
                placeholder="e.g. Software Engineer"
              />
            </div>

            <div className="form-field">
              <label>Location</label>
              <input
                maxLength={150}
                value={form.location}
                onChange={e => updateField("location", e.target.value)}
                placeholder="e.g. Bangalore"
              />
            </div>

            <div className="form-field">
              <label>Application date *</label>
              <input
                type="date"
                required
                max={new Date().toLocaleDateString("en-CA")}
                value={form.applicationDate}
                onChange={e => updateField("applicationDate", e.target.value)}
              />
            </div>

            <div className="form-field">
              <label>Employment type</label>
              <select
                value={form.employmentType}
                onChange={e => updateField("employmentType", e.target.value)}
              >
                <option value="FULL_TIME">Full time</option>
                <option value="PART_TIME">Part time</option>
                <option value="CONTRACT">Contract</option>
                <option value="INTERNSHIP">Internship</option>
                <option value="FREELANCE">Freelance</option>
              </select>
            </div>

            <div className="form-field">
              <label>Work arrangement</label>
              <select
                value={form.workArrangement}
                onChange={e => updateField("workArrangement", e.target.value)}
              >
                <option value="ON_SITE">On-site</option>
                <option value="HYBRID">Hybrid</option>
                <option value="REMOTE">Remote</option>
              </select>
            </div>

            <div className="form-field">
              <label>Expected salary (annual)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.salaryExpectation}
                onChange={e => updateField("salaryExpectation", e.target.value)}
                placeholder="e.g. 1200000"
              />
            </div>

            <div className="form-field">
              <label>Job posting URL</label>
              <input
                type="url"
                maxLength={2048}
                value={form.jobUrl}
                onChange={e => updateField("jobUrl", e.target.value)}
                placeholder="https://..."
              />
            </div>

            <div className="form-field full-width">
              <label>Job description</label>
              <textarea
                rows={3}
                value={form.jobDescription}
                onChange={e => updateField("jobDescription", e.target.value)}
                placeholder="Job responsibilities and requirements..."
              />
            </div>

            <div className="form-field full-width">
              <label>Notes</label>
              <textarea
                rows={3}
                value={form.notes}
                onChange={e => updateField("notes", e.target.value)}
                placeholder="Recruiter details, follow-ups, preparation notes..."
              />
            </div>
          </div>

          {error && <p className="form-error">{error}</p>}

          <div className="modal-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="primary-button modal-submit"
              disabled={loading}
            >
              {loading ? "Saving..." : application ? "Save changes" : "Add application"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}