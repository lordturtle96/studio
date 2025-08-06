"use client";

import { usePathname } from 'next/navigation';
import { SidebarProvider, Sidebar, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarHeader, SidebarFooter, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Wand, Gem } from "lucide-react";
import Link from 'next/link';

const PersonIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
      <path d="M12,4 C13.1045695,4 14,4.8954305 14,6 C14,7.1045695 13.1045695,8 12,8 C10.8954305,8 10,7.1045695 10,6 C10,4.8954305 10.8954305,4 12,4 Z" />
      <path d="M12,8 L12,16" />
      <path d="M10,16 L14,16" />
      <path d="M10,20 L12,16 L14,20" />
      <path d="M9,12 L15,12" />
    </svg>
  );
  
  const ScrollIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
        <path d="M8 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h1" />
        <path d="M16 3h1a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-1" />
        <path d="M12 3v18" />
        <path d="M7 4.5h8" />
        <path d="M7 19.5h8" />
    </svg>
  );
  
  const CityIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
      <circle cx="12" cy="12" r="9" />
      <line x1="12" y1="3" x2="12" y2="21" />
      <line x1="3" y1="12" x2="21" y2="12" />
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
    { href: "/align", icon: <FeatherIcon />, label: "LLM Aligner", tooltip: "LLM Aligner" },
  ];

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon" variant="sidebar" side="left" defaultOpen={true}>
        <SidebarHeader className="h-16 flex items-center justify-center p-2 group-data-[collapsible=icon]:p-0">
          <Link href="/character" className="flex items-center gap-2 group-data-[collapsible=icon]:justify-center">
            <Wand className="size-8 text-primary group-data-[collapsible=icon]:size-6 transition-all" />
            <span className="font-bold text-lg font-headline group-data-[collapsible=icon]:hidden">
              Kemet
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
