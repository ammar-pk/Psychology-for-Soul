
create policy "Clients upload own payment proofs" on storage.objects for insert to authenticated
  with check (bucket_id = 'payment-proofs' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Owner or staff reads payment proofs" on storage.objects for select to authenticated
  using (bucket_id = 'payment-proofs' and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.is_staff())));

insert into public.invitations (email, role) values ('ammarbaloch786@gmail.com', 'admin');
