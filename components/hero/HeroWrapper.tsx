"use client";

import { useState } from "react";
import HeroUI, { SearchFilter } from "./HeroUI";
import Highlights from "./Highlights";
import Explainer from "./Explainer";
import MatchesSection from "@/components/matches/MatchesSection";
import PlanOffer from "@/components/matches/PlanOffer";
import MatchWish from "@/components/matches/MatchWish";

export default function HeroWrapper() {
  const [heroFilter, setHeroFilter] = useState<SearchFilter | null>(null);

  function showMatch(filter: SearchFilter) {
    setHeroFilter(filter);
    document.getElementById("zapasy")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <>
      <HeroUI onSearch={setHeroFilter} />
      <Highlights onSelect={showMatch} />
      <Explainer />
      <MatchesSection heroFilter={heroFilter} onClearFilter={() => setHeroFilter(null)} />
      <PlanOffer />
      <MatchWish />
    </>
  );
}
