ALTER TABLE public.scrims
  ADD COLUMN format text NOT NULL DEFAULT 'Scrim' CHECK (format IN ('Scrim', 'MD3', 'Camp')),
  ADD COLUMN series_id uuid,
  ADD COLUMN game_number integer NOT NULL DEFAULT 1,
  ADD COLUMN image_path text;

CREATE POLICY "Owners read their scrim images" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'scrim-images' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY "Owners add their scrim images" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'scrim-images' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY "Owners delete their scrim images" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'scrim-images' AND (storage.foldername(name))[1] = (select auth.uid())::text);