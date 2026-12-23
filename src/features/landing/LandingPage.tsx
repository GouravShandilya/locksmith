import { Link } from "react-router-dom";
import {
  RiBarChartBoxLine,
  RiFlashlightLine,
  RiKey2Line,
  RiMoonLine,
  RiShieldCheckLine,
  RiSunLine,
} from "@remixicon/react";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/Logo";
import { homeFor, useAuth } from "@/stores/auth";
import { useTheme } from "@/stores/theme";
import { LockerWallArt } from "./LockerWallArt";

const features = [
  {
    icon: <RiFlashlightLine size={20} />,
    title: "Open in a tap",
    text: "Pick a locker from the wall and watch the door status update as the request goes through.",
  },
  {
    icon: <RiKey2Line size={20} />,
    title: "One-time codes",
    text: "Generate a short-lived access code for a friend or courier without sharing your account.",
  },
  {
    icon: <RiBarChartBoxLine size={20} />,
    title: "Operator dashboards",
    text: "Occupancy, revenue and device health across every building, in one view.",
  },
  {
    icon: <RiShieldCheckLine size={20} />,
    title: "Role based access",
    text: "Customers, building managers and admins each get their own workspace.",
  },
];

export default function LandingPage() {
  const user = useAuth((s) => s.user);
  const { theme, toggle } = useTheme();

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Logo />
        <div className="flex items-center gap-2">
          <button
            onClick={toggle}
            aria-label="Toggle theme"
            className="cursor-pointer rounded-lg p-2 text-muted transition hover:bg-surface-2 hover:text-fg"
          >
            {theme === "dark" ? <RiSunLine size={18} /> : <RiMoonLine size={18} />}
          </button>
          <Link to={user ? homeFor(user.role) : "/login"}>
            <Button size="sm">{user ? "Open app" : "Sign in"}</Button>
          </Link>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-14 lg:grid-cols-[1.1fr_1fr] lg:pt-24">
        <div className="animate-fade-up">
          <span className="rounded-full border border-line bg-surface px-3 py-1 text-xs text-muted">
            Smart locker rental platform
          </span>
          <h1 className="mt-6 text-5xl font-semibold leading-[1.05] sm:text-6xl">
            Storage that opens
            <br />
            <span className="text-accent">when you do.</span>
          </h1>
          <p className="mt-5 max-w-md text-lg text-muted">
            Rent a locker in any building, open it from your phone and keep an eye on every door.
            Built for residents, managers and operators.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/login">
              <Button className="h-11 px-6">Try the demo</Button>
            </Link>
            <a href="#features">
              <Button variant="secondary" className="h-11 px-6">
                See how it works
              </Button>
            </a>
          </div>
        </div>
        <div className="animate-fade-up [animation-delay:120ms]">
          <LockerWallArt />
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl px-5 pb-24">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div key={f.title} className="rounded-2xl border border-line bg-surface p-5">
              <span className="flex size-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                {f.icon}
              </span>
              <h3 className="mt-4 font-semibold">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-line py-8 text-center text-sm text-muted">
        Locksmith &middot; a frontend project, all data is mocked in your browser
      </footer>
    </div>
  );
}
