-- PROPOSED ONLY: Do not run directly in production.
-- Review and verify on a separate test database with an existing admin and non-admin.
-- Preserve every existing row, bucket and public SELECT policy.
-- Existing admin_users policy lets an authenticated user read only their own row.
begin;
create policy "Admin can read all products" on public.products for select to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()) and a.role = 'admin'));
create policy "Admin can insert products" on public.products for insert to authenticated
  with check (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()) and a.role = 'admin'));
create policy "Admin can update products" on public.products for update to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()) and a.role = 'admin'))
  with check (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()) and a.role = 'admin'));
create policy "Admin can read all events" on public.events for select to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()) and a.role = 'admin'));
create policy "Admin can review events" on public.events for update to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()) and a.role = 'admin'))
  with check (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()) and a.role = 'admin'));
create policy "Admin can read all event sources" on public.event_sources for select to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()) and a.role = 'admin'));
create policy "Admin can upload new product images" on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and (storage.foldername(name))[1] = 'admin'
    and exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()) and a.role = 'admin'));
commit;
-- No delete policies; uploads use new UUID object paths, never upsert.
-- Enable NEXT_PUBLIC_ADMIN_WRITES_ENABLED=true only after isolated verification.
