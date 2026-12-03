import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const migrationPath = resolve(
  process.cwd(),
  'drizzle/migrations/0000_tighten_selected_security_findings.sql',
);
const migration = readFileSync(migrationPath, 'utf8').replace(/\s+/g, ' ').trim();

const policyRules = [
  {
    name: 'client requests are readable by their owner',
    sql: 'CREATE POLICY "Clients can read own requests" ON public.client_requests FOR SELECT TO authenticated USING (client_id = (SELECT auth.uid()));',
  },
  {
    name: 'client requests can be created only for their owner',
    sql: 'CREATE POLICY "Clients can create own requests" ON public.client_requests FOR INSERT TO authenticated WITH CHECK (client_id = (SELECT auth.uid()));',
  },
  {
    name: 'super admins manage client requests',
    sql: "CREATE POLICY \"Super admins manage client requests\" ON public.client_requests FOR ALL TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'super_admin'::public.app_role))) WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'super_admin'::public.app_role)));",
  },
  {
    name: 'the software queue is super-admin managed',
    sql: "CREATE POLICY \"Super admins manage software queue\" ON public.auto_software_queue FOR ALL TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'super_admin'::public.app_role))) WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'super_admin'::public.app_role)));",
  },
  {
    name: 'clients cannot insert license verification logs directly',
    sql: 'DROP POLICY IF EXISTS "Authenticated can insert verification logs" ON public.license_verification_logs;',
  },
  {
    name: 'error logs are insertable only for their owner',
    sql: 'CREATE POLICY "Users can insert own error logs" ON public.error_logs FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));',
  },
  {
    name: 'clients cannot forge APK download logs directly',
    sql: 'DROP POLICY IF EXISTS "System can insert download logs" ON public.apk_download_logs;',
  },
  {
    name: 'notification requests are insertable only for their owner',
    sql: 'CREATE POLICY "Users can insert own notify_me" ON public.product_notify_me FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));',
  },
  {
    name: 'notification requests are readable only by their owner',
    sql: 'CREATE POLICY "Users view own notify_me" ON public.product_notify_me FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));',
  },
  {
    name: 'permission definitions are super-admin only',
    sql: "CREATE POLICY \"Super admins view permissions\" ON public.permissions FOR SELECT TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'super_admin'::public.app_role)));",
  },
  {
    name: 'activity records cannot impersonate another actor',
    sql: 'CREATE POLICY "Users can create own activity logs" ON public.activity_logs FOR INSERT TO authenticated WITH CHECK (performed_by = (SELECT auth.uid()));',
  },
  {
    name: 'role permission mappings are super-admin only',
    sql: "CREATE POLICY \"Super admins view role_permission_map\" ON public.role_permission_map FOR SELECT TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'super_admin'::public.app_role)));",
  },
  {
    name: 'billing records are super-admin managed',
    sql: "CREATE POLICY \"Super admins manage billing\" ON public.billing_tracker FOR ALL TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'super_admin'::public.app_role))) WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'super_admin'::public.app_role)));",
  },
  {
    name: 'support audit entries cannot impersonate another actor',
    sql: 'CREATE POLICY "Actors can insert own support audit logs" ON public.support_audit_logs FOR INSERT TO authenticated WITH CHECK (actor_id = (SELECT auth.uid()));',
  },
  {
    name: 'build queue records are super-admin only',
    sql: "CREATE POLICY \"Super admins view builds\" ON public.apk_build_queue FOR SELECT TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'super_admin'::public.app_role)));",
  },
  {
    name: 'backlink records are super-admin managed',
    sql: "CREATE POLICY \"Super admins manage backlinks\" ON public.seo_backlinks FOR ALL TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'super_admin'::public.app_role))) WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'super_admin'::public.app_role)));",
  },
  {
    name: 'violation entries are insertable only for their owner',
    sql: 'CREATE POLICY "Users can insert own violations" ON public.user_violations FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));',
  },
  {
    name: 'source catalog reads are super-admin only',
    sql: "CREATE POLICY \"Super admins view catalog\" ON public.source_code_catalog FOR SELECT TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'super_admin'::public.app_role)));",
  },
  {
    name: 'clients cannot insert tool execution logs directly',
    sql: 'DROP POLICY IF EXISTS "System can insert tool logs" ON public.tool_execution_logs;',
  },
  {
    name: 'only active marketplace tickers are visible',
    sql: 'CREATE POLICY "Anyone can read active tickers" ON public.marketplace_tickers FOR SELECT TO public USING (is_active IS TRUE);',
  },
  {
    name: 'only active achievement categories are visible',
    sql: 'CREATE POLICY "Users can read active achievement categories" ON public.achievement_categories FOR SELECT TO authenticated USING (is_active IS TRUE);',
  },
  {
    name: 'only active trophies are visible',
    sql: 'CREATE POLICY "Users can read active trophies" ON public.trophies FOR SELECT TO authenticated USING (is_active IS TRUE);',
  },
  {
    name: 'only active rewards are visible',
    sql: 'CREATE POLICY "Users can read active rewards" ON public.reward_store FOR SELECT TO authenticated USING (is_active IS TRUE);',
  },
  {
    name: 'only global leaderboard rows are visible',
    sql: "CREATE POLICY \"Users can read global leaderboards\" ON public.leaderboards FOR SELECT TO authenticated USING (scope = 'global');",
  },
  {
    name: 'only active ranks are visible',
    sql: 'CREATE POLICY "Users can read active ranks" ON public.ranks FOR SELECT TO authenticated USING (is_active IS TRUE);',
  },
  {
    name: 'AI usage records are writable only by super admins',
    sql: "CREATE POLICY \"Super admins manage usage records\" ON public.ai_usage_daily FOR ALL TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'super_admin'::public.app_role))) WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'super_admin'::public.app_role)));",
  },
  {
    name: 'only active marketplace banners are visible',
    sql: 'CREATE POLICY "Anyone can read active banners" ON public.marketplace_banners FOR SELECT TO public USING (is_active IS TRUE);',
  },
  {
    name: 'only active non-archived achievements are visible',
    sql: "CREATE POLICY \"Users can read active achievements\" ON public.achievements FOR SELECT TO authenticated USING (status = 'active' AND archived_at IS NULL);",
  },
  {
    name: 'only active challenges are visible',
    sql: 'CREATE POLICY "Users can read active challenges" ON public.challenges FOR SELECT TO authenticated USING (is_active IS TRUE);',
  },
  {
    name: 'ratings are visible only for public products or their owner',
    sql: "CREATE POLICY \"Users can read public product ratings\" ON public.product_ratings FOR SELECT TO authenticated USING ( user_id = (SELECT auth.uid()) OR EXISTS ( SELECT 1 FROM public.products AS p WHERE p.id::text = product_ratings.product_id AND p.status::text = 'active' AND p.marketplace_visible IS TRUE ) );",
  },
  {
    name: 'only active levels are visible',
    sql: 'CREATE POLICY "Users can read active levels" ON public.levels FOR SELECT TO authenticated USING (is_active IS TRUE);',
  },
  {
    name: 'only active missions are visible',
    sql: 'CREATE POLICY "Users can read active missions" ON public.missions FOR SELECT TO authenticated USING (is_active IS TRUE);',
  },
  {
    name: 'only active badges are visible',
    sql: 'CREATE POLICY "Users can read active badges" ON public.badges FOR SELECT TO authenticated USING (is_active IS TRUE);',
  },
  {
    name: 'APK assets are readable only by owners or super admins',
    sql: "CREATE POLICY \"Users can read owned APK assets\" ON storage.objects FOR SELECT TO authenticated USING ( bucket_id = 'apks' AND ( (SELECT public.has_role((SELECT auth.uid()), 'super_admin'::public.app_role)) OR (storage.foldername(name))[1] = (SELECT auth.uid())::text OR (storage.foldername(name))[2] = (SELECT auth.uid())::text ) );",
  },
  {
    name: 'unrestricted APK uploads are removed',
    sql: 'DROP POLICY IF EXISTS "Authenticated users can upload APKs" ON storage.objects;',
  },
  {
    name: 'unrestricted APK deletion is removed',
    sql: 'DROP POLICY IF EXISTS "Authenticated users can delete own APKs" ON storage.objects;',
  },
  {
    name: 'support media uploads are bound to the user folder',
    sql: "CREATE POLICY \"Users can upload support media\" ON storage.objects FOR INSERT TO authenticated WITH CHECK ( bucket_id = 'support-media' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text );",
  },
  {
    name: 'shared catalogs receive explicit visibility fields',
    sql: 'ALTER TABLE public.badges ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true; ALTER TABLE public.trophies ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true; ALTER TABLE public.levels ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true; ALTER TABLE public.ranks ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true;',
  },
];

describe('selected security policy migration', () => {
  for (const rule of policyRules) {
    it(rule.name, () => {
      expect(migration).toContain(rule.sql);
    });
  }
});