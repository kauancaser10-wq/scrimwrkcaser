CREATE TABLE public.scrims (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  played_on date,
  opponent text NOT NULL DEFAULT '',
  side text NOT NULL DEFAULT 'Azul' CHECK (side IN ('Azul', 'Vermelho')),
  result text NOT NULL DEFAULT 'Derrota' CHECK (result IN ('Vitória', 'Derrota')),
  our_picks text[] NOT NULL DEFAULT '{}',
  enemy_picks text[] NOT NULL DEFAULT '{}',
  our_bans text[] NOT NULL DEFAULT '{}',
  enemy_bans text[] NOT NULL DEFAULT '{}',
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX scrims_user_created_idx ON public.scrims (user_id, created_at DESC, id DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.scrims TO authenticated;
GRANT ALL ON public.scrims TO service_role;

ALTER TABLE public.scrims ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners read their scrims" ON public.scrims
  FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Owners add their scrims" ON public.scrims
  FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Owners change their scrims" ON public.scrims
  FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Owners delete their scrims" ON public.scrims
  FOR DELETE TO authenticated USING (user_id = (select auth.uid()));