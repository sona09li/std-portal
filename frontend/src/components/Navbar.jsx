import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";

export default function Navbar() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <header className="topbar">
      <Link className="brand" to="/">
        <span className="brand-mark">C</span>
        <span>CampusDesk</span>
      </Link>
      <div className="topbar-right">
        <span className="workspace-label">Student workspace</span>
        <button className="button button-quiet" onClick={handleLogout}>
          Log out <span aria-hidden="true">↗</span>
        </button>
      </div>
    </header>
  );
}
