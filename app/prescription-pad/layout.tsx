import type { Metadata } from "next";

// Google Translate पेज का text बदल देता है, जिससे React crash होता है। इसलिए prescription pad पर अनुवाद बंद है।
export const metadata: Metadata = { other: { google: "notranslate" } };

export default function PrescriptionPadLayout({ children }: { children: React.ReactNode }) {
  return <div translate="no" className="notranslate">{children}</div>;
}
