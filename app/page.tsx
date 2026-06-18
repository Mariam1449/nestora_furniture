import { NestoraSite } from "../components/NestoraSite";
import { getSiteMarkup } from "../lib/getSiteMarkup";

export default function Home() {
  const markup = getSiteMarkup();

  return <NestoraSite markup={markup} />;
}
