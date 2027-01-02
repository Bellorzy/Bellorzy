import { MENU } from "@/lib/menu";
import Bar from "./Bar";

export default function Header() {
  return <><a className="skip" href="#main">Skip to content</a><Bar menu={MENU} /></>;
}
