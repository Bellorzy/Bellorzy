import { requireAdmin } from "@/lib/auth";
import { getEvents, getTaught, getTeam, listOwlQuestions } from "@/lib/data";
import { dropOwlQuestion, forgetLesson } from "../../actions";
import { Confirm } from "../controls";
import { Empty, Entry, Head } from "../ui";
import { Teach, TryOut } from "./Teach";

export const metadata = { title: "Teach the owl" };

export default async function OwlPage({ searchParams }: { searchParams: Promise<{ taught?: string; error?: string }> }) {
  await requireAdmin();
  const [{ taught: done, error }, asked, taught, events, team] = await Promise.all([searchParams, listOwlQuestions(), getTaught(), getEvents(), getTeam()]);
  const names = { events: events.map(({ id, title }) => ({ id, title })), people: team.map((m) => ({ id: m.name.split(" ")[0].toLowerCase(), name: m.name, role: m.role })) };
  return (
    <>
      <Head title="Teach the owl">It answers on the Company page. What you teach it here is live for everyone at once.</Head>
      {done && <p className="adm-ok">Taught. Try the question below to see if it understood.</p>}
      {error && <p className="adm-alert">That did not save. A new answer needs a name, an answer and at least 3 ways to ask. Links start with / or https://.</p>}
      <TryOut taught={taught} names={names} />

      <h2>Questions it could not answer</h2>
      {asked.length === 0 && <Empty title="None waiting">When a visitor sends us a question the owl did not know, it lands here.</Empty>}
      {asked.map((a) => (
        <Entry key={a.id} title={a.question} who={null} at={a.createdAt} verb="Asked" actions={<Confirm action={dropOwlQuestion} id={String(a.id)} ask="Not useful" yes="Remove it" />}>
          <details className="adm-fold"><summary>Teach this</summary><Teach question={{ id: a.id, text: a.question }} /></details>
        </Entry>
      ))}

      <h2>Teach it something new</h2>
      <Teach />

      {taught.length > 0 && <h2>What the team taught it</h2>}
      {taught.map((t) => (
        <Entry key={t.id} title={t.label} who={<p>{t.topic ? "More ways to ask" : "New answer"}</p>} actions={<Confirm action={forgetLesson} id={String(t.id)} ask="Make it forget this" yes="Forget it" />}>
          {t.answer && <p className="adm-said">{t.answer}</p>}
          <p>{t.asks.join(", ")}</p>
        </Entry>
      ))}
    </>
  );
}
