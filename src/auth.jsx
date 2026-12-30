import { useEffect, useState } from "react";
import "./auth.css";

const states = "Abia,Adamawa,Akwa Ibom,Anambra,Bauchi,Bayelsa,Benue,Borno,Cross River,Delta,Ebonyi,Edo,Ekiti,Enugu,FCT,Gombe,Imo,Jigawa,Kaduna,Kano,Katsina,Kebbi,Kogi,Kwara,Lagos,Nasarawa,Niger,Ogun,Ondo,Osun,Oyo,Plateau,Rivers,Sokoto,Taraba,Yobe,Zamfara".split(",");

const slides = [
  ["Find your footing in a new state.", "CorperCompass guides you from your call-up letter to settling into your new community.", "Continue"],
  ["Find trusted vendors near your camp.", "Verified food vendors, lodges and transport providers, all in one place, all near you.", "Next"],
  ["Connect with corpers in your zone.", "Share tips, find housing leads and build your network with corpers in your deployment zone.", "Create account"],
];

// Shows nothing until the image exists in /public.
const Art = ({ src, className }) => (
  <img src={src} alt="" className={className} onError={(e) => (e.target.style.display = "none")} />
);

const Field = ({ label, children }) => (
  <label>{label}{children}</label>
);

const StateSelect = ({ name, value }) => (
  <select name={name} defaultValue={value || ""} required>
    <option value="" disabled>Select state</option>
    {states.map((s) => <option key={s}>{s}</option>)}
  </select>
);

