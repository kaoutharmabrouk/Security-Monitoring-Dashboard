
function Sidebar({ activePage, onNavigate }) {
  const menuItems = [
    {
      id: "overview",
      label: "Overview",
      icon: "▦"
    },
    {
      id: "alerts",
      label: "Alerts",
      icon: "⚠"
    },
    {
      id: "logs",
      label: "Logs",
      icon: "≡"
    },
    {
      id: "attack-map",
      label: "Attack Map",
      icon: "🌍"
    },
    {
      id: "devices",
      label: "Devices",
      icon: "🖥️"
    }
  ];

  return (
    <aside className="so-sidebar">
      <div className="so-sidebar-logo">
        <h2>SECURITY</h2>
        <span>MONITORING</span>
      </div>

      <div className="so-sidebar-section">
        <p className="so-sidebar-heading">MONITORING</p>

        <nav className="so-sidebar-nav">
          {menuItems.map((item) => (
            <button
              key={item.id}
              className={`so-sidebar-link ${
                activePage === item.id ? "active" : ""
              }`}
              onClick={() => onNavigate(item.id)}
            >
              <span className="so-sidebar-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </div>

      <div className="so-sidebar-footer">
        <span className="so-sidebar-status"></span>
        <span>Simulation Mode</span>
      </div>
    </aside>
  );
}

export default Sidebar;
