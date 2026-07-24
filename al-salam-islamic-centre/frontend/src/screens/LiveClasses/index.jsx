import Responsive from "@/components/layout/Responsive";
import LiveClassesMobile from "./Mobile";
import LiveClassesDesktop from "./Desktop";

export default function LiveClasses() {
  return <Responsive mobile={<LiveClassesMobile />} desktop={<LiveClassesDesktop />} />;
}
