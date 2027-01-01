import { cookies } from "next/headers";
import { requireUser } from "@/lib/auth";
import { dashboardCounts } from "@/lib/data";
import { logout } from "../actions";
import { THEME_COOKIE } from "./theme";
import { Side, type NavItem } from "../Side";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const me = await requireUser();
  const c = await dashboardCounts(me.id).catch(() => null);
  const picked = (await cookies()).get(THEME_COOKIE)?.value;
  const theme = picked === "dark" || picked === "light" ? picked : "auto"; // auto follows the device
  const admin = me.role === "admin";
  // Members get their own work. Everything about other people, orders and the site is for admins.
  const groups: NavItem[][] = admin ? [
    [["/portal", "Overview"], ["/portal/tasks", "Tasks", c?.myTasks]],
    [["/portal/review", "Review", (c?.pendingArticles ?? 0) + (c?.pendingProjects ?? 0) + (c?.pendingEvents ?? 0)], ["/portal/write", "Write a post"], ["/portal/published", "Posts and projects"], ["/portal/events", "Events", c?.newEventReq]],
    [["/portal/ambassadors", "Ambassadors", c?.newAmb], ["/portal/applications", "Applications", c?.newApps], ["/portal/messages", "Messages", c?.openMsgs]],
    [["/portal/orders", "Orders", c?.paidOrders], ["/portal/merch", "Products"]],
    [["/portal/members", "Members"], ["/portal/owl", "Teach the owl", c?.owlAsked], ["/portal/site", "Site numbers"], ["/portal/account", "Your account"]],
  ] : [
    [["/portal", "Overview"], ["/portal/tasks", "Tasks", c?.myTasks]],
    [["/portal/write", "Write a post"], ["/portal/events", "Send in an event"]],
    [["/portal/account", "Your account"]],
  ];
  return (
    <div className="adm-shell" data-theme={theme}>
      <Side groups={groups}>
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
