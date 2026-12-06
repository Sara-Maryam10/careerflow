
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  Video,
  MapPin,
  Clock,
} from "lucide-react";

import api from "../services/api";
import { logout } from "../services/authService";
import { InterviewForm } from "../components/InterviewForm";

interface Interview {
  id: string;
  applicationId: string;
  companyName: string;
  jobTitle: string;
  interviewRound: string;
  interviewDateTime: string;
  interviewType: string;
  meetingUrl: string | null;
  location: string | null;
  notes: string | null;
}

export function InterviewsPage() {
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingInterview, setEditingInterview] =
    useState<Interview | undefined>();

  useEffect(() => {
    loadInterviews();
  }, []);

  async function loadInterviews() {
    setLoading(true);
    setError("");

    try {
      const response = await api.get<Interview[]>("/interviews");
      setInterviews(response.data);
    } catch {
      setError("Unable to load interviews. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(interview: Interview) {
    const confirmed = window.confirm(
      `Delete ${interview.interviewRound} for ${interview.companyName}?`
    );

    if (!confirmed) return;

    try {
      await api.delete(`/interviews/${interview.id}`);
      loadInterviews();
    } catch {
      setError("Unable to delete interview.");
    }
  }

  function handleLogout() {
    logout();
    window.location.href = "/login";
  }

  const now = Date.now();

  const filteredInterviews = interviews.filter(interview => {
    const interviewTime = new Date(interview.interviewDateTime).getTime();

    if (filter === "UPCOMING") return interviewTime >= now;
    if (filter === "PAST") return interviewTime < now;

    return true;
  });

  function formatDate(value: string) {
    return new Date(value).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  function formatTime(value: string) {
    return new Date(value).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">
            <BriefcaseBusiness size={22} />
          </div>
          CareerFlow
        </div>

        <span className="sidebar-label">WORKSPACE</span>

        <Link className="sidebar-link" to="/dashboard">
          <LayoutDashboard size={18} />
          Dashboard
        </Link>

        <Link className="sidebar-link" to="/applications">
          <BriefcaseBusiness size={18} />
          Applications
        </Link>

        <Link className="sidebar-link active" to="/interviews">
          <CalendarDays size={18} />
          Interviews
        </Link>

        <div className="sidebar-bottom">
          <button className="logout-button" onClick={handleLogout}>
            <LogOut size={17} />
            Sign out
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1>Interviews</h1>
            <p>Manage your interview schedule and preparation.</p>
          </div>

          <button
            className="primary-button application-add-button"
            onClick={() => {
              setEditingInterview(undefined);
              setShowForm(true);
            }}
          >
            <Plus size={18} />
            Schedule interview
          </button>
        </header>

        <section className="interview-summary">
          <div className="interview-summary-card">
            <CalendarDays size={21} />
            <div>
              <span>Total interviews</span>
              <strong>{interviews.length}</strong>
            </div>
          </div>

          <div className="interview-summary-card">
            <Clock size={21} />
            <div>
              <span>Upcoming</span>
              <strong>
                {interviews.filter(
                  item => new Date(item.interviewDateTime).getTime() >= now
                ).length}
              </strong>
            </div>
          </div>

          <div className="interview-summary-card">
            <Video size={21} />
            <div>
              <span>Video interviews</span>
              <strong>
                {interviews.filter(item => item.interviewType === "VIDEO").length}
              </strong>
            </div>
          </div>
        </section>

        <section className="dashboard-card">
          <div className="interview-toolbar">
            <div>
              <h3>Interview schedule</h3>
              <p>Keep track of every interview round.</p>
            </div>

            <select
              className="application-filter"
              value={filter}
              onChange={e => setFilter(e.target.value)}
            >
              <option value="ALL">All interviews</option>
              <option value="UPCOMING">Upcoming</option>
              <option value="PAST">Past</option>
            </select>
          </div>

          {loading ? (
            <div className="empty-state">Loading interviews...</div>
          ) : error ? (
            <div className="empty-state">{error}</div>
          ) : filteredInterviews.length === 0 ? (
            <div className="interview-empty">
              <CalendarDays size={38} />
              <h3>No interviews found</h3>
              <p>
                Schedule an interview to start organizing your preparation.
              </p>
              <button
                className="primary-button"
                onClick={() => {
                  setEditingInterview(undefined);
                  setShowForm(true);
                }}
              >
                <Plus size={17} /> Schedule interview
              </button>
            </div>
          ) : (
            <div className="interview-list">
              {filteredInterviews.map(interview => (
                <article className="interview-card" key={interview.id}>
                  <div className="interview-date">
                    <strong>
                      {new Date(interview.interviewDateTime).getDate()}
                    </strong>
                    <span>
                      {new Date(interview.interviewDateTime)
                        .toLocaleDateString("en-IN", { month: "short" })}
                    </span>
                  </div>

                  <div className="interview-details">
                    <h3>{interview.interviewRound}</h3>
                    <strong>{interview.companyName}</strong>
                    <p>{interview.jobTitle}</p>

                    <div className="interview-meta">
                      <span>
                        <Clock size={14} />
                        {formatTime(interview.interviewDateTime)}
                      </span>

                      <span>
                        <CalendarDays size={14} />
                        {formatDate(interview.interviewDateTime)}
                      </span>

                      {interview.location && (
                        <span>
                          <MapPin size={14} />
                          {interview.location}
                        </span>
                      )}

                      <span className="interview-type">
                        {interview.interviewType}
                      </span>
                    </div>

                    {interview.notes && (
                      <p className="interview-notes">{interview.notes}</p>
                    )}
                  </div>

                  <div className="interview-actions">
                    {interview.meetingUrl && (
                      <a
                        href={interview.meetingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="meeting-link"
                      >
                        <Video size={15} /> Join
                      </a>
                    )}

                    <button
                      title="Edit interview"
                      onClick={() => {
                        setEditingInterview(interview);
                        setShowForm(true);
                      }}
                    >
                      <Pencil size={15} />
                    </button>

                    <button
                      title="Delete interview"
                      className="delete-action"
                      onClick={() => handleDelete(interview)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      {showForm && (
        <InterviewForm
          interview={editingInterview}
          onClose={() => setShowForm(false)}
          onSaved={loadInterviews}
        />
      )}
    </div>
  );
}
