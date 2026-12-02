"use client";

import Link from "next/link";
import { useState } from "react";
import { HeartPulse, Menu, UserRound, X } from "lucide-react";
import { getDefaultDashboardRoute, type UserRole } from "@/lib/axios/authUtils";

interface SiteHeaderProps {
  user?: {
    name?: string;
    role?: UserRole;
  } | null;
}

const navItems = [
  { label: "Home", href: "/" },
  { label: "Find a Doctor", href: "/consultation/doctor" },
  { label: "Services", href: "/#services" },
  { label: "About", href: "/#about" },
];

export default function SiteHeader({ user }: SiteHeaderProps) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl">
      <div className="bg-[#075985] text-white">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between px-4 text-xs sm:px-6 lg:px-8">
          <p className="truncate">Trusted care, available when you need it.</p>
          <a className="font-semibold hover:text-cyan-100" href="tel:+8801800000000">
            Emergency: +880 1800-000000
          </a>
        </div>
      </div>

      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
          <span className="grid size-10 place-items-center rounded-xl bg-[#087ea4] text-white shadow-sm">
            <HeartPulse className="size-5" />
          </span>
          <span>
            <span className="block text-lg font-bold leading-none text-slate-950">Sevron</span>
            <span className="mt-1 block text-[10px] font-bold tracking-[0.24em] text-[#087ea4]">
              HEALTHCARE
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary navigation">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="text-sm font-semibold text-slate-600 transition-colors hover:text-[#087ea4]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            <Link
              href={getDefaultDashboardRoute(user.role ?? "PATIENT")}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#087ea4] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#076786]"
            >
              <UserRound className="size-4" />
              {user.name?.split(" ")[0] ?? "Dashboard"}
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex h-10 items-center rounded-lg px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="inline-flex h-10 items-center rounded-lg bg-[#087ea4] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#076786]"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="grid size-10 place-items-center rounded-lg border border-slate-200 text-slate-700 lg:hidden"
          aria-expanded={open}
          aria-label="Toggle navigation"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col gap-1" aria-label="Mobile navigation">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="rounded-lg px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href={user ? getDefaultDashboardRoute(user.role ?? "PATIENT") : "/login"}
              className="mt-2 inline-flex h-11 items-center justify-center rounded-lg bg-[#087ea4] px-4 text-sm font-semibold text-white"
              onClick={() => setOpen(false)}
            >
              {user ? "My Dashboard" : "Log in"}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
