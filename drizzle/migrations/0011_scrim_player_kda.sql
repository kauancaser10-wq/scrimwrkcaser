ALTER TABLE public.scrims ADD COLUMN player_stats jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.scrims ADD CONSTRAINT scrims_player_stats_array CHECK (jsonb_typeof(player_stats) = 'array' AND jsonb_array_length(player_stats) <= 5);
COMMENT ON COLUMN public.scrims.player_stats IS 'Reviewed FPP players only, each with nick, kills, deaths and assists; unknown values are null.';