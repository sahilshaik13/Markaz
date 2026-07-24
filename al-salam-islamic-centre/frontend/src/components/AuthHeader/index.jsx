import Responsive from "@/components/layout/Responsive";
import AuthHeaderMobile from "./Mobile";
import AuthHeaderDesktop from "./Desktop";

export default function AuthHeader(props) {
  return (
    <Responsive
      mobile={<AuthHeaderMobile {...props} />}
      desktop={<AuthHeaderDesktop {...props} />}
    />
  );
}
