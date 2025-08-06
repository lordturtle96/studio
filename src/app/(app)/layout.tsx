"use client";

import { usePathname } from 'next/navigation';
import { SidebarProvider, Sidebar, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarHeader, SidebarFooter, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Wand, Users, ScrollText, Globe, Gem } from "lucide-react";
import Link from 'next/link';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const navItems = [
    { href: "/character", icon: <Users />, label: "Character Concept", tooltip: "Character Concept" },
    { href: "/plot", icon: <ScrollText />, label: "Plot Outline", tooltip: "Plot Outline" },
    { href: "/world", icon: <Globe />, label: "World Building", tooltip: "World Building" },
    { href: "/align", icon: <Wand />, label: "LLM Aligner", tooltip: "LLM Aligner" },
  ];

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon" variant="sidebar" side="left" defaultOpen={true}>
        <SidebarHeader className="h-16 flex items-center justify-center p-2 group-data-[collapsible=icon]:p-0">
          <Link href="/character" className="flex items-center gap-2 group-data-[collapsible=icon]:justify-center">
            <Wand className="size-8 text-primary group-data-[collapsible=icon]:size-6 transition-all" />
            <span className="font-bold text-lg font-headline group-data-[collapsible=icon]:hidden">
              Genesis Forge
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
