import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { ChampionLabel } from "@/components/champion-portrait";
import { parseList } from "@/lib/scrims";
import { findChampion } from "@/lib/wildrift-champions";

it("automatically shows champion portraits for typed bans", () => {
  const bans = parseList('ahri, lee sin, kai"sa, k"sante');
  render(<div>{bans.map((name) => <ChampionLabel key={name} name={name} />)}</div>);

  for (const name of ["Ahri", "Lee Sin", "Kaisa", "Ksante"]) {
    const champion = findChampion(name);
    expect(champion).toBeDefined();
    expect(screen.getByRole("img", { name })).toHaveAttribute("src", champion?.image);
  }
});