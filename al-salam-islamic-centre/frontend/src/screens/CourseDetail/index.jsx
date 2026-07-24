import Responsive from "@/components/layout/Responsive";
import CourseDetailMobile from "./Mobile";
import CourseDetailDesktop from "./Desktop";

export default function CourseDetail() {
  return <Responsive mobile={<CourseDetailMobile />} desktop={<CourseDetailDesktop />} />;
}
