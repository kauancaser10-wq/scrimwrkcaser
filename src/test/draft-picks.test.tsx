import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { DraftPicks } from "@/components/draft-picks";

it("edits a lane without changing the other picks", () => {
  function Form() {
    const [values, setValues] = useState(["Gwen", "", "", "", "Lulu"]);
    return <DraftPicks title="Nossos Picks" values={values} onChange={setValues} />;
  }
  render(<Form />);
  fireEvent.change(screen.getByRole("textbox", { name: "Nossos Picks — Jungle" }), { target: { value: "Lee Sin" } });
  expect(screen.getByRole("textbox", { name: "Nossos Picks — Jungle" })).toHaveValue("Lee Sin");
  expect(screen.getByRole("textbox", { name: "Nossos Picks — Top" })).toHaveValue("Gwen");
  expect(screen.getByRole("textbox", { name: "Nossos Picks — Suporte" })).toHaveValue("Lulu");
});