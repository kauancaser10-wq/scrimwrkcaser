CREATE TABLE public.moderator_invite (singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton), code_hash bytea NOT NULL, expires_at timestamptz NOT NULL);
GRANT ALL ON public.moderator_invite TO service_role;
ALTER TABLE public.moderator_invite ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION public.generate_moderator_invite() RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE code text;
BEGIN
IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'moderator') THEN RAISE EXCEPTION 'Unauthorized'; END IF;
code := replace(gen_random_uuid()::text,'-','') || replace(gen_random_uuid()::text,'-','');
INSERT INTO public.moderator_invite(singleton,code_hash,expires_at) VALUES(true,sha256(convert_to(code,'UTF8')),now()+interval '7 days') ON CONFLICT(singleton) DO UPDATE SET code_hash=excluded.code_hash,expires_at=excluded.expires_at;
RETURN code;
END $$;
CREATE FUNCTION public.redeem_moderator_invite(invite_code text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
IF length(trim(invite_code))<>64 THEN RETURN false; END IF;
PERFORM 1 FROM public.moderator_invite WHERE singleton=true AND code_hash=sha256(convert_to(trim(invite_code),'UTF8')) AND expires_at>now() FOR SHARE;
IF NOT FOUND THEN RETURN false; END IF;
INSERT INTO public.user_roles(user_id,role) VALUES(auth.uid(),'moderator') ON CONFLICT(user_id,role) DO NOTHING;
RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.generate_moderator_invite() FROM PUBLIC,anon;
REVOKE ALL ON FUNCTION public.redeem_moderator_invite(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.generate_moderator_invite(),public.redeem_moderator_invite(text) TO authenticated,service_role;