import { useAuth } from "@/context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { LogOut, User, BookOpen, LayoutDashboard, Menu, X } from "lucide-react";
import { useState } from "react";

export default function Header() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-xl">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-primary">
            <BookOpen className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-lg font-bold tracking-tight text-foreground">
            Parakh<span className="text-gradient-primary"></span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {isAuthenticated && user ? (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link to={user.role === "admin" ? "/admin" : "/dashboard"}>
                  <LayoutDashboard className="mr-1.5 h-4 w-4" />
                  Dashboard
                </Link>
              </Button>
              <div className="mx-2 h-5 w-px bg-border" />
              <div className="flex items-center gap-2 rounded-lg bg-secondary px-3 py-1.5 text-sm">
                <User className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="font-medium">{user.fullName}</span>
              </div>
              <Button variant="ghost" size="icon" onClick={handleLogout} className="text-muted-foreground">
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <Button size="sm" asChild className="bg-gradient-primary text-primary-foreground hover:opacity-90">
              <Link to="/login">Sign In</Link>
            </Button>
          )}
        </nav>

        {/* Mobile toggle */}
        <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <div className="border-t border-border bg-card p-4 md:hidden">
          {isAuthenticated && user ? (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 rounded-lg bg-secondary px-3 py-2 text-sm">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">{user.fullName}</span>
              </div>
              <Button variant="ghost" size="sm" asChild onClick={() => setMobileOpen(false)}>
                <Link to={user.role === "admin" ? "/admin" : "/dashboard"}>Dashboard</Link>
              </Button>
              <Button variant="ghost" size="sm" onClick={handleLogout}>Sign Out</Button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <Button size="sm" asChild onClick={() => setMobileOpen(false)} className="bg-gradient-primary text-primary-foreground">
                <Link to="/login">Sign In</Link>
              </Button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
