import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { dashboardCounts } from "@/lib/data";
import { logout } from "../actions";
import { Logo } from "../Logo";
import { NavLinks } from "../NavLinks";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const me = await requireUser();
  const c = await dashboardCounts(me.id).catch(() => null);
  const admin = me.role === "admin";
  const groups: [string, [string, string, number?][]][] = [
    ["You", [["/portal", "Overview"], ["/portal/tasks", "Tasks", c?.myTasks]]],
    ["Content", [["/portal/review", "Review queue", (c?.pendingArticles ?? 0) + (c?.pendingProjects ?? 0)], ["/portal/write", "Write a team post"], ["/portal/events", "Events", c?.newEventReq]]],
    ["People", [["/portal/ambassadors", "Ambassadors", c?.newAmb], ["/portal/applications", "Core-team applications", c?.newApps], ["/portal/messages", "Contact messages", c?.openMsgs]]],
    ["Store", [["/portal/orders", "Orders", c?.paidOrders], ...(admin ? ([["/portal/merch", "Products"]] as [string, string][]) : [])]],
    ["Team", [...(admin ? ([["/portal/members", "Members"], ["/portal/site", "Site numbers"]] as [string, string][]) : []), ["/portal/account", "Your account"]]],
  ];
  return (
    <div className="adm-shell">
      <aside className="adm-side">
        <Link href="/portal"><Logo /></Link>
        <NavLinks groups={groups} />
        <div className="adm-me">
          <b>{me.name}</b>
          <span className="adm-mute adm-small">{me.designation ?? me.role}</span>
          <form action={logout}><button className="adm-link">Sign out</button></form>
          <a className="adm-link adm-small" href="/" target="_blank">View site ↗</a>
        </div>
      </aside>
      <main className="adm-main">{children}</main>
    </div>
  );
}
