"use client";

import { SessionProvider } from "next-auth/react";
import StaffNav from "./StaffNav";

type Props = {
  userName: string;
  userRole: string;
  children: React.ReactNode;
};

export default function DashboardShell({ userName, userRole, children }: Props) {
  return (
    <SessionProvider>
      <div className="min-h-screen bg-black text-white">
        <StaffNav userName={userName} userRole={userRole} />
        <main className="pt-14">{children}</main>
      </div>
    </SessionProvider>
  );
}
