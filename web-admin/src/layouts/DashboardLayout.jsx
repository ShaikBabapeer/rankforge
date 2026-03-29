export default function DashboardLayout({ title, subtitle, children }) {
  return (
    <div className="shell">
      <aside className="sidebar">
        <div>
          <p className="logo-mark">RankForge</p>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
        <nav className="nav-list">
          <a href="#overview">Overview</a>
          <a href="#students">Students</a>
          <a href="#subjects">Subjects</a>
          <a href="#tests">Tests</a>
        </nav>
      </aside>
      <main className="content">{children}</main>
    </div>
  );
}

