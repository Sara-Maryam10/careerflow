import { useEffect, useState } from "react";
import api from "../services/api";

interface ApplicationOption {
  id: string;
  companyName: string;
  jobTitle: string;
}

interface InterviewFormProps {
  interview?: any;
  onClose: () => void;
  onSaved: () => void;
}

export function InterviewForm({
  interview,
  onClose,
  onSaved,
}: InterviewFormProps) {
  const [applications, setApplications] = useState<ApplicationOption[]>([]);
  const [form, setForm] = useState({
    applicationId: interview?.applicationId || "",
    interviewRound: interview?.interviewRound || "Technical Round 1",
    interviewDateTime: interview?.interviewDateTime
      ? interview.interviewDateTime.slice(0, 16)
      : "",
    interviewType: interview?.interviewType || "VIDEO",
    meetingUrl: interview?.meetingUrl || "",
    location: interview?.location || "",
    notes: interview?.notes || "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/applications", {
      params: { page: 0, size: 100 },
    })
      .then(response => setApplications(response.data.content))
      .catch(() => setError("Unable to load your applications."));
  }, []);

  function updateField(name: string, value: string) {
    setForm(previous => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const payload = {
      interviewRound: form.interviewRound,
      interviewDateTime: new Date(form.interviewDateTime).toISOString(),
      interviewType: form.interviewType,
      meetingUrl: form.meetingUrl || null,
      location: form.location || null,
      notes: form.notes || null,
    };

    try {
      if (interview?.id) {
        await api.put(`/interviews/${interview.id}`, payload);
      } else {
        await api.post(
          `/applications/${form.applicationId}/interviews`,
          payload
        );
      }

      onSaved();
      onClose();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        "Unable to save interview. Please check your details."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="modal-overlay"
      onMouseDown={e => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
    >
      <div className="application-modal">
        <div className="modal-header">
          <div>
            <h2>{interview ? "Edit interview" : "Schedule interview"}</h2>
            <p>Manage your interview details and preparation.</p>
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
            {!interview && (
              <div className="form-field full-width">
                <label>Job application *</label>
                <select
                  required
                  value={form.applicationId}
                  onChange={e => updateField("applicationId", e.target.value)}
                >
                  <option value="">Select an application</option>
                  {applications.map(application => (
                    <option key={application.id} value={application.id}>
                      {application.companyName} — {application.jobTitle}
                    </option>
                  ))}
                </select>
                {applications.length === 0 && (
                  <small>Create a job application before scheduling an interview.</small>
                )}
              </div>
            )}

            <div className="form-field">
              <label>Interview round *</label>
              <input
                required
                maxLength={100}
                value={form.interviewRound}
                onChange={e => updateField("interviewRound", e.target.value)}
                placeholder="e.g. Technical Round 1"
              />
            </div>

            <div className="form-field">
              <label>Interview type</label>
              <select
                value={form.interviewType}
                onChange={e => updateField("interviewType", e.target.value)}
              >
                <option value="TECHNICAL">Technical</option>
                <option value="HR">HR</option>
                <option value="BEHAVIORAL">Behavioral</option>
                <option value="PHONE">Phone</option>
                <option value="VIDEO">Video</option>
                <option value="ONSITE">On-site</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div className="form-field full-width">
              <label>Date and time *</label>
              <input
                type="datetime-local"
                required
                value={form.interviewDateTime}
                onChange={e => updateField("interviewDateTime", e.target.value)}
              />
            </div>

            <div className="form-field full-width">
              <label>Meeting URL</label>
              <input
                type="url"
                maxLength={2048}
                value={form.meetingUrl}
                onChange={e => updateField("meetingUrl", e.target.value)}
                placeholder="https://meet.google.com/..."
              />
            </div>

            <div className="form-field full-width">
              <label>Location</label>
              <input
                maxLength={255}
                value={form.location}
                onChange={e => updateField("location", e.target.value)}
                placeholder="Office address or interview location"
              />
            </div>

            <div className="form-field full-width">
              <label>Preparation notes</label>
              <textarea
                rows={4}
                value={form.notes}
                onChange={e => updateField("notes", e.target.value)}
                placeholder="Topics to prepare, interviewer details, reminders..."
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
              disabled={loading || (!interview && applications.length === 0)}
            >
              {loading
                ? "Saving..."
                : interview
                  ? "Save changes"
                  : "Schedule interview"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}