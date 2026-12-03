ALTER TABLE public.badges ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true;
ALTER TABLE public.trophies ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true;
ALTER TABLE public.levels ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true;
ALTER TABLE public.ranks ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true;

DROP POLICY IF EXISTS "Authenticated users can manage client requests" ON public.client_requests;
CREATE POLICY "Clients can read own requests"
ON public.client_requests FOR SELECT TO authenticated
USING (client_id = (SELECT auth.uid()));
CREATE POLICY "Clients can create own requests"
ON public.client_requests FOR INSERT TO authenticated
WITH CHECK (client_id = (SELECT auth.uid()));
CREATE POLICY "Super admins manage client requests"
ON public.client_requests FOR ALL TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'super_admin'::public.app_role)))
WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'super_admin'::public.app_role)));

DROP POLICY IF EXISTS "Authenticated users can manage software queue" ON public.auto_software_queue;
CREATE POLICY "Super admins manage software queue"
ON public.auto_software_queue FOR ALL TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'super_admin'::public.app_role)))
WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'super_admin'::public.app_role)));

DROP POLICY IF EXISTS "Authenticated can insert verification logs" ON public.license_verification_logs;

DROP POLICY IF EXISTS "Authenticated users can insert error_logs" ON public.error_logs;
CREATE POLICY "Users can insert own error logs"
ON public.error_logs FOR INSERT TO authenticated
WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "System can insert download logs" ON public.apk_download_logs;

DROP POLICY IF EXISTS "Authenticated can insert notify_me" ON public.product_notify_me;
CREATE POLICY "Users can insert own notify_me"
ON public.product_notify_me FOR INSERT TO authenticated
WITH CHECK (user_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS "Users view own notify_me" ON public.product_notify_me;
CREATE POLICY "Users view own notify_me"
ON public.product_notify_me FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Authenticated can view permissions" ON public.permissions;
CREATE POLICY "Super admins view permissions"
ON public.permissions FOR SELECT TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'super_admin'::public.app_role)));

DROP POLICY IF EXISTS "Users can create activity logs" ON public.activity_logs;
CREATE POLICY "Users can create own activity logs"
ON public.activity_logs FOR INSERT TO authenticated
WITH CHECK (performed_by = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Authenticated can view role_permission_map" ON public.role_permission_map;
CREATE POLICY "Super admins view role_permission_map"
ON public.role_permission_map FOR SELECT TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'super_admin'::public.app_role)));

DROP POLICY IF EXISTS "Authenticated users can manage billing" ON public.billing_tracker;
CREATE POLICY "Super admins manage billing"
ON public.billing_tracker FOR ALL TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'super_admin'::public.app_role)))
WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'super_admin'::public.app_role)));

DROP POLICY IF EXISTS "Authenticated users can insert audit logs" ON public.support_audit_logs;
CREATE POLICY "Actors can insert own support audit logs"
ON public.support_audit_logs FOR INSERT TO authenticated
WITH CHECK (actor_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Authenticated can view builds" ON public.apk_build_queue;
CREATE POLICY "Super admins view builds"
ON public.apk_build_queue FOR SELECT TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'super_admin'::public.app_role)));

DROP POLICY IF EXISTS "Authenticated users can manage backlinks" ON public.seo_backlinks;
CREATE POLICY "Super admins manage backlinks"
ON public.seo_backlinks FOR ALL TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'super_admin'::public.app_role)))
WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'super_admin'::public.app_role)));

DROP POLICY IF EXISTS "Authenticated users can insert violations" ON public.user_violations;
CREATE POLICY "Users can insert own violations"
ON public.user_violations FOR INSERT TO authenticated
WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Anyone can view catalog" ON public.source_code_catalog;
CREATE POLICY "Super admins view catalog"
ON public.source_code_catalog FOR SELECT TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'super_admin'::public.app_role)));

DROP POLICY IF EXISTS "System can insert tool logs" ON public.tool_execution_logs;

DROP POLICY IF EXISTS "Anyone can read tickers" ON public.marketplace_tickers;
CREATE POLICY "Anyone can read active tickers"
ON public.marketplace_tickers FOR SELECT TO public
USING (is_active IS TRUE);

