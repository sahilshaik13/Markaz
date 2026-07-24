import Responsive from "@/components/layout/Responsive";
import InviteResultMobile from "./Mobile";
import InviteResultDesktop from "./Desktop";

export default function InviteResult() {
  return <Responsive mobile={<InviteResultMobile />} desktop={<InviteResultDesktop />} />;
}
