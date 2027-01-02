/** Questions on the Community page. Service questions are in services.ts and ambassador questions on their own page. */
export const COMMUNITY_FAQ: [string, string][] = [
  ["Do I need to know coding?", "No. Our workshops start from zero, and there is work in design, writing and events too."],
  ["Can I join from another college?", "Yes. Students from any college in India can join, in any year and any branch."],
  ["Does it cost anything?", "No, joining is free. If an event ever has a fee, its page says so before you register."],
  ["Does joining make me part of the team?", "No. The community is open to everyone. The team runs Bellorzy, and you apply for it on the team page."],
  ["What happens after I join?", "You hear about events first, and you can ask for teammates, help or feedback in the group."],
  ["I am under 18. Can I join?", "Please ask a parent or guardian first."],
];
/** Five ways to be part of it, from the easiest to the biggest. */
export const WAYS: { title: string; text: string; href: string; go: string }[] = [
  { title: "Join the community", text: "For everyone. Free, on WhatsApp, with no form to fill in.", href: "/join", go: "Join on WhatsApp" },
  { title: "Contribute to open source", text: "For builders. Pick a small issue in CodeOrbit and send a change.", href: "/labs/open-source", go: "Start contributing" },
  { title: "Become a campus ambassador", text: "For organisers. Run Bellorzy events at your own college.", href: "/ambassador", go: "See what it takes" },
  { title: "Join the team", text: "For people who want to take charge of something. You apply, and we read every application.", href: "/team/join", go: "Apply for the team" },
];
export const FOUNDRY_NOTE = "The Foundry is the small group that leads Bellorzy. There is no form for it. People who do good work in the team, or as ambassadors, can be invited.";
