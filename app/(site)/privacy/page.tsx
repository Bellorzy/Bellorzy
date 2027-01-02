import { seo } from "@/lib/seo";
import Page from "@/components/Page";
import { Markdown } from "@/components/site/Markdown";
import { site } from "@/lib/site";

export const metadata = seo("/privacy", "Privacy", "What we collect, why, and how to have it deleted.");

const TEXT = `Last updated: 2 January 2027.

Bellorzy is a tech community run by students in India. This page covers bellorzy.vercel.app and the website address that replaces it.

## What we collect

- **If you log in with Google:** your name, email address and profile picture. We never see your Google password.
- **If you send us a form:** what you type into it. That can include your name, email, phone number, college or company, and the links you add.
- **If you write an article or add a project:** the text, links and name you publish. These are public once we approve them.
- **If you ask the owl something:** the owl works in your own browser, so we do not see it. If you press “Send it” under a question, we get the question and nothing about who you are. Please do not put personal details in it.
- **If you buy merch:** your name, email, phone number, address and what you ordered. Razorpay takes the payment. We never see your card details.
- **When you use a form or log in:** your internet address, kept for a short time to stop spam and repeated login attempts.

We do not use advertising or analytics trackers, and we do not sell your details.

## Why we collect it

To reply to you, run events, review what you send in, show your name on your own work and keep the site safe.

## Cookies and storage

We use cookies only to log people in and remember a setting. Our [cookies page](/cookies) lists every one. The merch cart, and what the owl has learned from our example questions, are saved only in your own browser.

## Who else handles it

The site runs on Vercel, our database is hosted by Supabase in Mumbai, and email goes through Google. Razorpay handles payments when the shop is open. They process the data for us. Inside Bellorzy, only team members who need your details can see them.

Our WhatsApp community, Google Meet calls and event sign-up pages belong to other companies and follow their own privacy rules.

## How long we keep it

We keep your account and messages while they are needed for the reasons above. Ask us to delete them and we will, unless the law says we must keep something.

## Your choices

Email us to see, correct or delete what we have about you, or to take down a photo you are in. If you are under 18, please ask a parent or guardian before you send us your details.

Write to [${site.email}](mailto:${site.email}).
`;

export default function PrivacyPage() {
  return (
    <Page title="Privacy" lead="What we collect, why, and how to have it deleted.">
      <section><div className="x-legal"><div className="x-prose"><Markdown>{TEXT}</Markdown></div></div></section>
    </Page>
  );
}
