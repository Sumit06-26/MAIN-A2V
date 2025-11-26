"use client";

import type { Metadata } from "next";
import { usePathname } from "next/navigation";
import Link from "next/link";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  LayoutDashboard,
  ScanText,
  FileText,
  MessageCircle,
  ShieldAlert,
  Settings,
  Landmark,
  Languages,
  Bell,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// export const metadata: Metadata = {
//   title: "A2V TaxMitra",
//   description: "Your AI-powered GST & Compliance Assistant",
// };

const navItems = [
  {
    href: "/",
    icon: LayoutDashboard,
    label: "Dashboard",
  },
  {
    href: "/invoice-validation",
    icon: ScanText,
    label: "Invoice Validation",
  },
  {
    href: "/filing-suggestions",
    icon: FileText,
    label: "Filing Suggestions",
  },
  {
    href: "/gst-chatbot",
    icon: MessageCircle,
    label: "GST Chatbot",
  },
  {
    href: "/anomaly-detection",
    icon: ShieldAlert,
    label: "Anomaly Detection",
  },
  {
    href: "/settings",
    icon: Settings,
    label: "Settings",
  },
];

function NavMenu() {
  const pathname = usePathname();
  return (
    <SidebarMenu>
      {navItems.map((item) => (
        <SidebarMenuItem key={item.href}>
          <Link href={item.href} passHref legacyBehavior>
            <SidebarMenuButton
              isActive={pathname === item.href}
              tooltip={item.label}
            >
              <item.icon />
              <span>{item.label}</span>
            </SidebarMenuButton>
          </Link>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const { toast } = useToast();
  const pageTitle =
    navItems.find((item) => item.href === pathname)?.label || "Dashboard";

  const showNotImplementedToast = () => {
    toast({
      title: "Feature Not Implemented",
      description: "This functionality is not yet available in the prototype.",
    });
  };

  return (
    <html lang="en" className="light">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&display=swap"
          rel="stylesheet"
        />
        <title>A2V TaxMitra</title>
        <meta name="description" content="Your AI-powered GST & Compliance Assistant" />
      </head>
      <body className="font-body">
        <SidebarProvider>
          <Sidebar>
            <SidebarHeader>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" className="text-primary-foreground hover:bg-sidebar-accent">
                  <Landmark />
                </Button>
                <h1 className="text-lg font-headline font-semibold text-primary-foreground">
                  A2V TaxMitra
                </h1>
              </div>
            </SidebarHeader>
            <SidebarContent>
              <NavMenu />
            </SidebarContent>
            <SidebarFooter>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="flex w-full items-center justify-start gap-2 p-2 hover:bg-sidebar-accent"
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarImage src="https://picsum.photos/seed/user/100/100" />
                      <AvatarFallback>MS</AvatarFallback>
                    </Avatar>
                    <span className="text-sidebar-foreground">M Soni</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" side="top">
                  <DropdownMenuLabel>My Account</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={showNotImplementedToast}>Profile</DropdownMenuItem>
                  <DropdownMenuItem onClick={showNotImplementedToast}>Billing</DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/settings">Settings</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={showNotImplementedToast}>Log out</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarFooter>
          </Sidebar>
          <SidebarInset>
            <header className="flex h-14 items-center gap-4 border-b bg-card px-4 lg:h-[60px] lg:px-6 sticky top-0 z-30">
              <SidebarTrigger className="md:hidden" />
              <div className="flex-1">
                <h1 className="font-semibold text-lg">{pageTitle}</h1>
              </div>
              <div className="flex items-center gap-2">
                 <Button variant="ghost" size="icon" onClick={showNotImplementedToast}>
                  <Languages className="h-5 w-5" />
                  <span className="sr-only">Switch Language</span>
                </Button>
                <Button variant="ghost" size="icon" onClick={showNotImplementedToast}>
                  <Bell className="h-5 w-5" />
                  <span className="sr-only">Notifications</span>
                </Button>
              </div>
            </header>
            <main className="flex-1 p-4 md:p-6">{children}</main>
          </SidebarInset>
        </SidebarProvider>
        <Toaster />
      </body>
    </html>
  );
}
