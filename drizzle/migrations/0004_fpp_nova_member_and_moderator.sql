CREATE TYPE public.app_role AS ENUM ('moderator', 'member');
CREATE TABLE public.user_roles (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 role public.app_role NOT NULL,
 UNIQUE(user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role) $$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
DROP POLICY "Owners read their scrims" ON public.scrims;
DROP POLICY "Owners add their scrims" ON public.scrims;
DROP POLICY "Owners change their scrims" ON public.scrims;
DROP POLICY "Owners delete their scrims" ON public.scrims;
CREATE POLICY "Members view team scrims" ON public.scrims FOR SELECT TO authenticated USING (true);
CREATE POLICY "Moderators add games" ON public.scrims FOR INSERT TO authenticated WITH CHECK ((select public.has_role(auth.uid(), 'moderator')) AND user_id = (select auth.uid()));
CREATE POLICY "Moderators change games" ON public.scrims FOR UPDATE TO authenticated USING ((select public.has_role(auth.uid(), 'moderator'))) WITH CHECK ((select public.has_role(auth.uid(), 'moderator')));
CREATE POLICY "Moderators delete games" ON public.scrims FOR DELETE TO authenticated USING ((select public.has_role(auth.uid(), 'moderator')));
DROP POLICY "Owners read their scrim images" ON storage.objects;
DROP POLICY "Owners add their scrim images" ON storage.objects;
DROP POLICY "Owners delete their scrim images" ON storage.objects;
CREATE POLICY "Members view team images" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'scrim-images');
CREATE POLICY "Moderators upload team images" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'scrim-images' AND (storage.foldername(name))[1] = (select auth.uid())::text AND (select public.has_role(auth.uid(), 'moderator')));
CREATE POLICY "Moderators remove team images" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'scrim-images' AND (select public.has_role(auth.uid(), 'moderator')));
DROP POLICY "Owners read their settings" ON public.team_settings;
DROP POLICY "Owners add their settings" ON public.team_settings;
DROP POLICY "Owners change their settings" ON public.team_settings;
CREATE POLICY "Members view team settings" ON public.team_settings FOR SELECT TO authenticated USING (true);
CREATE POLICY "Moderators add settings" ON public.team_settings FOR INSERT TO authenticated WITH CHECK ((select public.has_role(auth.uid(), 'moderator')));
CREATE POLICY "Moderators change settings" ON public.team_settings FOR UPDATE TO authenticated USING ((select public.has_role(auth.uid(), 'moderator'))) WITH CHECK ((select public.has_role(auth.uid(), 'moderator')));