import { Guide } from "../../components/Guide";
import { InstallApp } from "../../components/InstallApp";
import { MobileDesk, Overview } from "../../screens/Desk";
import type { Decision } from "../../game/selectors";
import type { Lang } from "../../i18n";
import { MobileHeader, TopBar } from "../../components/Shell";
export function TextHeader({
  mobile,
  landscape,
  lang,
  updates,
  decisions,
  open,
  menu,
}: {
  mobile: boolean;
  landscape: boolean;
  lang: (value: Lang) => void;
  updates: number;
  decisions: number;
  open: () => void;
  menu: () => void;
}) {
  return mobile ? (
    <MobileHeader landscape={landscape} onLang={lang} />
  ) : (
    <TopBar
      updates={updates}
      decisions={decisions}
      onDecisions={open}
      onToggleNav={menu}
      onLang={lang}
    />
  );
}
export { SideNav } from "../../components/Navigation";
export { MobileTabBar } from "../../components/Shell";

type Help = { mobile: boolean; hidden: boolean; toggle: () => void };
export function TextPanels({
  route,
  mobile,
  hidden,
  toggle,
}: Help & { route: string }) {
  return (
    <>
      {route === "/" && <InstallApp welcome />}
      {(!mobile || route !== "/") && (
        <Guide key={route} route={route} hidden={hidden} toggle={toggle} />
      )}
    </>
  );
}
export function TextLanding({
  mobile,
  hidden,
  toggle,
  decisions,
  open,
}: Help & { decisions: Decision[]; open: (index?: number) => void }) {
  return mobile ? (
    <MobileDesk
      decisions={decisions}
      onDecisions={open}
      guide={<Guide route="/" hidden={hidden} toggle={toggle} />}
    />
  ) : (
    <Overview decisions={decisions} onDecisions={open} />
  );
}
