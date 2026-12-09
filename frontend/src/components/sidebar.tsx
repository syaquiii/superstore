"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { LayoutDashboard, Settings, HelpCircle, LogOut, User } from "lucide-react";

const navItems = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 z-50 p-4">
      <div className="flex flex-col flex-grow bg-white/80 dark:bg-card/80 backdrop-blur-xl border border-white/20 dark:border-border/30 rounded-3xl shadow-2xl overflow-hidden">
        {/* Brand */}
        <div className="flex items-center gap-3 px-6 py-8">
          <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-lg shadow-emerald-200 dark:shadow-none font-black text-xl">
            SA
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tighter text-foreground leading-tight">
              SUPER<br/>STORE
            </h1>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 space-y-1">
          <p className="px-4 text-[10px] font-black uppercase tracking-widest text-muted-foreground/50 mb-4">
            Analytics
          </p>
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <div className="relative group px-1">
                  <div
                    className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all duration-300 relative z-10 ${
                      isActive
                        ? "text-emerald-700 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <item.icon className={`w-5 h-5 transition-transform duration-300 ${isActive ? "scale-110" : "group-hover:scale-110"}`} />
                    {item.label}
                    {isActive && (
                      <motion.div
                        layoutId="activeNav"
                        className="absolute left-0 w-1 h-6 bg-emerald-600 rounded-full"
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                      />
                    )}
                  </div>
                  {!isActive && (
                    <div className="absolute inset-0 bg-muted/40 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                  )}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* User */}
        <div className="p-4 mt-auto">
          <div className="bg-muted/30 rounded-2xl p-4 flex items-center gap-3 border border-border/20">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-700">
              <User className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold truncate">Syauqi</p>
              <p className="text-[10px] text-muted-foreground truncate">Analyst</p>
            </div>
            <LogOut className="w-4 h-4 text-muted-foreground hover:text-red-500 cursor-pointer transition-colors" />
          </div>
          <div className="mt-4 flex items-center justify-center gap-4 text-muted-foreground/40">
            <Settings className="w-4 h-4 cursor-pointer hover:text-foreground" />
            <HelpCircle className="w-4 h-4 cursor-pointer hover:text-foreground" />
          </div>
          <p className="text-[10px] text-center text-muted-foreground/30 mt-4 font-medium uppercase tracking-widest">
            UAS KBA 2025
          </p>
        </div>
      </div>
    </aside>
  );
}
