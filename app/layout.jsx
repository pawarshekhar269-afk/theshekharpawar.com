import PageScroll from "./PageScroll";
import "./globals.css";

export const metadata = {
  title:"Shekhar Pawar | Portfolio",
  authors:[{name:"Shekhar Pawar"}],
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? {google:process.env.GOOGLE_SITE_VERIFICATION} : undefined,
};

export default function Layout({ children }) {
  return <html lang="en"><body><PageScroll />{children}</body></html>;
}