export default function Gate({ seen, onDone }) {
  const [screen, setScreen] = useState(seen ? "login" : "splash");
  const [slide, setSlide] = useState(0);
  const [data, setData] = useState({});
  const [password, setPassword] = useState("");
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (screen !== "splash") return;
    const t = setTimeout(() => setScreen("intro"), 1800);
    return () => clearTimeout(t);
  }, [screen]);

  const go = (next) => { setError(""); setScreen(next); };
  const read = (e) => { e.preventDefault(); return Object.fromEntries(new FormData(e.target)); };
  const finish = () => onDone({ name: data.name.split(" ")[0], state: data.state });
  const Back = ({ to, step }) => (
    <div className="top">
      <button type="button" className="back" aria-label="Back" onClick={() => go(to)}>←</button>
      {step && <span className="pill">Step {step} of 3</span>}
    </div>
  );

  let view;
  if (screen === "splash")
    view = (
      <div className="splash">
        <Art src="/logo-white.png" className="logo" />
        <h1>CorperCompass</h1>
        <p>Your guide to a new state</p>
      </div>
    );

  if (screen === "intro") {
    const [title, text, cta] = slides[slide];
    const last = slide === 2;
    view = (
      <div className="center">
        <Art src={`/onboarding-${slide + 1}.png`} className="hero" />
        <div className="dots">{slides.map((s, i) => <i key={s[0]} className={i === slide ? "on" : ""} />)}</div>
        <h2>{title}</h2>
        <p>{text}</p>
        <button onClick={() => (last ? go("who") : setSlide(slide + 1))}>{cta}</button>
        <button className="outline" onClick={() => (slide === 1 ? go("who") : go("login"))}>
          {slide === 0 ? "I already have an account" : slide === 1 ? "Skip" : "Log in"}
        </button>
      </div>
    );
  }

  if (screen === "who")
    view = (
      <>
        <Back to="intro" />
        <h2>Who are you?</h2>
        <p>This helps us personalise your experience.</p>
        <button className="choice" onClick={() => go("account")}>
          <b>Corps member</b>Find resources, connect with peers and navigate your service year.
        </button>
        <button className="choice" onClick={() => setError("Vendor signup is done on our website, which is not linked yet.")}>
          <b>Vendor or business</b>Reach corps members with your products and services.
        </button>
      </>
    );

  if (screen === "account") {
    const strength = [password.length >= 8, /\d/.test(password), /[^A-Za-z0-9]/.test(password)].filter(Boolean).length;
    view = (
      <form onSubmit={(e) => {
        const f = read(e);
        if (f.password !== f.confirm) return setError("Passwords do not match.");
        setData({ ...data, name: f.name.trim(), email: f.email });
        go("nysc");
      }}>
        <Back to="who" step={1} />
        <h2>Create your account</h2>
        <p>Let’s get you set up in under 2 minutes.</p>
        <Field label="Full name"><input name="name" defaultValue={data.name} placeholder="e.g. Adaeze Okonkwo" pattern=".*\S.*" required /></Field>
        <Field label="Email address"><input name="email" type="email" defaultValue={data.email} placeholder="e.g. adaeze@email.com" required /></Field>
        <Field label="Password"><input name="password" type="password" minLength="8" placeholder="Minimum 8 characters" value={password} onChange={(e) => setPassword(e.target.value)} required /></Field>
        <div className="meter">{[0, 1, 2].map((i) => <i key={i} className={i < strength ? "on" : ""} />)}</div>
        <Field label="Confirm password"><input name="confirm" type="password" placeholder="Minimum 8 characters" required /></Field>
        <p>By continuing, you agree to our Terms and Privacy Policy.</p>
        <button>Continue</button>
      </form>
    );
  }

  if (screen === "nysc")
    view = (
      <form onSubmit={(e) => { setData({ ...data, ...read(e) }); go("upload"); }}>
        <Back to="account" step={2} />
        <h2>Your NYSC details</h2>
        <p>This links you to your deployment zone and community.</p>
        <Field label="NYSC call-up number"><input name="callup" defaultValue={data.callup} placeholder="e.g. KG/24A/1234" required /></Field>
        <Field label="State of origin"><StateSelect name="origin" value={data.origin} /></Field>
        <Field label="Deployment state"><StateSelect name="state" value={data.state} /></Field>
        <Field label="Camp name"><input name="camp" defaultValue={data.camp} placeholder="e.g. NYSC Orientation Camp" required /></Field>
        <p className="note">Your deployment state determines your zone. Accurate details connect you with the right corper community.</p>
        <button>Continue</button>
      </form>
    );

  if (screen === "upload")
    view = (
      <>
        <Back to="nysc" step={3} />
        <h2>Upload your call-up letter</h2>
        <p>This verifies your NYSC status. Accepted formats: JPG, PNG, PDF.</p>
        <label className="drop">
          {file ? file.name : "Tap to upload your call-up letter (max 5MB)"}
          <input type="file" accept=".jpg,.jpeg,.png,.pdf" hidden onChange={(e) => {
            const f = e.target.files[0];
            const ok = f && f.size <= 5 * 1024 * 1024;
            setFile(ok ? f : null);
            setError(f && !ok ? "That file is over 5MB. Choose a smaller one." : "");
          }} />
        </label>
        <details><summary>Why do we need this?</summary><p>It confirms you are a serving corps member.</p></details>
        <button onClick={() => (file ? go("pending") : setError("Choose a file first, or skip for now."))}>Submit and continue</button>
        <button className="outline" onClick={() => go("done")}>Skip for now</button>
        <p>Some features will be limited until your NYSC status is verified.</p>
      </>
    );

  if (screen === "pending")
    view = (
      <div className="center">
        <Art src="/verifying.png" className="art" />
        <span className="pill">Under review</span>
        <h2>We’re verifying your account</h2>
        <p>We’ll check your call-up letter and notify you within 24 hours. You can still explore the app.</p>
        <ol><li className="on">Submitted</li><li className="on">Under review</li><li>Approved</li></ol>
        <button onClick={() => go("done")}>Explore the app</button>
        <button className="outline" onClick={() => go("upload")}>Resubmit document</button>
      </div>
    );

  if (screen === "done")
    view = (
      <div className="center">
        <Art src="/all-set.png" className="art" />
        <h2>🎉 You’re all set!</h2>
        <p>Your profile is ready to help you navigate your service year with ease.</p>
        <span className="pill">📍 {data.state} Zone</span>
        <button onClick={finish}>Explore your dashboard →</button>
      </div>
    );

  if (screen === "login")
    view = (
      <form onSubmit={(e) => onDone({ name: read(e).email.split("@")[0] })}>
        <div className="center">
          <Art src="/logo.png" className="logo" />
          <h2>Welcome back</h2>
          <p>Log in to your account</p>
        </div>
        <Field label="Email address"><input name="email" type="email" placeholder="Enter your email" required /></Field>
        <Field label="Password"><input type="password" placeholder="Enter your password" required /></Field>
        <button type="button" className="link" onClick={() => setError("Password reset needs a backend, which is not set up yet.")}>Forgot password?</button>
        <button>Continue</button>
        <button type="button" className="outline" onClick={() => setError("Vendor login is not available yet.")}>Log in as vendor</button>
        <button type="button" className="link" onClick={() => go("who")}>Don’t have an account? Sign up</button>
      </form>
    );

  return (
    <div className="au">
      {view}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}
