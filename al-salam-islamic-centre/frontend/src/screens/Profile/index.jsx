import Responsive from "@/components/layout/Responsive";
import ProfileMobile from "./Mobile";
import ProfileDesktop from "./Desktop";

export default function Profile() {
  return <Responsive mobile={<ProfileMobile />} desktop={<ProfileDesktop />} />;
}
