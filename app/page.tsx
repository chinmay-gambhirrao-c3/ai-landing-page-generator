import Generator from "./Generator";

// Generation can take up to a minute; give the Server Action room on Vercel.
export const maxDuration = 120;

export default function Home() {
  return <Generator />;
}
