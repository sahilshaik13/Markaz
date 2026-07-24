import Responsive from "@/components/layout/Responsive";
import DashboardMobile from "./Mobile";
import DashboardDesktop from "./Desktop";

export default function Dashboard() {
  return <Responsive mobile={<DashboardMobile />} desktop={<DashboardDesktop />} />;
}
