import Responsive from "@/components/layout/Responsive";
import AccessCodeMobile from "./Mobile";
import AccessCodeDesktop from "./Desktop";

export default function AccessCode() {
  return <Responsive mobile={<AccessCodeMobile />} desktop={<AccessCodeDesktop />} />;
}
