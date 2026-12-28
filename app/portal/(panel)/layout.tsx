import { requireUser } from "@/lib/auth";
import { dashboardCounts } from "@/lib/data";
import { logout } from "../actions";
import { Side, type NavItem } from "../Side";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const me = await requireUser();
  const c = await dashboardCounts(me.id).catch(() => null);
  const admin = me.role === "admin";
  const only = (items: NavItem[]) => (admin ? items : []);
  const groups: NavItem[][] = [
    [["/portal", "Overview"], ["/portal/tasks", "Tasks", c?.myTasks]],
    [["/portal/review", "Review", (c?.pendingArticles ?? 0) + (c?.pendingProjects ?? 0)], ["/portal/write", "Write a post"], ["/portal/events", "Events", c?.newEventReq]],
    [["/portal/ambassadors", "Ambassadors", c?.newAmb], ["/portal/applications", "Applications", c?.newApps], ["/portal/messages", "Messages", c?.openMsgs]],
    only([["/portal/orders", "Orders", c?.paidOrders], ["/portal/merch", "Products"]]),
    [...only([["/portal/members", "Members"], ["/portal/site", "Site numbers"]]), ["/portal/account", "Your account"]],
  ];
  return (
    <div className="adm-shell">
      <Side groups={groups.filter((g) => g.length > 0)}>
        <div className="adm-me">
          <p><b>{me.name}</b>{me.designation ?? (admin ? "Admin" : "Member")}</p>
          <div>
            <form action={logout}><button className="adm-link">Sign out</button></form>
            <a className="adm-link" href="/" target="_blank">View site</a>
          </div>
        </div>
      </Side>
      <main className="adm-main">{children}</main>
    </div>
  );
}
