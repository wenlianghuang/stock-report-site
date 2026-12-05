-- Allow each user to remove their own holdings after selling out.

drop policy if exists "Users delete own holdings" on public.holdings;
create policy "Users delete own holdings"
  on public.holdings for delete
  using (auth.uid() = user_id);
