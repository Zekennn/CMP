import { useState } from "react";
import Home from "./assets/pages/Home";
import Match from "./assets/pages/Match";
import type { Match as MatchType } from "./types";

export default function App() {
  const [selectedMatch, setSelectedMatch] = useState<MatchType | null>(null);

  return selectedMatch ? (
    <Match match={selectedMatch} onBack={() => setSelectedMatch(null)} />
  ) : (
    <Home onSelect={setSelectedMatch} />
  );
}
