CREATE TABLE public.champion_matchups (champion_key text PRIMARY KEY CHECK (champion_key ~ '^[a-z0-9]+$'), good_against text[] NOT NULL DEFAULT '{}', bad_against text[] NOT NULL DEFAULT '{}', CHECK (cardinality(good_against)<=144 AND cardinality(bad_against)<=144));
GRANT SELECT,INSERT,UPDATE,DELETE ON public.champion_matchups TO authenticated;
GRANT ALL ON public.champion_matchups TO service_role;
ALTER TABLE public.champion_matchups ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Team reads matchups" ON public.champion_matchups FOR SELECT TO authenticated USING (public.has_role((select auth.uid()),'member') OR public.has_role((select auth.uid()),'moderator'));
CREATE POLICY "Moderators insert matchups" ON public.champion_matchups FOR INSERT TO authenticated WITH CHECK (public.has_role((select auth.uid()),'moderator'));
CREATE POLICY "Moderators update matchups" ON public.champion_matchups FOR UPDATE TO authenticated USING (public.has_role((select auth.uid()),'moderator')) WITH CHECK (public.has_role((select auth.uid()),'moderator'));
CREATE POLICY "Moderators delete matchups" ON public.champion_matchups FOR DELETE TO authenticated USING (public.has_role((select auth.uid()),'moderator'));
INSERT INTO public.champion_matchups (champion_key,bad_against) VALUES ('leesin',ARRAY['poppy','nunu','skarner','vi']);
CREATE FUNCTION public.team_meta_stats() RETURNS TABLE (champion_key text, champion_name text, our_picks bigint, our_wins bigint, enemy_games bigint, enemy_losses bigint, games_banned bigint, games_appeared bigint, total_games bigint) LANGUAGE sql STABLE SECURITY INVOKER SET search_path=public AS $$
 WITH events AS (
 SELECT s.id,s.result,p.name,'our'::text AS kind FROM public.scrims s CROSS JOIN LATERAL unnest(s.our_picks) p(name)
 UNION ALL SELECT s.id,s.result,p.name,'enemy' FROM public.scrims s CROSS JOIN LATERAL unnest(s.enemy_picks) p(name)
 UNION ALL SELECT s.id,s.result,p.name,'ban' FROM public.scrims s CROSS JOIN LATERAL unnest(s.our_bans || s.enemy_bans) p(name)
 ), keyed AS (SELECT *,regexp_replace(lower(name),'[^a-z0-9]','','g') AS key FROM events WHERE trim(name)<>'')
 SELECT key,min(name),count(*) FILTER (WHERE kind='our'),count(*) FILTER (WHERE kind='our' AND result='Vitória'),count(*) FILTER (WHERE kind='enemy'),count(*) FILTER (WHERE kind='enemy' AND result='Derrota'),count(DISTINCT id) FILTER (WHERE kind='ban'),count(DISTINCT id),(SELECT count(*) FROM public.scrims) FROM keyed GROUP BY key;
$$;
REVOKE ALL ON FUNCTION public.team_meta_stats() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.team_meta_stats() TO authenticated,service_role;