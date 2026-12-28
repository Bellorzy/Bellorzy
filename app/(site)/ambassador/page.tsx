import type { Metadata } from "next";
import Page from "@/components/Page";
import { AmbassadorForm } from "@/components/site/AmbassadorForm";

export const metadata: Metadata = { title: "Campus ambassadors", description: "Start a Bellorzy chapter at your college. How to apply, what you do and what you get." };

const steps = [
  ["Apply", "Fill in the form below. Five minutes, no CV needed."],
  ["Short call", "A 15-minute chat with someone from the Foundry about your campus."],
  ["Onboarding", "You join the ambassador group and get the playbook, brand kit and workshop decks."],
  ["First event", "Run your first meetup or workshop with our help. We bring the content."],
  ["Ambassador", "You're official: listed on the site, with a certificate after one term."],
];

const perks = [
  ["Certificate and recommendation letter", "A signed certificate every term, and a recommendation letter for consistent ambassadors."],
  ["Merch kit", "Bellorzy tee and stickers when you're onboarded, and more for top performers."],
  ["Run real events", "Organise workshops and hackathon teams. The kind of experience that reads well in interviews."],
  ["Direct line to the Foundry", "Work alongside the core team. Strong ambassadors get invited into it."],
  ["Priority access", "First seats at our events and partner hackathons, for you and your campus."],
  ["Featured on the site", "Your name and college on our site, plus a shout-out on our socials."],
];

const faq = [
  ["Who can apply?", "Any college student in India, from any year or branch. You don't need to be a coder. Organisers are just as valuable."],
  ["How much time does it take?", "Two to four hours a week on average, more in a week you're running an event."],
  ["Is it paid?", "No. It's a volunteer role, and the perks above are what you get."],
  ["Can there be more than one ambassador per college?", "Yes, bigger campuses can have a small team. We'll coordinate it on the call."],
  ["What happens if I get busy with exams?", "Tell us. Pausing for exam season is normal; disappearing without a word is the only thing that doesn't work."],
];

export default function AmbassadorPage() {
  return (
    <Page title="Start a chapter" lead="Ambassadors bring Bellorzy to their own college. They run workshops, form hackathon teams and find the people nobody has noticed yet." action={<a href="#apply" className="x-btn">Apply now</a>}>
      <section className="light">
        <div className="wrap split">
          <h2>From applying to ambassador</h2>
          <ol className="x-steps">{steps.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>
        </div>
      </section>
      <section className="mist">
        <div className="wrap">
          <h2>What you get</h2>
          <dl className="x-perks">{perks.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
        </div>
      </section>
      <section className="light" id="apply">
        <div className="wrap split">
          <div>
            <h2>Apply</h2>
            <div className="x-faq">{faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
          </div>
          <AmbassadorForm />
        </div>
      </section>
    </Page>
  );
}
