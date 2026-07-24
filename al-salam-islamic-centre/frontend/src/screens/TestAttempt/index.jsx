import Responsive from "@/components/layout/Responsive";
import TestAttemptMobile from "./Mobile";
import TestAttemptDesktop from "./Desktop";

export default function TestAttempt() {
  return <Responsive mobile={<TestAttemptMobile />} desktop={<TestAttemptDesktop />} />;
}
