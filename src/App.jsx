import { Routes, Route, NavLink, Link, Navigate } from "react-router-dom";
import { FiHome, FiFlag, FiCompass, FiMessageCircle, FiUsers } from "react-icons/fi";
import { useStored, Home, Journey, Explore, Feed, Community, Profile } from "./pages";
import Gate from "./auth";
import "./pages.css";

const links = [
  ["/", "Home", FiHome],
  ["/journey", "Journey", FiFlag],
  ["/explore", "Explore", FiCompass],
  ["/feed", "Feed", FiMessageCircle],
  ["/community", "Community", FiUsers],
];

export default function App() {
  const [user, setUser] = useStored("cc-user", null);
  const [seen, setSeen] = useStored("cc-seen", false);

  if (!user)
    return <Gate seen={seen} onDone={(u) => { setSeen(true); setUser(u); }} />;

  return (
    <>
      <header>
        <Link to="/" className="brand"><b>C</b>Corper Compass</Link>
        <nav>
          {links.map(([to, label, Icon]) => (
            <NavLink key={to} to={to} end={to === "/"}>
              <Icon />{label}
            </NavLink>
          ))}
        </nav>
        <Link to="/profile" className="avatar" aria-label="Profile and settings">
          {user.name.slice(0, 2).toUpperCase()}
        </Link>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home user={user} />} />
          <Route path="/journey" element={<Journey />} />
          <Route path="/explore/:tool?" element={<Explore />} />
          <Route path="/feed" element={<Feed user={user} />} />
          <Route path="/community" element={<Community />} />
          <Route path="/profile" element={<Profile user={user} setUser={setUser} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
