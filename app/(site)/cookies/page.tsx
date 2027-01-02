import { seo } from "@/lib/seo";
import Page from "@/components/Page";
import { Markdown } from "@/components/site/Markdown";
import { site } from "@/lib/site";

export const metadata = seo("/cookies", "Cookies policy", "The cookies this site uses, what each one does and how to remove them.");

// Keep this list the same as the code. If you add a cookie or save something in the browser, add it here too.
const TEXT = `**Last updated: 2 January 2027**

This page lists what we save in your browser, and why. We use cookies only to log people in and remember a setting. We do not use them for advertising or to follow what you do.

If you only read the site and never log in, we set no cookies.

## 1. What are cookies?

A cookie is a small piece of text that a website saves in your browser. The site reads it again on your next page, so it can remember something, such as that you are logged in.

## 2. Which types do we use?

- **Needed for login:** yes. Without them you cannot stay logged in.
- **Settings:** one, for light or dark mode in our team portal.
- **Analytics:** none. We do not count or follow your visits with cookies.
- **Advertising:** none.

## 3. The cookies we set

### When you log in

- **bz_user** keeps you logged in. It lasts 30 days, or until you log out.
- **bz_oauth_state**, **bz_oauth_next** and **bz_oauth_for** are used while Google logs you in. They make sure the login is really yours and take you back to the right page. They are removed when the login finishes, or after 10 minutes.

### Only for our team

These are set only in the team portal.

- **bz_session** keeps a team member logged in. It lasts 14 days, or until they log out.
- **bz_portal_email** remembers the email while we wait for the login code. It lasts up to 10 minutes.
- **bz_2fa** is used while we wait for the code from an authenticator app. It lasts up to 5 minutes.
- **bz_portal_theme** remembers light or dark mode. It lasts one year.

## 4. Other things saved in your browser

These are not cookies, but they also stay on your device. They are not sent to us by themselves.

- **Your merch cart**, so it is still there when you come back. We get it only when you place an order.
- **What the owl has learned** from our example questions, so it starts faster next time. Your own questions are not saved.

They stay until you clear them.

## 5. Cookies from other companies

Google's login page sets its own cookies when you choose to log in with Google. When the shop is open, Razorpay may do the same while you pay. Their own policies cover those.

## 6. Cookies and your details

The cookie that keeps you logged in holds a random code, not your name or email. We match the code to your account when you open a page. In the team portal, one short-lived cookie holds the email a team member typed in.

Our [privacy page](/privacy) explains what we collect and how to have it deleted.

## 7. How to remove them

You can delete or block cookies in your browser's settings. Everything on the site still opens without them, but you will not be able to log in.

If we ever start using a new kind of cookie, we will add it here first. For questions, write to [${site.email}](mailto:${site.email}).
`;

export default function CookiesPage() {
  return (
    <Page quiet tint title="Cookies policy">
      <section><div className="x-legal is-numbered"><div className="x-prose"><Markdown>{TEXT}</Markdown></div></div></section>
    </Page>
  );
}
