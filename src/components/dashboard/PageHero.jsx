// The page title lives in the app shell's top bar (the page's only h1), so a page's intro
// is just its one-line description. `kicker`, `title`, `badge` and `compact` are accepted
// for the pages that still pass them, and ignored.
export default function PageHero({ description }) {
  if (!description) return null;
  return <p className="page-intro">{description}</p>;
}
