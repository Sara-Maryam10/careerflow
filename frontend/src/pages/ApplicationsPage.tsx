
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Search,
  Plus,
  Pencil,
  Trash2,
} from "lucide-react";

import api from "../services/api";
import { logout } from "../services/authService";
import { ApplicationForm } from "../components/ApplicationForm";

interface Application {
  id: string;
  companyName: string;
  jobTitle: string;
  jobDescription?: string | null;
  location: string | null;
  applicationDate: string;
  employmentType: string | null;
  workArrangement?: string | null;
  jobUrl?: string | null;
  salaryExpectation?: number | null;
  notes?: string | null;
  status: string;
}

interface PageResponse {
  content: Application[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export function ApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingApplication, setEditingApplication] =
    useState<Application | undefined>();

  useEffect(() => {
    const timer = setTimeout(() => {
      loadApplications();
    }, 300);

    return () => clearTimeout(timer);
  }, [search, status, page]);

  async function loadApplications() {
    setLoading(true);
    setError("");

    try {
      const response = await api.get<PageResponse>("/applications", {
        params: {
          page,
          size: 10,
          sortBy: "applicationDate",
          direction: "DESC",
          ...(search.trim() ? { search: search.trim() } : {}),
          ...(status ? { status } : {}),
        },
      });

      setApplications(response.data.content);
      setTotalPages(response.data.totalPages);
      setTotalElements(response.data.totalElements);
    } catch {
      setError("Unable to load applications. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleSearch(value: string) {
    setSearch(value);
    setPage(0);
  }

  function handleStatus(value: string) {
    setStatus(value);
    setPage(0);
  }

  async function handleDelete(application: Application) {
    const confirmed = window.confirm(
      `Delete the application for ${application.companyName}?`
    );

    if (!confirmed) return;

    try {
      await api.delete(`/applications/${application.id}`);

      if (applications.length === 1 && page > 0) {
        setPage(current => current - 1);
      } else {
        loadApplications();
      }
    } catch {
      setError("Unable to delete application.");
    }
  }

  function handleLogout() {
    logout();
    window.location.href = "/login";
  }

  function openCreateForm() {
    setEditingApplication(undefined);
    setShowForm(true);
  }

  function openEditForm(application: Application) {
    setEditingApplication(application);
    setShowForm(true);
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

        <Link className="sidebar-link active" to="/applications">
          <BriefcaseBusiness size={18} />
          Applications
        </Link>

        <Link className="sidebar-link" to="/interviews">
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
            <h1>Applications</h1>
            <p>Manage and track your job applications.</p>
          </div>

          <button
            className="primary-button application-add-button"
            onClick={openCreateForm}
          >
            <Plus size={18} />
            Add application
          </button>
        </header>

        <section className="dashboard-card">
          <div className="application-toolbar">
            <div className="application-search">
              <Search size={18} />
              <input
                placeholder="Search company or job title..."
                value={search}
                onChange={e => handleSearch(e.target.value)}
              />
            </div>

            <select
              className="application-filter"
              value={status}
              onChange={e => handleStatus(e.target.value)}
            >
              <option value="">All statuses</option>
              <option value="APPLIED">Applied</option>
              <option value="SCREENING">Screening</option>
              <option value="INTERVIEW">Interview</option>
              <option value="OFFER">Offer</option>
              <option value="REJECTED">Rejected</option>
              <option value="WITHDRAWN">Withdrawn</option>
            </select>
          </div>

          <div className="application-results">
            {totalElements} applications found
          </div>

          {loading ? (
            <div className="empty-state">
              Loading applications...
            </div>
          ) : error ? (
            <div className="empty-state">
              {error}
            </div>
          ) : applications.length === 0 ? (
            <div className="empty-state">
              No applications found. Try changing your search or filters.
            </div>
          ) : (
            <div className="table-scroll">
              <table className="applications-table">
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Position</th>
                    <th>Location</th>
                    <th>Applied date</th>
                    <th>Employment</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {applications.map(application => (
                    <tr key={application.id}>
                      <td>
                        <strong>{application.companyName}</strong>
                      </td>

                      <td>{application.jobTitle}</td>

                      <td>{application.location || "—"}</td>

                      <td>{application.applicationDate}</td>

                      <td>
                        {application.employmentType?.replace("_", " ") || "—"}
                      </td>

                      <td>
                        <span
                          className={`status-badge ${application.status.toLowerCase()}`}
                        >
                          {application.status}
                        </span>
                      </td>

                      <td>
                        <div className="table-actions">
                          <button
                            title="Edit application"
                            onClick={() => openEditForm(application)}
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            title="Delete application"
                            className="delete-action"
                            onClick={() => handleDelete(application)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="pagination">
            <button
              disabled={page === 0 || loading}
              onClick={() => setPage(current => current - 1)}
            >
              Previous
            </button>

            <span>
              Page {totalPages === 0 ? 0 : page + 1} of {totalPages}
            </span>

            <button
              disabled={page + 1 >= totalPages || loading}
              onClick={() => setPage(current => current + 1)}
            >
              Next
            </button>
          </div>
        </section>
      </main>

      {showForm && (
        <ApplicationForm
          application={editingApplication}
          onClose={() => setShowForm(false)}
          onSaved={loadApplications}
        />
      )}
    </div>
  );
}
