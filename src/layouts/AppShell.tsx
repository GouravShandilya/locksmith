import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { RiLogoutBoxRLine, RiMenuLine, RiMoonLine, RiSunLine } from "@remixicon/react";
import { navByRole } from "@/app/nav";
import { Avatar } from "@/components/ui/Avatar";
import { Logo } from "@/components/Logo";
import { cn } from "@/lib/cn";
import { useAuth } from "@/stores/auth";
import { useTheme } from "@/stores/theme";

export default function AppShell() {
  const user = useAuth((s) => s.user)!;
  const signOut = useAuth((s) => s.signOut);
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const items = navByRole[user.role];

  const handleSignOut = () => {
    signOut();
    navigate("/login");
  };

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[248px_1fr]">
      {open && (
        <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setOpen(false)} />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-62 flex-col border-r border-line bg-surface px-3 py-4 transition-transform lg:sticky lg:top-0 lg:h-screen lg:w-auto lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="px-3 pb-6 pt-1">
          <Logo />
        </div>
        <nav className="flex-1 space-y-1">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition",
                  isActive
                    ? "bg-accent-soft text-accent"
                    : "text-muted hover:bg-surface-2 hover:text-fg",
                )
              }
            >
              {item.icon}
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-line pt-3">
          <div className="flex items-center gap-3 px-2 py-2">
            <Avatar name={user.name} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium">{user.name}</div>
              <div className="text-xs capitalize text-muted">{user.role}</div>
            </div>
          </div>
          <div className="mt-1 flex gap-1">
            <button
              onClick={toggle}
              aria-label="Toggle theme"
              className="flex flex-1 cursor-pointer items-center justify-center rounded-lg py-2 text-muted transition hover:bg-surface-2 hover:text-fg"
            >
              {theme === "dark" ? <RiSunLine size={18} /> : <RiMoonLine size={18} />}
            </button>
            <button
              onClick={handleSignOut}
              aria-label="Sign out"
              className="flex flex-1 cursor-pointer items-center justify-center rounded-lg py-2 text-muted transition hover:bg-danger-soft hover:text-danger"
            >
              <RiLogoutBoxRLine size={18} />
            </button>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-line bg-bg/80 px-4 backdrop-blur lg:hidden">
          <button
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            className="cursor-pointer rounded-md p-1.5 text-muted hover:bg-surface-2"
          >
            <RiMenuLine size={20} />
          </button>
          <Logo />
        </header>
        <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
