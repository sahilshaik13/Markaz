import Responsive from "@/components/layout/Responsive";
import LessonPlayerMobile from "./Mobile";
import LessonPlayerDesktop from "./Desktop";

export default function LessonPlayer() {
  return <Responsive mobile={<LessonPlayerMobile />} desktop={<LessonPlayerDesktop />} />;
}
