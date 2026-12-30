import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

export function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage unavailable */
    }
  }, [key, value]);
  return [value, setValue];
}

const naira = (n) => "₦" + n.toLocaleString();
const toggle = (list, x) => (list.includes(x) ? list.filter((i) => i !== x) : [...list, x]);
const fields = (e) => {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.target));
};

function Rows({ items, action }) {
  return items.map(([title, note]) => (
    <div className="row" key={title}>
      <div><strong>{title}</strong><small>{note}</small></div>
      {action?.(title)}
    </div>
  ));
}

export function Welcome({ onDone }) {
  return (
    <div className="gate">
      <h1>Your service year, sorted.</h1>
      <p>Plan your budget, find a lodge, shop and connect with fellow corps members.</p>
      <button onClick={onDone}>Get started</button>
    </div>
  );
}

export function Auth({ onDone }) {
  const [signup, setSignup] = useState(true);
  return (
    <form className="gate" onSubmit={(e) => onDone({ name: fields(e).name })}>
      <h1>{signup ? "Create your account" : "Log in"}</h1>
      <p>Demo only: no real account is created.</p>
      <input name="name" placeholder="First name" required />
      <input type="email" placeholder="Email" required />
      <button>{signup ? "Sign up" : "Log in"}</button>
      <button type="button" className="plain" onClick={() => setSignup(!signup)}>
        {signup ? "I already have an account" : "I need an account"}
      </button>
    </form>
  );
}

const BUDGET = 50000;
function useMoney() {
  const [list, setList] = useStored("cc-money", []);
  const spent = list.reduce((sum, t) => sum + t.amount, 0);
  return { list, setList, spent };
}

function BudgetCard({ spent }) {
  return (
    <div className="card green">
      <small>Your budget</small>
      <h2>{naira(BUDGET)}</h2>
      <progress value={spent} max={BUDGET} />
      <small>{naira(spent)} spent, {naira(BUDGET - spent)} left</small>
    </div>
  );
}

const upcoming = [
  ["CDS meeting", "Today, 10:00 AM"],
  ["Clearance deadline", "Tomorrow, 4:00 PM"],
  ["Market day", "Saturday, 8:00 AM"],
];

