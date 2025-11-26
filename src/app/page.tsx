"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  ArrowRight,
  ScanText,
  FileText,
  MessageCircle,
  ShieldAlert,
} from "lucide-react";

const filingStatus = [
  {
    name: "GSTR-1 (May 2024)",
    status: "Filed",
    progress: 100,
  },
  {
    name: "GSTR-3B (May 2024)",
    status: "Filed",
    progress: 100,
  },
  {
    name: "GSTR-1 (June 2024)",
    status: "Pending",
    progress: 40,
  },
  {
    name: "GSTR-3B (June 2024)",
    status: "Not Started",
    progress: 0,
  },
];

const deadlines = [
  {
    form: "GSTR-1",
    month: "June 2024",
    dueDate: "July 11, 2024",
  },
  {
    form: "GSTR-3B",
    month: "June 2024",
    dueDate: "July 20, 2024",
  },
   {
    form: "GSTR-1",
    month: "July 2024",
    dueDate: "August 11, 2024",
  },
];

const quickActions = [
  {
    title: "Validate Invoice",
    description: "Scan and check invoices for errors.",
    href: "/invoice-validation",
    icon: ScanText,
  },
  {
    title: "Get Filing Suggestions",
    description: "AI-powered tips for GSTR-1/3B.",
    href: "/filing-suggestions",
    icon: FileText,
  },
  {
    title: "Ask GST Chatbot",
    description: "Get answers in your regional language.",
    href: "/gst-chatbot",
    icon: MessageCircle,
  },
  {
    title: "Detect Invoice Anomaly",
    description: "Check for potentially fraudulent invoices.",
    href: "/anomaly-detection",
    icon: ShieldAlert,
  },
];

const itcData = [
  {
    month: "Jan",
    available: 40000,
    claimed: 24000,
  },
  {
    month: "Feb",
    available: 30000,
    claimed: 13980,
  },
  {
    month: "Mar",
    available: 20000,
    claimed: 18800,
  },
  {
    month: "Apr",
    available: 27800,
    claimed: 25080,
  },
  {
    month: "May",
    available: 18900,
    claimed: 14800,
  },
  {
    month: "Jun",
    available: 23900,
    claimed: 18000,
  },
];


export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold font-headline text-primary">
        Welcome, MSME Owner!
      </h1>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {quickActions.map((action) => (
           <Card key={action.title} className="flex flex-col hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-base font-medium font-headline">{action.title}</CardTitle>
              <action.icon className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent className="flex-grow">
              <p className="text-sm text-muted-foreground">{action.description}</p>
            </CardContent>
            <CardFooter>
               <Button asChild variant="link" className="p-0 h-auto">
                 <Link href={action.href}>
                  Start Now <ArrowRight className="ml-2 h-4 w-4" />
                 </Link>
               </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Filing Status</CardTitle>
            <CardDescription>
              Overview of your recent GST filings.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filingStatus.map((item) => (
                <div key={item.name}>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium">{item.name}</span>
                    <span className="text-sm text-muted-foreground">{item.status}</span>
                  </div>
                  <Progress value={item.progress} aria-label={`${item.name} filing progress`} />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Deadlines</CardTitle>
            <CardDescription>
              Don't miss these important GST filing dates.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {deadlines.map((deadline, index) => (
                 <li key={index} className="flex items-center justify-between py-3">
                    <div>
                      <p className="font-medium">{deadline.form} <span className="text-muted-foreground">({deadline.month})</span></p>
                    </div>
                    <span className="font-semibold text-primary">{deadline.dueDate}</span>
                </li>
              ))}
            </ul>
          </CardContent>
           <CardFooter>
              <p className="text-xs text-muted-foreground">Automated alerts are active.</p>
           </CardFooter>
        </Card>
      </div>
       <Card>
        <CardHeader>
          <CardTitle>Input Tax Credit (ITC) Insights</CardTitle>
          <CardDescription>
            Comparison of available vs. claimed ITC over the last 6 months.
          </CardDescription>
        </CardHeader>
        <CardContent className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={itcData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value/1000}k`} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--background))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "var(--radius)",
                }}
              />
              <Legend wrapperStyle={{fontSize: "14px"}}/>
              <Bar dataKey="available" fill="hsl(var(--secondary))" name="ITC Available" radius={[4, 4, 0, 0]} />
              <Bar dataKey="claimed" fill="hsl(var(--primary))" name="ITC Claimed" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
