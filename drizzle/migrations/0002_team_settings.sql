CREATE TABLE public.team_settings (
  owner_id uuid PRIMARY KEY DEFAULT auth.uid(),
  bans_since date NOT NULL
);

GRANT SELECT, INSERT, UPDATE ON public.team_settings TO authenticated;
GRANT ALL ON public.team_settings TO service_role;

ALTER TABLE public.team_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners read their settings" ON public.team_settings
  FOR SELECT TO authenticated USING (owner_id = (select auth.uid()));
CREATE POLICY "Owners add their settings" ON public.team_settings
  FOR INSERT TO authenticated WITH CHECK (owner_id = (select auth.uid()));
CREATE POLICY "Owners change their settings" ON public.team_settings
  FOR UPDATE TO authenticated USING (owner_id = (select auth.uid())) WITH CHECK (owner_id = (select auth.uid()));