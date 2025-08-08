
"use client";

import { usePathname } from 'next/navigation';
import { SidebarProvider, Sidebar, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarHeader, SidebarFooter, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { MessageSquare, Settings, FileText } from "lucide-react";
import Link from 'next/link';
import { ThothIcon } from '@/components/ui/thoth-icon';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon" variant="sidebar" side="left">
        <SidebarHeader className="h-20 flex items-center justify-center p-2 group-data-[collapsible=icon]:p-0">
          <Link href="/character" className="flex items-center gap-2 group-data-[collapsible=icon]:justify-center">
            <ThothIcon className="size-8 text-primary group-data-[collapsible=icon]:size-6 transition-all" />
            <span className="font-bold text-lg font-headline group-data-[collapsible=icon]:hidden">
              Kemet
            </span>
          </Link>
        </SidebarHeader>

        <SidebarMenu className="flex-1 p-2 space-y-2">
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Thoth Interface" isActive={pathname.startsWith('/character')}>
                <Link href="/character">
                  <MessageSquare />
                  <span>Chat</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Settings" >
                <Link href="#">
                  <Settings />
                  <span>Settings</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Files" >
                <Link href="#">
                  <FileText />
                  <span>Files</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>

        <SidebarFooter className="p-2">
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <main className="flex-1 p-4 md:p-6 bg-background/50">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
