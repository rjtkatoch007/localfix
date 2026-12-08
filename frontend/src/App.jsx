import { useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import {
    Activity,
    AlertTriangle,
    ArrowUpRight,
    CheckCircle2,
    ChevronDown,
    ClipboardList,
    LogOut,
    MapPin,
    Plus,
    RefreshCw,
    ShieldCheck,
    Users,
    X,
} from "lucide-react";
import api from "./api";
import MapView from "./components/MapView";
const STATUSES = [
    "OPEN",
    "UNDER_REVIEW",
    "IN_PROGRESS",
    "RESOLVED",
    "REOPENED",
];
const label = (s) =>
    s
        ?.replaceAll("_", " ")
        .toLowerCase()
        .replace(/\w/g, (c) => c.toUpperCase());
export default function App() {
    const [token, setToken] = useState(localStorage.getItem("localfix_token"));
    const [user, setUser] = useState(
        JSON.parse(localStorage.getItem("localfix_user") || "null"),
    );
    const [reports, setReports] = useState([]);
    const [categories, setCategories] = useState([]);
    const [stats, setStats] = useState(null);
    const [filter, setFilter] = useState("ALL");
    const [search, setSearch] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [tab, setTab] = useState("feed");
    const authHeaders = useMemo(
        () => (token ? { Authorization: `Bearer ${token}` } : {}),
        [token],
    );
    async function load() {
        try {
            const [r, c] = await Promise.all([
                api.get("/reports", {
                    params: {
                        limit: 50,
                        status: filter === "ALL" ? undefined : filter,
                        q: search || undefined,
                    },
                }),
                api.get("/categories"),
            ]);
            setReports(r.data.items);
            setCategories(c.data);
        } catch (e) {
            setError(e.response?.data?.message || "Could not load reports");
        }
        if (user?.role === "admin") {
            try {
                const s = await api.get("/admin/stats");
                setStats(s.data.data);
            } catch { }
        }
    }
    useEffect(() => {
        load();
    }, [token, filter]);
    useEffect(() => {
        if (!token) return;
        const socket = io(
            import.meta.env.VITE_SOCKET_URL ||
            window.location.origin,
            {
                auth: { token }
            }
        );
        socket.on("report:created", load);
        socket.on("report:status", load);
        return () => socket.disconnect();
    }, [token]);
    async function login(email, password) {
        setBusy(true);
        setError("");
        try {
            const { data } = await api.post("/auth/login", { email, password });
            localStorage.setItem("localfix_token", data.token);
            localStorage.setItem("localfix_user", JSON.stringify(data.user));
            setToken(data.token);
            setUser(data.user);
        } catch (e) {
            setError(e.response?.data?.message || "Login failed");
        } finally {
            setBusy(false);
        }
    }
    async function register(name, email, password) {
        setBusy(true);
        setError("");
        try {
            const { data } = await api.post("/auth/register", {
                name,
                email,
                password,
            });
            localStorage.setItem("localfix_token", data.token);
            localStorage.setItem("localfix_user", JSON.stringify(data.user));
            setToken(data.token);
            setUser(data.user);
        } catch (e) {
            setError(e.response?.data?.message || "Registration failed");
        } finally {
            setBusy(false);
        }
    }
    function logout() {
        localStorage.removeItem("localfix_token");
        localStorage.removeItem("localfix_user");
        setToken(null);
        setUser(null);
        setReports([]);
    }
    async function submitReport(form) {
        setBusy(true);
        setError("");
        try {
            const body = new FormData();
            Object.entries(form).forEach(([k, v]) => {
                if (k === "images") v.forEach((f) => body.append("images", f));
                else body.append(k, v);
            });
            await api.post("/reports", body, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            setShowForm(false);
            setNotice("Your report has been submitted.");
            await load();
        } catch (e) {
            setError(e.response?.data?.message || "Could not submit report");
        } finally {
            setBusy(false);
        }
    }
    async function vote(id) {
        try {
            await api.post(`/reports/${id}/votes`);
            await load();
        } catch (e) {
            setError(e.response?.data?.message || "Could not vote");
        }
    }
    async function updateStatus(id, status) {
        try {
            await api.patch(`/admin/reports/${id}/status`, {
                status,
                note: "Updated from admin dashboard",
            });
            setNotice(`Report moved to ${label(status)}.`);
            await load();
        } catch (e) {
            setError(e.response?.data?.message || "Status update failed");
        }
    }
    if (!token)
        return (
            <AuthScreen
                onLogin={login}
                onRegister={register}
                busy={busy}
                error={error}
            />
        );
    return (
        <div className="app-shell">
            <header className="topbar">
                <a className="brand" href="#">
                    <span className="brand-mark">
                        <MapPin size={20} />
                    </span>
                    localfix<span className="brand-dot">.</span>
                </a>
                <div className="top-actions">
                    <span className="user-pill">
                        {user?.name} <small>{user?.role}</small>
                    </span>
                    <button className="icon-button" onClick={logout} title="Sign out">
                        <LogOut size={18} />
                    </button>
                </div>
            </header>
            <main className="container">
                <section className="hero">
                    <div>
                        <p className="eyebrow">COMMUNITY ISSUE TRACKER</p>
                        <h1>
                            Your neighbourhood.
                            <br />
                            <em>Your voice.</em>
                        </h1>
                        <p className="hero-copy">
                            Spot something that needs fixing? Report it, bring your neighbours
                            together, and follow every step towards a solution.
                        </p>
                        <button
                            className="primary-button"
                            onClick={() => setShowForm(true)}
                        >
                            <Plus size={18} /> Report an issue
                        </button>
                    </div>
                    <div className="hero-art">
                        <div className="orbit orbit-one" />
                        <div className="orbit orbit-two" />
                        <div className="hero-pin">
                            <MapPin size={42} />
                        </div>
                        <div className="floating-note note-a">
                            <CheckCircle2 size={16} /> Issue resolved
                        </div>
                        <div className="floating-note note-b">
                            <Users size={16} /> 18 neighbours supporting
                        </div>
                    </div>
                </section>
                {notice && (
                    <div className="notice">
                        <CheckCircle2 size={17} />
                        {notice}
                        <button onClick={() => setNotice("")}>
                            <X size={15} />
                        </button>
                    </div>
                )}
                {error && (
                    <div className="error-banner">
                        <AlertTriangle size={17} />
                        {error}
                        <button onClick={() => setError("")}>
                            <X size={15} />
                        </button>
                    </div>
                )}
                {user?.role === "admin" && stats && (
                    <section className="stats-grid">
                        <Stat
                            icon={<ClipboardList />}
                            label="Total reports"
                            value={stats.total}
                        />
                        <Stat icon={<AlertTriangle />} label="Open" value={stats.open} />
                        <Stat
                            icon={<Activity />}
                            label="In progress"
                            value={stats.inProgress}
                        />
                        <Stat
                            icon={<CheckCircle2 />}
                            label="Resolved"
                            value={stats.resolved}
                        />
                    </section>
                )}
                <div className="section-heading">
                    <div>
                        <p className="eyebrow">THE COMMUNITY BOARD</p>
                        <h2>What's happening nearby</h2>
                    </div>
                    <button className="subtle-button" onClick={load}>
                        <RefreshCw size={16} /> Refresh
                    </button>
                </div>
                <div className="toolbar">
                    <div className="search-wrap">
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && load()}
                            placeholder="Search reports or streets..."
                        />
                    </div>
                    <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                        <option value="ALL">All statuses</option>
                        {STATUSES.map((s) => (
                            <option key={s} value={s}>
                                {label(s)}
                            </option>
                        ))}
                    </select>
                    <div className="view-tabs">
                        <button
                            className={tab === "feed" ? "active" : ""}
                            onClick={() => setTab("feed")}
                        >
                            List
                        </button>
                        <button
                            className={tab === "map" ? "active" : ""}
                            onClick={() => setTab("map")}
                        >
                            Map
                        </button>
                    </div>
                </div>
                {tab === "map" ? (
                    <MapView reports={reports} />
                ) : (
                    <div className="report-grid">
                        {reports.map((r) => (
                            <ReportCard
                                key={r.id}
                                report={r}
                                user={user}
                                onVote={vote}
                                onStatus={updateStatus}
                            />
                        ))}
                        {!reports.length && (
                            <div className="empty-state">
                                <MapPin size={30} />
                                <h3>No reports found</h3>
                                <p>Be the first to report an issue in your community.</p>
                            </div>
                        )}
                    </div>
                )}
                <footer>
                    <span>LOCALFIX © {new Date().getFullYear()}</span>
                    <span>Small actions. Better neighbourhoods.</span>
                </footer>
            </main>
            {showForm && (
                <ReportModal
                    categories={categories}
                    onClose={() => setShowForm(false)}
                    onSubmit={submitReport}
                    busy={busy}
                />
            )}
        </div>
    );
}
function Stat({ icon, label, value }) {
    return (
        <div className="stat-card">
            <span>{icon}</span>
            <div>
                <strong>{value ?? "—"}</strong>
                <small>{label}</small>
            </div>
        </div>
    );
}
function AuthScreen({ onLogin, onRegister, busy, error }) {
    const [mode, setMode] = useState("login");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("resident@localfix.dev");
    const [password, setPassword] = useState("Resident123!");
    return (
        <div className="auth-page">
            <div className="auth-visual">
                <a className="brand light" href="#">
                    <span className="brand-mark">
                        <MapPin />
                    </span>
                    localfix.
                </a>
                <div>
                    <p className="eyebrow">BETTER PLACES START HERE</p>
                    <h1>
                        Make your
                        <br />
                        <em>community</em>
                        <br />
                        count.
                    </h1>
                    <p>One report can start a neighbourhood-wide change.</p>
                </div>
                <span className="auth-foot">A community-powered issue tracker</span>
            </div>
            <div className="auth-panel">
                <div className="auth-card">
                    <p className="eyebrow">WELCOME TO LOCALFIX</p>
                    <h2>
                        {mode === "login" ? "Good to see you." : "Join your community."}
                    </h2>
                    <p className="muted">
                        {mode === "login"
                            ? "Sign in to follow and report local issues."
                            : "Create an account to make your neighbourhood better."}
                    </p>
                    {error && <div className="error-banner">{error}</div>}
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            mode === "login"
                                ? onLogin(email, password)
                                : onRegister(name, email, password);
                        }}
                    >
                        {mode === "register" && (
                            <label>
                                Your name
                                <input
                                    required
                                    minLength="2"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Alex Morgan"
                                />
                            </label>
                        )}
                        <label>
                            Email address
                            <input
                                required
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </label>
                        <label>
                            Password
                            <input
                                required
                                type="password"
                                minLength="8"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </label>
                        <button className="primary-button full" disabled={busy}>
                            {busy
                                ? "Please wait…"
                                : mode === "login"
                                    ? "Sign in"
                                    : "Create account"}
                            <ArrowUpRight size={17} />
                        </button>
                    </form>
                    <p className="switch-auth">
                        {mode === "login" ? "New to LocalFix?" : "Already have an account?"}{" "}
                        <button
                            onClick={() => setMode(mode === "login" ? "register" : "login")}
                        >
                            {mode === "login" ? "Create an account" : "Sign in"}
                        </button>
                    </p>
                    <p className="demo-hint">
                        Demo resident: resident@localfix.dev / Resident123!
                    </p>
                </div>
            </div>
        </div>
    );
}
function ReportCard({ report, user, onVote, onStatus }) {
    const count = report.votes?.length ?? report.priority ?? 0;
    return (
        <article className="report-card">
            <div className="report-image">
                {report.images?.[0]?.url ? (
                    <img
                        src={
                            report.images[0].url.startsWith("http")
                                ? report.images[0].url
                                : `http://localhost:3000${report.images[0].url}`
                        }
                        alt="Issue evidence"
                    />
                ) : (
                    <div className="image-placeholder">
                        <MapPin size={30} />
                        <span>COMMUNITY REPORT</span>
                    </div>
                )}
                <span className={`status status-${report.status.toLowerCase()}`}>
                    {label(report.status)}
                </span>
            </div>
            <div className="report-content">
                <div className="report-meta">
                    <span>{report.category?.name || "Community issue"}</span>
                    <span>{new Date(report.createdAt).toLocaleDateString()}</span>
                </div>
                <h3>{report.title}</h3>
                <p>{report.description}</p>
                <div className="report-location">
                    <MapPin size={14} />
                    {report.address ||
                        `${Number(report.latitude).toFixed(4)}, ${Number(report.longitude).toFixed(4)}`}
                </div>
                <div className="report-bottom">
                    <span className="reporter">
                        By {report.reporter?.name || "Resident"}
                    </span>
                    <button className="vote-button" onClick={() => onVote(report.id)}>
                        <ArrowUpRight size={15} />
                        {count} support
                    </button>
                </div>
                {user?.role === "admin" && (
                    <div className="admin-status">
                        <select
                            value={report.status}
                            onChange={(e) => onStatus(report.id, e.target.value)}
                        >
                            {STATUSES.map((s) => (
                                <option key={s} value={s}>
                                    {label(s)}
                                </option>
                            ))}
                        </select>
                        <ShieldCheck size={15} />
                    </div>
                )}
            </div>
        </article>
    );
}
function ReportModal({ categories, onClose, onSubmit, busy }) {
    const [form, setForm] = useState({
        title: "",
        description: "",
        categoryId: "",
        latitude: "",
        longitude: "",
        address: "",
        images: [],
    });
    const [locating, setLocating] = useState(false);
    function locate() {
        if (!navigator.geolocation) return;
        setLocating(true);
        navigator.geolocation.getCurrentPosition(
            (p) => {
                setForm((f) => ({
                    ...f,
                    latitude: p.coords.latitude,
                    longitude: p.coords.longitude,
                }));
                setLocating(false);
            },
            () => setLocating(false),
            { enableHighAccuracy: true, timeout: 10000 },
        );
    }
    return (
        <div
            className="modal-backdrop"
            onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
            <div className="modal">
                <div className="modal-head">
                    <div>
                        <p className="eyebrow">HELP YOUR COMMUNITY</p>
                        <h2>Report an issue</h2>
                    </div>
                    <button className="icon-button" onClick={onClose}>
                        <X />
                    </button>
                </div>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        onSubmit(form);
                    }}
                >
                    <label>
                        Issue title
                        <input
                            required
                            minLength="5"
                            value={form.title}
                            onChange={(e) => setForm({ ...form, title: e.target.value })}
                            placeholder="e.g. Large pothole on Market Road"
                        />
                    </label>
                    <label>
                        Category
                        <select
                            required
                            value={form.categoryId}
                            onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                        >
                            <option value="">Choose a category</option>
                            {categories.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label>
                        What happened?
                        <textarea
                            required
                            minLength="10"
                            rows="4"
                            value={form.description}
                            onChange={(e) =>
                                setForm({ ...form, description: e.target.value })
                            }
                            placeholder="Describe the issue and why it needs attention…"
                        />
                    </label>
                    <label>
                        Street / landmark
                        <input
                            value={form.address}
                            onChange={(e) => setForm({ ...form, address: e.target.value })}
                            placeholder="Near the community park"
                        />
                    </label>
                    <div className="location-row">
                        <label>
                            Latitude
                            <input
                                required
                                type="number"
                                step="any"
                                value={form.latitude}
                                onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                                placeholder="28.6139"
                            />
                        </label>
                        <label>
                            Longitude
                            <input
                                required
                                type="number"
                                step="any"
                                value={form.longitude}
                                onChange={(e) =>
                                    setForm({ ...form, longitude: e.target.value })
                                }
                                placeholder="77.2090"
                            />
                        </label>
                        <button
                            type="button"
                            className="subtle-button locate"
                            onClick={locate}
                        >
                            <MapPin size={15} />
                            {locating ? "Locating…" : "Use my location"}
                        </button>
                    </div>
                    <label>
                        Photos (up to 4)
                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            multiple
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    images: Array.from(e.target.files || []).slice(0, 4),
                                })
                            }
                        />
                    </label>
                    <div className="modal-actions">
                        <button type="button" className="subtle-button" onClick={onClose}>
                            Cancel
                        </button>
                        <button className="primary-button" disabled={busy}>
                            {busy ? "Submitting…" : "Submit report"}
                            <ArrowUpRight size={16} />
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
