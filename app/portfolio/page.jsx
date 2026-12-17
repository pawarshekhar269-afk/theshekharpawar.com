import { pageMeta } from "../seo";
import Portfolio from "../Portfolio";
import { readHero } from "../hero-store";

export const dynamic = "force-dynamic";
export function generateMetadata() {
  return pageMeta("/portfolio", "Performance Marketing Portfolio | Shekhar Pawar",
    "Explore Shekhar Pawar’s marketing work across eight industries, from e-commerce to real estate, including paid ads, growth strategy and conversion optimisation.");
}

export default async function PortfolioPage() {
  return <Portfolio content={await readHero()} />;
}
