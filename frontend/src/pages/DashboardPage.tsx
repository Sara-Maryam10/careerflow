
import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Clock3,
  LogOut,
  TrendingUp,
} from "lucide-react";
import { logout } from "../services/authService";
import api from "../services/api";

interface DashboardData {
  totalApplications: number;
  applicationsByStatus: Record<string, number>;
  upcomingInterviews: number;
  monthlyApplications: {
    year: number;
    month: number;
    label: string;
    count: number;
  }[];
  recentApplications: {
    id: string;
    companyName: string;
    jobTitle: string;
    applicationDate: string;
    status: string;
  }[];
}

export function DashboardPage() {
  const navigate = useNavigate();

  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get<DashboardData>("/dashboard/summary")
      .then((response) => setData(response.data))
      .catch(() => setError("Unable to load dashboard data."));
  }, []);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  if (error) {
    return <div className="dashboard-loading">{error}</div>;
  }

  if (!data) {
    return (
      <div className="dashboard-loading">
        Loading your dashboard...
      </div>
    );
  }

  const statuses = [
    ["Applied", data.applicationsByStatus.APPLIED ?? 0],
    ["Screening", data.applicationsByStatus.SCREENING ?? 0],
    ["Interview", data.applicationsByStatus.INTERVIEW ?? 0],
    ["Offers", data.applicationsByStatus.OFFER ?? 0],
    ["Rejected", data.applicationsByStatus.REJECTED ?? 0],
  ] as const;

  const maxMonthly = Math.max(
    ...data.monthlyApplications.map((item) => item.count),
    1
  );

  const user = JSON.parse(
    localStorage.getItem("careerflow_user") || "{}"
  );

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

        <NavLink
          to="/dashboard"
          end
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <TrendingUp size={18} />
          Dashboard
        </NavLink>

        <NavLink
          to="/applications"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <BriefcaseBusiness size={18} />
          Applications
        </NavLink>

        <NavLink
          to="/interviews"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <CalendarDays size={18} />
          Interviews
        </NavLink>

        <div className="sidebar-bottom">
          <div className="user-profile">
            <div className="user-avatar">
              {(user.name || "U").charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{user.name || "User"}</strong>
              <small>{user.email}</small>
            </div>
          </div>

          <button
            className="logout-button"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            Sign out
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1>Dashboard</h1>
            <p>
              Here's an overview of your job search activity.
            </p>
          </div>

          <span className="date-label">
            <CalendarDays size={16} />
            {new Date().toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </span>
        </header>

        <section className="welcome-section">
          <div>
            <span>CAREER OVERVIEW</span>
            <h2>
              Welcome back, {user.name?.split(" ")[0] || "there"}!
            </h2>
            <p>
              Keep moving forward. Your next opportunity is out there.
            </p>
          </div>

          <TrendingUp size={54} />
        </section>

        <section className="stats-grid">
          <StatCard
            title="Total Applications"
            value={data.totalApplications}
            icon={<BriefcaseBusiness />}
            color="purple"
          />

          <StatCard
            title="Upcoming Interviews"
            value={data.upcomingInterviews}
            icon={<CalendarDays />}
            color="blue"
          />

          <StatCard
            title="Offers Received"
            value={data.applicationsByStatus.OFFER ?? 0}
            icon={<CheckCircle2 />}
            color="green"
          />

          <StatCard
            title="In Progress"
            value={
              (data.applicationsByStatus.SCREENING ?? 0) +
              (data.applicationsByStatus.INTERVIEW ?? 0)
            }
            icon={<Clock3 />}
            color="orange"
          />
        </section>

        <section className="dashboard-content-grid">
          <div className="dashboard-card">
            <div className="card-heading">
              <div>
                <h3>Application Activity</h3>
                <p>
                  Your application activity over the last six months
                </p>
              </div>
            </div>

            <div className="chart-container">
              {data.monthlyApplications.map((item) => (
                <div
                  className="chart-column"
                  key={`${item.year}-${item.month}`}
                >
                  <strong>{item.count}</strong>

                  <div className="chart-track">
                    <div
                      className="chart-bar"
                      style={{
                        height: `${Math.max(
                          (item.count / maxMonthly) * 100,
                          item.count > 0 ? 8 : 0
                        )}%`,
                      }}
                    />
                  </div>

                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="dashboard-card">
            <h3>Application Status</h3>
            <p>Where your applications stand</p>

            <div className="status-list">
              {statuses.map(([label, count]) => (
                <div className="status-item" key={label}>
                  <span>{label}</span>
                  <strong>{count}</strong>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="dashboard-card recent-card">
          <div className="card-heading">
            <div>
              <h3>Recent Applications</h3>
              <p>Your latest job applications</p>
            </div>
          </div>

          {data.recentApplications.length === 0 ? (
            <p className="empty-state">No applications yet.</p>
          ) : (
            <div className="table-scroll">
              <table className="applications-table">
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Position</th>
                    <th>Applied Date</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {data.recentApplications.map((application) => (
                    <tr key={application.id}>
                      <td>
                        <strong>{application.companyName}</strong>
                      </td>
                      <td>{application.jobTitle}</td>
                      <td>{application.applicationDate}</td>
                      <td>
                        <span
                          className={`status-badge ${application.status.toLowerCase()}`}
                        >
                          {application.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>
        {icon}
      </div>

      <p>{title}</p>
      <h2>{value}</h2>
    </div>
  );
}
