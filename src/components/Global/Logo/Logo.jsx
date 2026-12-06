import { classNames } from "~/utilities/classNames";

const Logo = ({ className = "h-12" }) => {
  return <img src="/CMDALogo.svg" alt="CMDA Nigeria" className={classNames(className)} />;
};

export default Logo;
