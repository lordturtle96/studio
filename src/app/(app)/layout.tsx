
"use client";

import { usePathname } from 'next/navigation';
import { SidebarProvider, Sidebar, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarHeader, SidebarFooter, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Wand, Gem } from "lucide-react";
import Link from 'next/link';
import { ThothIcon } from '@/components/ui/thoth-icon';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon" variant="sidebar" side="left">
        <SidebarHeader className="h-16 flex items-center justify-center p-2 group-data-[collapsible=icon]:p-0">
          <Link href="/character" className="flex items-center gap-2 group-data-[collapsible=icon]:justify-center">
            <ThothIcon className="size-8 text-primary group-data-[collapsible=icon]:size-6 transition-all" />
            <span className="font-bold text-lg font-headline group-data-[collapsible=icon]:hidden">
              Kemet
            </span>
          </Link>
        </SidebarHeader>

        <SidebarMenu className="flex-1 p-2">
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Thoth Interface" isActive={pathname.startsWith('/character')}>
                <Link href="/character">
                  <Wand />
                  <span>Editor</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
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
                Thoth Interface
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
