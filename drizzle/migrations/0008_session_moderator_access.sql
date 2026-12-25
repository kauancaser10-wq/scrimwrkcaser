CREATE TABLE public.moderator_sessions (session_id uuid PRIMARY KEY, user_id uuid NOT NULL, code_hash bytea NOT NULL);
CREATE INDEX moderator_sessions_user_idx ON public.moderator_sessions(user_id);
GRANT ALL ON public.moderator_sessions TO service_role;
ALTER TABLE public.moderator_sessions ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid,_role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=_user_id AND role=_role) OR (_role='moderator' AND _user_id=auth.uid() AND EXISTS(SELECT 1 FROM public.moderator_sessions s JOIN public.moderator_invite i ON i.singleton AND i.code_hash=s.code_hash WHERE s.user_id=_user_id AND s.session_id::text=auth.jwt()->>'session_id' AND i.expires_at>now()));
$$;
CREATE FUNCTION public.set_moderator_code(new_code text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'moderator') THEN RAISE EXCEPTION 'Unauthorized'; END IF;
IF length(trim(new_code))<12 OR length(trim(new_code))>128 THEN RAISE EXCEPTION 'Code must have 12 to 128 characters'; END IF;
INSERT INTO public.moderator_invite(singleton,code_hash,expires_at) VALUES(true,sha256(convert_to(trim(new_code),'UTF8')),'infinity') ON CONFLICT(singleton) DO UPDATE SET code_hash=excluded.code_hash,expires_at=excluded.expires_at;
END $$;
CREATE OR REPLACE FUNCTION public.generate_moderator_invite() RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE code text;
BEGIN
IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'moderator') THEN RAISE EXCEPTION 'Unauthorized'; END IF;
code:=replace(gen_random_uuid()::text,'-','')||replace(gen_random_uuid()::text,'-','');
INSERT INTO public.moderator_invite(singleton,code_hash,expires_at) VALUES(true,sha256(convert_to(code,'UTF8')),'infinity') ON CONFLICT(singleton) DO UPDATE SET code_hash=excluded.code_hash,expires_at=excluded.expires_at;
RETURN code;
END $$;
CREATE OR REPLACE FUNCTION public.redeem_moderator_invite(invite_code text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE sid uuid; stored_hash bytea;
BEGIN
IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
IF length(trim(invite_code))<12 OR length(trim(invite_code))>128 THEN RETURN false; END IF;
sid:=(auth.jwt()->>'session_id')::uuid;
IF sid IS NULL THEN RETURN false; END IF;
SELECT code_hash INTO stored_hash FROM public.moderator_invite WHERE singleton AND code_hash=sha256(convert_to(trim(invite_code),'UTF8')) AND expires_at>now() FOR SHARE;
IF NOT FOUND THEN RETURN false; END IF;
INSERT INTO public.moderator_sessions(session_id,user_id,code_hash) VALUES(sid,auth.uid(),stored_hash) ON CONFLICT(session_id) DO UPDATE SET code_hash=excluded.code_hash WHERE public.moderator_sessions.user_id=auth.uid();
RETURN true;
END $$;
CREATE FUNCTION public.enter_team_as_member() RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
INSERT INTO public.user_roles(user_id,role) VALUES(auth.uid(),'member') ON CONFLICT(user_id,role) DO NOTHING;
END $$;
REVOKE ALL ON FUNCTION public.set_moderator_code(text),public.enter_team_as_member() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.set_moderator_code(text),public.enter_team_as_member() TO authenticated,service_role;