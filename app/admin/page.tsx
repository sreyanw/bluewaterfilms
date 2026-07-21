import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import AdminDashboard from "./AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getAdminSession();
  if (!user) redirect("/admin/login");
  return <AdminDashboard userName={user.email} signOutPath="/api/admin/logout" />;
}
