import EvalRunner from "./EvalRunner";

// Each generation runs as its own Server Action call; give it the same room as the generator.
export const maxDuration = 120;

export default function EvalPage() {
  return <EvalRunner />;
}
