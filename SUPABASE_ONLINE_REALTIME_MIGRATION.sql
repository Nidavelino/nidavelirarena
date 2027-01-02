-- Private Supabase Realtime channel access for the two members of an online room.
-- Channel topic format: arena:<room_code>. Only authenticated room members can
-- subscribe to or publish ephemeral signaling messages (WebRTC offer/answer/ICE).

create policy "Room members can receive online broadcasts"
on realtime.messages
for select
to authenticated
using (
  realtime.messages.extension = 'broadcast'
  and exists (
    select 1
    from public.online_rooms r
    where ('arena:' || r.room_code) = (select realtime.topic())
      and ((select auth.uid()) = r.host_user_id or (select auth.uid()) = r.guest_user_id)
  )
);

create policy "Room members can send online broadcasts"
on realtime.messages
for insert
to authenticated
with check (
  realtime.messages.extension = 'broadcast'
  and exists (
    select 1
    from public.online_rooms r
    where ('arena:' || r.room_code) = (select realtime.topic())
      and ((select auth.uid()) = r.host_user_id or (select auth.uid()) = r.guest_user_id)
  )
);
