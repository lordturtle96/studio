"use client";

import { usePathname } from 'next/navigation';
import { SidebarProvider, Sidebar, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarHeader, SidebarFooter, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Wand, Gem, BookCheck } from "lucide-react";
import Link from 'next/link';

const PersonIcon = () => (
    <svg className="h-6 w-6" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
        <defs>
            <radialGradient id="energyGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" style={{stopColor: "currentColor", stopOpacity: 1}} />
                <stop offset="100%" style={{stopColor: "currentColor", stopOpacity: 0.8}} />
            </radialGradient>
        </defs>
        <rect x="46" y="40" width="8" height="45" rx="4" fill="url(#energyGrad)" />
        <path d="M25 35 Q30 30 35 35 L35 55 Q35 60 40 60 L46 55 L46 40 Q46 35 50 35 Q54 35 54 40 L54 55 L60 60 Q65 60 65 55 L65 35 Q70 30 75 35 Q75 40 70 45 L65 50 L54 50 L54 45 Q54 40 50 40 Q46 40 46 45 L46 50 L35 50 L30 45 Q25 40 25 35 Z" fill="url(#energyGrad)" />
        <path d="M35 30 Q40 25 35 20 Q30 25 35 30" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.7" />
        <path d="M65 30 Q60 25 65 20 Q70 25 65 30" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.7" />
        <path d="M50 25 Q45 20 50 15 Q55 20 50 25" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.7" />
        <ellipse cx="50" cy="85" rx="12" ry="6" fill="url(#energyGrad)" />
    </svg>
);

const ScrollIcon = () => (
    <svg className="h-6 w-6" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
        <defs>
            <linearGradient id="scrollGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" style={{stopColor:"#f4e4bc", stopOpacity:1}} />
                <stop offset="50%" style={{stopColor:"#e8dcc0", stopOpacity:1}} />
                <stop offset="100%" style={{stopColor:"#d4af37", stopOpacity:1}} />
            </linearGradient>
        </defs>
        <path d="M15 25 Q12 25 12 30 L12 70 Q12 75 15 75 L85 75 Q88 75 88 70 L88 30 Q88 25 85 25 Z" fill="url(#scrollGrad)" stroke="#b8860b" strokeWidth="2" />
        <ellipse cx="15" cy="50" rx="6" ry="25" fill="#d4af37" stroke="none"/>
        <ellipse cx="85" cy="50" rx="6" ry="25" fill="#d4af37" stroke="none"/>
        <path d="M25 35 L75 35" stroke="#8b4513" strokeWidth="2" opacity="0.8" />
        <path d="M25 42 L70 42" stroke="#8b4513" strokeWidth="2" opacity="0.8" />
        <path d="M25 49 L72 49" stroke="#8b4513" strokeWidth="2" opacity="0.8" />
        <path d="M25 56 L68 56" stroke="#8b4513" strokeWidth="2" opacity="0.8" />
        <path d="M25 63 L75 63" stroke="#8b4513" strokeWidth="2" opacity="0.8" />
        <circle cx="30" cy="35" r="1.5" fill="#8b4513" stroke="none"/>
        <path d="M65 34 L67 34 L66 36 Z" fill="#8b4513" stroke="none"/>
        <rect x="35" y="41" width="2" height="2" fill="#8b4513" stroke="none"/>
        <path d="M75 15 L82 22 Q84 24 82 26 L75 33 Q73 35 71 33 L68 30 Q66 28 68 26 L75 19" fill="#d4af37" stroke="none"/>
        <path d="M75 15 Q80 10 85 15" stroke="currentColor" strokeWidth="1.5" fill="none" opacity="0.7" />
    </svg>
);

const CityIcon = () => (
    <svg className="h-6 w-6" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
         <defs>
            <radialGradient id="cosmicGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" style={{stopColor: "#87ceeb", stopOpacity:0.3}} />
                <stop offset="70%" style={{stopColor: "#d4af37", stopOpacity:0.6}} />
                <stop offset="100%" style={{stopColor: "#8b4513", stopOpacity:1}} />
            </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="4" />
        <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.5" />
        <rect x="47" y="35" width="6" height="40" rx="3" fill="url(#cosmicGrad)" />
        <path d="M50 40 Q35 35 25 45" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M50 40 Q65 35 75 45" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M50 45 Q35 40 20 50" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M50 45 Q65 40 80 50" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="25" cy="45" r="3" fill="#90ee90" opacity="0.8" />
        <circle cx="75" cy="45" r="3" fill="#90ee90" opacity="0.8" />
        <circle cx="20" cy="50" r="3" fill="#90ee90" opacity="0.8" />
        <circle cx="80" cy="50" r="3" fill="#90ee90" opacity="0.8" />
        <path d="M50 75 Q40 80 35 85" stroke="#8b4513" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M50 75 Q60 80 65 85" stroke="#8b4513" strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="50" cy="55" r="8" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.7" />
        <circle cx="50" cy="55" r="4" fill="currentColor" opacity="0.5" />
        <path d="M90 50 Q85 45 80 50 Q85 55 90 50" fill="currentColor" />
    </svg>
);

const FeatherIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
        <path d="M20.69,6.69a1,1,0,0,0-1.41,0L13,12.59,9.71,9.29a1,1,0,0,0-1.41,0L3.59,14,3,21l7-0.59,5.29-5.29a1,1,0,0,0,0-1.41Z"/>
        <line x1="13" y1="12.59" x2="18" y2="8" />
    </svg>
);

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const navItems = [
    { href: "/character", icon: <PersonIcon />, label: "Character Concept", tooltip: "Character Concept" },
    { href: "/plot", icon: <ScrollIcon />, label: "Plot Outline", tooltip: "Plot Outline" },
    { href: "/world", icon: <CityIcon />, label: "World Building", tooltip: "World Building" },
    { href: "/refiner", icon: <BookCheck />, label: "Document Refiner", tooltip: "Document Refiner" },
    { href: "/tuner", icon: <FeatherIcon />, label: "AI Tuner", tooltip: "AI Tuner" },
  ];

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon" variant="sidebar" side="left">
        <SidebarHeader className="h-16 flex items-center justify-center p-2 group-data-[collapsible=icon]:p-0">
          <Link href="/character" className="flex items-center gap-2 group-data-[collapsible=icon]:justify-center">
            <Wand className="size-8 text-primary group-data-[collapsible=icon]:size-6 transition-all" />
            <span className="font-bold text-lg font-headline group-data-[collapsible=icon]:hidden">
              CanonForge
            </span>
          </Link>
        </SidebarHeader>

        <SidebarMenu className="flex-1 p-2">
          {navItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton asChild tooltip={item.tooltip} isActive={pathname.startsWith(item.href)}>
                <Link href={item.href}>
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>

        <SidebarFooter className="p-2">
            <Button variant="outline" className="w-full justify-start group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0">
              <Gem className="mr-2 group-data-[collapsible=icon]:mr-0"/>
              <span className="group-data-[collapsible=icon]:hidden">Lifetime Access</span>
            </Button>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
            <div className="md:hidden">
                <SidebarTrigger />
            </div>
            <div className="flex-1">
              <h1 className="font-semibold text-lg font-headline">
                {navItems.find(item => pathname.startsWith(item.href))?.label}
              </h1>
            </div>
        </header>
        <main className="flex-1 p-4 md:p-6">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
