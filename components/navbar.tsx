"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { ThemeToggle } from "./theme-toggle";
import { Menu, X, LayoutDashboard, FileText, LogIn, LogOut, UserPlus, Heart } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "./ui/button";

export function Navbar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);

  const isAdmin = (session?.user as any)?.role === "ADMIN";

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Apply to Join", href: "/apply", icon: FileText },
  ];

  if (isAdmin) {
    navLinks.push({ name: "Admin Dashboard", href: "/admin", icon: LayoutDashboard });
  }

  const toggleMenu = () => setIsOpen(!isOpen);

  return (
    <header className="sticky top-0 z-50 w-full glass-effect border-b border-primary/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link href="/" className="flex items-center gap-2 font-heading font-bold text-xl tracking-tight text-gradient">
              <Heart className="h-6 w-6 text-primary fill-primary animate-pulse" />
              <span>She Can Portal</span>
            </Link>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center space-x-6">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm font-medium transition-all hover:text-primary relative py-1 ${
                    isActive ? "text-primary font-semibold" : "text-muted-foreground"
                  }`}
                >
                  {link.name}
                  {isActive && (
                    <motion.div
                      layoutId="activeNavIndicator"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Auth and Theme controls */}
          <div className="hidden md:flex items-center space-x-4">
            <ThemeToggle />
            {session ? (
              <div className="flex items-center gap-3">
                <div className="flex flex-col text-right">
                  <span className="text-xs font-semibold text-foreground max-w-[120px] truncate">
                    {session.user?.name || "User"}
                  </span>
                  <span className="text-[10px] text-muted-foreground capitalize">
                    {(session.user as any)?.role?.toLowerCase() || "user"}
                  </span>
                </div>
                {session.user?.image ? (
                  <img
                    src={session.user.image}
                    alt="Profile"
                    className="h-9 w-9 rounded-full ring-2 ring-primary/40 object-cover"
                  />
                ) : (
                  <div className="h-9 w-9 rounded-full bg-gradient-rose-lavender text-white font-heading font-semibold flex items-center justify-center text-sm shadow">
                    {session.user?.name ? session.user.name[0].toUpperCase() : "U"}
                  </div>
                )}
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="p-2 text-muted-foreground hover:text-destructive transition-colors rounded-xl hover:bg-destructive/10"
                  title="Sign Out"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login">
                  <Button variant="outline" size="sm" className="h-10 rounded-xl">
                    <LogIn className="h-4 w-4 mr-2" />
                    Login
                  </Button>
                </Link>
                <Link href="/register">
                  <Button variant="primary" size="sm" className="h-10 rounded-xl">
                    <UserPlus className="h-4 w-4 mr-2" />
                    Sign Up
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Hamburger menu */}
          <div className="md:hidden flex items-center gap-3">
            <ThemeToggle />
            <button
              onClick={toggleMenu}
              className="p-2 text-foreground hover:text-primary transition-colors rounded-xl"
              aria-label="Toggle Navigation Menu"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="md:hidden glass-effect border-t border-primary/10 overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-3">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                      isActive
                        ? "bg-primary/10 text-primary font-semibold"
                        : "text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    {link.icon && <link.icon className="h-5 w-5" />}
                    <span>{link.name}</span>
                  </Link>
                );
              })}

              <hr className="border-primary/10 my-3" />

              {session ? (
                <div className="space-y-3 px-2">
                  <div className="flex items-center gap-3">
                    {session.user?.image ? (
                      <img
                        src={session.user.image}
                        alt="Profile"
                        className="h-10 w-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="h-10 w-10 rounded-full bg-gradient-rose-lavender text-white font-heading font-semibold flex items-center justify-center text-base">
                        {session.user?.name ? session.user.name[0].toUpperCase() : "U"}
                      </div>
                    )}
                    <div>
                      <div className="text-sm font-semibold text-foreground">
                        {session.user?.name}
                      </div>
                      <div className="text-xs text-muted-foreground capitalize">
                        {(session.user as any)?.role?.toLowerCase() || "user"}
                      </div>
                    </div>
                  </div>
                  <Button
                    onClick={() => {
                      setIsOpen(false);
                      signOut({ callbackUrl: "/" });
                    }}
                    variant="outline"
                    className="w-full text-destructive hover:bg-destructive/10 border-destructive/20 hover:border-destructive rounded-xl"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Sign Out
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link href="/login" onClick={() => setIsOpen(false)} className="w-full">
                    <Button variant="outline" className="w-full rounded-xl">
                      Login
                    </Button>
                  </Link>
                  <Link href="/register" onClick={() => setIsOpen(false)} className="w-full">
                    <Button variant="primary" className="w-full rounded-xl">
                      Sign Up
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
export default Navbar;
