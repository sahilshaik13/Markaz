import Responsive from "@/components/layout/Responsive";
import DashboardHeaderMobile from "./Mobile";
import DashboardHeaderDesktop from "./Desktop";

export default function DashboardHeader() {
  return <Responsive mobile={<DashboardHeaderMobile />} desktop={<DashboardHeaderDesktop />} />;
}
