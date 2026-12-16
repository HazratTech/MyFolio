"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
    LayoutDashboard,
    Target,
    FolderKanban,
    MessageSquare,
    LogOut,
    User,
    Menu,
    FileText,
    Image as ImageIcon,
    Globe,
    Receipt,
    ArrowRightLeft,
    Users,
    FileArchive,
    DollarSign,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const [adminEmail, setAdminEmail] = useState("hazratummar9@gmail.com");

    useEffect(() => {
        if (pathname !== "/admin/login") {
            fetch("/api/auth/me")
                .then(res => res.json())
                .then(data => {
                    if (data.email) {
                        setAdminEmail(data.email);
                    }
                })
                .catch(() => {});
        }
    }, [pathname]);

    if (pathname === "/admin/login") {
        return <>{children}</>;
    }

    const handleLogout = async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        router.push("/admin/login");
    };

    const navGroups = [
        {
            label: "Overview",
            items: [
                { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
            ],
        },
        {
            label: "Finance & Billing",
            items: [
                { name: "Billing Overview", href: "/admin/billing", icon: Receipt },
                { name: "Invoices", href: "/admin/billing?tab=invoices", icon: FileText },
                { name: "UTR Reconciliation", href: "/admin/billing?tab=reconciliation", icon: ArrowRightLeft },
                { name: "Billing Clients", href: "/admin/billing?tab=clients", icon: Users },
                { name: "CA Tax Pack", href: "/admin/billing?tab=reports", icon: FileArchive },
            ],
        },
        {
            label: "Client Acquisition",
            items: [
                { name: "Live Signals", href: "/admin/leads", icon: Target },
            ],
        },
        {
            label: "Portfolio & Brand",
            items: [
                { name: "Services & Pricing", href: "/admin/services", icon: DollarSign },
                { name: "Projects", href: "/admin/projects", icon: FolderKanban },
                { name: "Media", href: "/admin/media", icon: ImageIcon },
                { name: "Testimonials", href: "/admin/testimonials", icon: MessageSquare },
                { name: "Socials", href: "/admin/socials", icon: User },
                { name: "View Live Site", href: "/", icon: Globe },
            ],
        },
    ];

    const SidebarContent = () => (
        <div className="flex flex-col h-full bg-white text-slate-900">
            <div className="px-5 py-5 border-b border-slate-200/80 flex items-center justify-between">
                <div>
                    <Link href="/" className="inline-flex items-center gap-2 text-xl font-bold font-heading tracking-tight text-slate-950">
                        <Image src="/icon.png" alt="Neatline Logo" width={22} height={22} className="w-5 h-5 object-contain" />
                        <span>
                            Neat<span className="text-blue-600">line</span>
                        </span>
                    </Link>
                    <p className="text-[11px] text-slate-500 mt-0.5 font-medium">Operations &amp; Finance OS</p>
                </div>
                <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                    Admin
                </span>
            </div>

            <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
                {navGroups.map((group) => (
                    <div key={group.label}>
                        <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                            {group.label}
                        </p>
                        <div className="space-y-0.5">
                            {group.items.map((item) => {
                                const baseHref = item.href.split("?")[0];
                                const isActive =
                                    baseHref === "/admin/billing"
                                        ? pathname === "/admin/billing" && item.href === "/admin/billing"
                                        : pathname === baseHref || (baseHref !== "/admin" && baseHref !== "/" && pathname.startsWith(baseHref));
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        target={item.href === "/" ? "_blank" : undefined}
                                        rel={item.href === "/" ? "noopener noreferrer" : undefined}
                                        onClick={() => setIsMobileOpen(false)}
                                        className={`flex items-center gap-2.5 px-3 py-2 rounded-lg transition-all duration-150 text-[13px] font-medium ${isActive
                                            ? "bg-slate-950 text-white shadow-xs"
                                            : "text-slate-600 hover:bg-slate-100/90 hover:text-slate-950"
                                            }`}
                                    >
                                        <item.icon className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : "text-slate-400"}`} />
                                        <span className="truncate">{item.name}</span>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            <div className="p-3 border-t border-slate-200/80">
                <div className="flex items-center gap-2.5 px-3 py-2 mb-2 rounded-lg bg-slate-50 border border-slate-200/80">
                    <div className="w-7 h-7 rounded-full bg-[#080e1a] flex items-center justify-center overflow-hidden shrink-0">
                        <Image src="/logo-brand.png" alt="Neatline Avatar" width={28} height={28} className="w-7 h-7 object-cover" />
                    </div>
                    <div className="overflow-hidden">
                        <p className="text-xs font-semibold text-slate-900 truncate">Admin</p>
                        <p className="text-[11px] text-slate-500 truncate font-mono">{adminEmail}</p>
                    </div>
                </div>
                <Button
                    variant="ghost"
                    className="w-full justify-start text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 h-8 rounded-lg px-3"
                    onClick={handleLogout}
                >
                    <LogOut className="w-3.5 h-3.5 mr-2" />
                    Logout
                </Button>
            </div>
        </div>
    );

    return (
        <div className="flex h-screen bg-slate-50 overflow-hidden text-slate-900">
            {/* Mobile Header & Sidebar */}
            <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 p-4 flex items-center justify-between">
                <Link href="/" className="inline-flex items-center gap-2 text-xl font-bold font-heading tracking-tighter text-slate-950">
                    <Image src="/icon.png" alt="Neatline Logo" width={22} height={22} className="w-5 h-5 object-contain" />
                    <span>
                        Neat<span className="text-blue-600">line</span>
                    </span>
                </Link>
                <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
                    <SheetTrigger asChild>
                        <Button variant="ghost" size="icon" aria-label="Open sidebar menu">
                            <Menu className="w-5 h-5 text-slate-700" />
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="p-0 w-72 bg-white border-r border-slate-200">
                        <SidebarContent />
                    </SheetContent>
                </Sheet>
            </div>

            {/* Desktop Sidebar */}
            <aside className="hidden md:flex w-64 border-r border-slate-200 bg-white flex-col shrink-0">
                <SidebarContent />
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 overflow-y-auto bg-slate-50 p-6 md:p-8 pt-20 md:pt-8 text-slate-900">
                <div className="max-w-6xl mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
}