export function Home({ user }) {
  const { spent, list } = useMoney();
  const [start] = useStored("cc-start", "");
  const day = start ? Math.min(365, Math.max(0, Math.floor((Date.now() - new Date(start)) / 864e5) + 1)) : 0;
  const hour = new Date().getHours();
  return (
    <>
      <h1>Good {hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"}, {user.name} 👋</h1>
      <p>Everything you need for your service year.</p>
      <div className="card green">
        <strong>{start ? `Day ${day} of 365` : "Service year"}</strong>
        <progress value={day} max="365" />
        <Link to="/profile">Set dates</Link>
      </div>
      <div className="grid">
        <section>
          <h3>Budget overview</h3>
          <BudgetCard spent={spent} />
          <h3>Upcoming (sample)</h3>
          <div className="card"><Rows items={upcoming} /></div>
          <h3>Recent transactions</h3>
          <div className="card">
            {list.length === 0 && <p>No expenses yet.</p>}
            {list.slice(0, 3).map((t) => (
              <div className="row" key={t.id}><span>{t.label}</span><span>-{naira(t.amount)}</span></div>
            ))}
          </div>
        </section>
        <aside>
          <h3>Quick actions</h3>
          <div className="card">
            {[["budget", "Add expense"], ["map", "Find nearby"], ["market", "Shop the market"], ["lodges", "Find a lodge"]].map(([to, label]) => (
              <Link className="row" key={to} to={`/explore/${to}`}>{label}<span>›</span></Link>
            ))}
          </div>
          <h3>Market for you (sample)</h3>
          <div className="card"><Rows items={market.slice(0, 3)} /></div>
        </aside>
      </div>
    </>
  );
}

const steps = ["Print call-up letter", "Orientation camp", "Report to your PPA", "Join a CDS group", "Monthly clearance", "Passing out parade"];

export function Journey() {
  const [done, setDone] = useStored("cc-steps", []);
  return (
    <>
      <h1>Your journey</h1>
      <p>{done.length} of {steps.length} phases done</p>
      <progress value={done.length} max={steps.length} />
      <div className="card">
        {steps.map((s) => (
          <label className="row" key={s}>
            {s}
            <input type="checkbox" checked={done.includes(s)} onChange={() => setDone(toggle(done, s))} />
          </label>
        ))}
      </div>
    </>
  );
}

const market = [
  ["Affordable groceries", "Sample vendor, from ₦2,500"],
  ["Hostel essentials", "Sample vendor, from ₦1,200"],
  ["Transport deals", "Sample vendor, save up to 15%"],
  ["Khaki tailoring", "Sample vendor, from ₦3,500"],
];
const lodges = [
  ["Sample self-contain", "Near the secretariat, ₦180,000 a year"],
  ["Sample shared room", "10 minutes from town, ₦90,000 a year"],
];
const culture = [
  ["Greetings", "Learn the local greeting and greet elders first."],
  ["Dress and customs", "Ask about local expectations before events."],
  ["Getting around", "Ask PPA colleagues what fares normally cost."],
];
const tools = { culture: "Cultural guide", budget: "Budget tracker", map: "Map", lodges: "Lodge directory", market: "Vendors" };

function Budget() {
  const { list, setList, spent } = useMoney();
  const add = (e) => {
    const { label, amount } = fields(e);
    setList([{ id: Date.now(), label, amount: Number(amount) }, ...list]);
    e.target.reset();
  };
  return (
    <>
      <BudgetCard spent={spent} />
      <form onSubmit={add}>
        <input name="label" placeholder="What did you buy?" required />
        <input name="amount" type="number" min="1" placeholder="Amount (₦)" required />
        <button>Add expense</button>
      </form>
      {list.map((t) => (
        <div className="row" key={t.id}>
          <span>{t.label}, {naira(t.amount)}</span>
          <button className="plain" onClick={() => setList(list.filter((x) => x.id !== t.id))}>Remove</button>
        </div>
      ))}
    </>
  );
}

function Listing({ items }) {
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useStored("cc-saved", []);
  const found = items.filter((i) => i.join(" ").toLowerCase().includes(query.toLowerCase()));
  return (
    <>
      <input placeholder="Search" aria-label="Search" value={query} onChange={(e) => setQuery(e.target.value)} />
      {found.length === 0 && <p>Nothing matches. Try another word.</p>}
      <Rows items={found} action={(name) => (
        <button onClick={() => setSaved(toggle(saved, name))}>{saved.includes(name) ? "Saved" : "Save"}</button>
      )} />
    </>
  );
}

function MapTool() {
  return (
    <div className="card">
      {["Markets", "Food", "Bus stops", "Hospitals", "NYSC secretariat"].map((p) => (
        <a className="row" key={p} target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/${encodeURIComponent(p + " near me")}`}>
          {p} near me<span>›</span>
        </a>
      ))}
    </div>
  );
}

export function Explore() {
  const { tool } = useParams();
  return (
    <>
      <h1>Explore</h1>
      <div className="tabs">
        {Object.entries(tools).map(([key, label]) => (
          <Link key={key} to={`/explore/${key}`} className={key === tool ? "on" : ""}>{label}</Link>
        ))}
      </div>
      {!tools[tool] && <p>Choose a tool to begin.</p>}
      {tool === "culture" && <Rows items={culture} />}
      {tool === "budget" && <Budget />}
      {tool === "map" && <MapTool />}
      {tool === "lodges" && <Listing key="l" items={lodges} />}
      {tool === "market" && <Listing key="m" items={market} />}
    </>
  );
}

export function Feed({ user }) {
  const [posts, setPosts] = useStored("cc-posts", []);
  const add = (e) => {
    const { text } = fields(e);
    if (!text.trim()) return;
    setPosts([{ id: Date.now(), by: user.name, text, liked: false }, ...posts]);
    e.target.reset();
  };
  return (
    <>
      <h1>What corpers are saying</h1>
      <form onSubmit={add}>
        <textarea name="text" placeholder="Share or ask something" required />
        <button>Post</button>
      </form>
      {posts.length === 0 && <p>No posts yet. Write the first one.</p>}
      {posts.map((p) => (
        <div className="row" key={p.id}>
          <div><strong>{p.by}</strong><small>{p.text}</small></div>
          <button className="plain" onClick={() => setPosts(posts.map((x) => (x.id === p.id ? { ...x, liked: !x.liked } : x)))}>
            {p.liked ? "♥ Liked" : "♡ Like"}
          </button>
        </div>
      ))}
    </>
  );
}

export function Community() {
  const [joined, setJoined] = useStored("cc-groups", []);
  return (
    <>
      <h1>Community</h1>
      <h3>Announcements (sample)</h3>
      <div className="card"><Rows items={upcoming} /></div>
      <h3>Groups</h3>
      <div className="card">
        <Rows
          items={[["Tech CDS", "Build and learn together"], ["Health CDS", "Outreach and awareness"], ["New in town", "Settling-in help"]]}
          action={(g) => <button onClick={() => setJoined(toggle(joined, g))}>{joined.includes(g) ? "Leave" : "Join"}</button>}
        />
      </div>
    </>
  );
}

export function Profile({ user, setUser }) {
  const [start, setStart] = useStored("cc-start", "");
  return (
    <>
      <h1>Profile and settings</h1>
      <p>Signed in as {user.name}</p>
      <label>Service start date
        <input type="date" value={start} onChange={(e) => setStart(e.target.value)} />
      </label>
      <button onClick={() => setUser(null)}>Log out</button>
    </>
  );
}
