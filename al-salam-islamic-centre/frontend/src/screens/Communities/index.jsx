import Responsive from "@/components/layout/Responsive";
import CommunitiesMobile from "./Mobile";
import CommunitiesDesktop from "./Desktop";

export default function Communities() {
  return <Responsive mobile={<CommunitiesMobile />} desktop={<CommunitiesDesktop />} />;
}
