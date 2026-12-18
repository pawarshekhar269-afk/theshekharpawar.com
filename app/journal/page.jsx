import Link from "next/link";
import { pageMeta } from "../seo";

export function generateMetadata() {
  return pageMeta("/journal", "Journal | Shekhar Pawar",
    "Short notes from Shekhar Pawar on marketing, building brands and public speaking.");
}

export default function Journal() {
  return <main className="journal-page">
    <Link href="/#journal">← Back to home</Link>
    <h1 className="journal-title">My <em>Journal</em></h1>
    <article>
      <p>01 / Performance Marketing</p>
      <h2>What happens after the click?</h2>
      <p>An ad promises delivery by Friday. The product page says “ships in three to five days.” Both lines might be true, but the buyer now has a reason to hesitate.</p>
      <p>Try reading the ad, the product page and the checkout screen in one sitting. Write down the promise each one makes. Where do they disagree?</p>
    </article>
    <article>
      <p>02 / Public Speaking</p>
      <h2>The last slide comes first</h2>
      <p>Before opening a slide deck, finish this sentence. “Tomorrow morning, someone in the audience will try ___.”</p>
      <p>For a talk on marketing, that could be as simple as comparing one ad with its landing page. Once the audience has a specific thing to try, it gets easier to decide which stories belong in the talk.</p>
    </article>
  </main>;
}