DROP POLICY IF EXISTS "ams cats read auth" ON public.achievement_categories;
CREATE POLICY "Users can read active achievement categories"
ON public.achievement_categories FOR SELECT TO authenticated
USING (is_active IS TRUE);

DROP POLICY IF EXISTS "ams troph read" ON public.trophies;
CREATE POLICY "Users can read active trophies"
ON public.trophies FOR SELECT TO authenticated
USING (is_active IS TRUE);

DROP POLICY IF EXISTS "ams store read" ON public.reward_store;
CREATE POLICY "Users can read active rewards"
ON public.reward_store FOR SELECT TO authenticated
USING (is_active IS TRUE);

DROP POLICY IF EXISTS "ams lb read" ON public.leaderboards;
CREATE POLICY "Users can read global leaderboards"
ON public.leaderboards FOR SELECT TO authenticated
USING (scope = 'global');

DROP POLICY IF EXISTS "ams ranks read" ON public.ranks;
CREATE POLICY "Users can read active ranks"
ON public.ranks FOR SELECT TO authenticated
USING (is_active IS TRUE);

DROP POLICY IF EXISTS "System can update usage" ON public.ai_usage_daily;
DROP POLICY IF EXISTS "System can upsert usage" ON public.ai_usage_daily;
CREATE POLICY "Super admins manage usage records"
ON public.ai_usage_daily FOR ALL TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'super_admin'::public.app_role)))
WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'super_admin'::public.app_role)));

DROP POLICY IF EXISTS "Anyone can read active banners" ON public.marketplace_banners;
CREATE POLICY "Anyone can read active banners"
ON public.marketplace_banners FOR SELECT TO public
USING (is_active IS TRUE);

DROP POLICY IF EXISTS "ams ach read auth" ON public.achievements;
CREATE POLICY "Users can read active achievements"
ON public.achievements FOR SELECT TO authenticated
USING (status = 'active' AND archived_at IS NULL);

DROP POLICY IF EXISTS "ams chal read" ON public.challenges;
CREATE POLICY "Users can read active challenges"
ON public.challenges FOR SELECT TO authenticated
USING (is_active IS TRUE);

DROP POLICY IF EXISTS "Users can read all ratings" ON public.product_ratings;
CREATE POLICY "Users can read public product ratings"
ON public.product_ratings FOR SELECT TO authenticated
USING (
  user_id = (SELECT auth.uid())
  OR EXISTS (
    SELECT 1
    FROM public.products AS p
    WHERE p.id::text = product_ratings.product_id
      AND p.status::text = 'active'
      AND p.marketplace_visible IS TRUE
  )
);

DROP POLICY IF EXISTS "ams lvl read" ON public.levels;
CREATE POLICY "Users can read active levels"
ON public.levels FOR SELECT TO authenticated
USING (is_active IS TRUE);

DROP POLICY IF EXISTS "ams missions read" ON public.missions;
CREATE POLICY "Users can read active missions"
ON public.missions FOR SELECT TO authenticated
USING (is_active IS TRUE);

DROP POLICY IF EXISTS "ams badges read" ON public.badges;
CREATE POLICY "Users can read active badges"
ON public.badges FOR SELECT TO authenticated
USING (is_active IS TRUE);

DROP POLICY IF EXISTS "Authenticated users can read APKs" ON storage.objects;
CREATE POLICY "Users can read owned APK assets"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'apks'
  AND (
    (SELECT public.has_role((SELECT auth.uid()), 'super_admin'::public.app_role))
    OR (storage.foldername(name))[1] = (SELECT auth.uid())::text
    OR (storage.foldername(name))[2] = (SELECT auth.uid())::text
  )
);
DROP POLICY IF EXISTS "Authenticated users can upload APKs" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can delete own APKs" ON storage.objects;

DROP POLICY IF EXISTS "Users can upload support media" ON storage.objects;
CREATE POLICY "Users can upload support media"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'support-media'
  AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
);
