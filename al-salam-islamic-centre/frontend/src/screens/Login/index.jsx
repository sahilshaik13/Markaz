import Responsive from "@/components/layout/Responsive";
import LoginMobile from "./Mobile";
import LoginDesktop from "./Desktop";

export default function Login() {
  return <Responsive mobile={<LoginMobile />} desktop={<LoginDesktop />} />;
}
