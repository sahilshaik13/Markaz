import Responsive from "@/components/layout/Responsive";
import OtpVerificationMobile from "./Mobile";
import OtpVerificationDesktop from "./Desktop";

export default function OtpVerification() {
  return <Responsive mobile={<OtpVerificationMobile />} desktop={<OtpVerificationDesktop />} />;
}
