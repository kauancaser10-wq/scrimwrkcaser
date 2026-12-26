CREATE TABLE public.team_access_requests (user_id uuid PRIMARY KEY, email text NOT NULL, requested_at timestamptz NOT NULL DEFAULT now(), approved_at timestamptz);
CREATE INDEX team_access_requests_pending_idx ON public.team_access_requests(requested_at,user_id) WHERE approved_at IS NULL;
GRANT SELECT ON public.team_access_requests TO authenticated;
GRANT ALL ON public.team_access_requests TO service_role;
ALTER TABLE public.team_access_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own request or moderator requests" ON public.team_access_requests FOR SELECT TO authenticated USING (user_id=(select auth.uid()) OR public.has_role((select auth.uid()),'moderator'));
CREATE OR REPLACE FUNCTION public.enter_team_as_member() RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
IF public.has_role(auth.uid(),'member') OR public.has_role(auth.uid(),'moderator') THEN RETURN; END IF;
INSERT INTO public.team_access_requests(user_id,email) VALUES(auth.uid(),coalesce(auth.jwt()->>'email','Conta conectada')) ON CONFLICT(user_id) DO NOTHING;
END $$;
CREATE FUNCTION public.approve_team_member(request_user_id uuid) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'moderator') THEN RAISE EXCEPTION 'Unauthorized'; END IF;
PERFORM 1 FROM public.team_access_requests WHERE user_id=request_user_id AND approved_at IS NULL FOR UPDATE;
IF NOT FOUND THEN RETURN false; END IF;
INSERT INTO public.user_roles(user_id,role) VALUES(request_user_id,'member') ON CONFLICT(user_id,role) DO NOTHING;
UPDATE public.team_access_requests SET approved_at=now() WHERE user_id=request_user_id;
RETURN true;
END $$;
CREATE OR REPLACE FUNCTION public.redeem_moderator_invite(invite_code text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE sid uuid; stored_hash bytea;
BEGIN
IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
IF NOT public.has_role(auth.uid(),'member') THEN RETURN false; END IF;
IF length(trim(invite_code))<12 OR length(trim(invite_code))>128 THEN RETURN false; END IF;
sid:=(auth.jwt()->>'session_id')::uuid;
IF sid IS NULL THEN RETURN false; END IF;
SELECT code_hash INTO stored_hash FROM public.moderator_invite WHERE singleton AND code_hash=sha256(convert_to(trim(invite_code),'UTF8')) AND expires_at>now() FOR SHARE;
IF NOT FOUND THEN RETURN false; END IF;
INSERT INTO public.moderator_sessions(session_id,user_id,code_hash) VALUES(sid,auth.uid(),stored_hash) ON CONFLICT(session_id) DO UPDATE SET code_hash=excluded.code_hash WHERE public.moderator_sessions.user_id=auth.uid();
RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.approve_team_member(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.approve_team_member(uuid) TO authenticated,service_role;