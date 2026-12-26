REVOKE ALL ON public.team_access_requests FROM anon;
REVOKE INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER ON public.team_access_requests FROM authenticated;
GRANT SELECT ON public.team_access_requests TO authenticated;