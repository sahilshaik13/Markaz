import Responsive from "@/components/layout/Responsive";
import OnboardingMobile from "./Mobile";
import OnboardingDesktop from "./Desktop";

export default function Onboarding() {
  return <Responsive mobile={<OnboardingMobile />} desktop={<OnboardingDesktop />} />;
}
