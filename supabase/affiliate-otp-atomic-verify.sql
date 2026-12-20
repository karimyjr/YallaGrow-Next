-- Atomic OTP verify + consume, run once in Supabase SQL Editor.
--
-- Fixes a TOCTOU race in the previous verify-otp flow: SELECT → check
-- attempts → UPDATE increments were three separate round trips, so two
-- concurrent requests could both pass the "attempts < MAX" check before
-- either wrote. 100 concurrent guesses on a 4-digit OTP window = ~5%
-- hit rate per code, per email, per minute.
--
-- This function does the SELECT, the ceiling check, the hash compare,
-- and the consume/increment inside a single transaction with FOR UPDATE
-- row lock. Parallel calls serialize on the row; the second call sees
-- the first call's increment.
--
-- SECURITY DEFINER lets this run under the function owner's privileges
-- so the service-role key is still the only thing with read access.

create or replace function public.verify_and_consume_otp(
  p_email text,
  p_code_hash text,
  p_max_attempts int default 5
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_otp record;
  v_now timestamptz := now();
  v_new_attempts int;
begin
  -- Lock the most recent unused row for this email. Parallel calls
  -- block here until the holder commits.
  select id, code_hash, attempts, expires_at
  into v_otp
  from public.affiliate_otp_codes
  where email = p_email
    and used = false
  order by created_at desc
  limit 1
  for update;

  if not found then
    return jsonb_build_object('status', 'no_code');
  end if;

  if v_otp.expires_at < v_now then
    return jsonb_build_object('status', 'expired');
  end if;

  if v_otp.attempts >= p_max_attempts then
    update public.affiliate_otp_codes set used = true where id = v_otp.id;
    return jsonb_build_object('status', 'locked_out');
  end if;

  if v_otp.code_hash = p_code_hash then
    -- Burn the code immediately so it can never be reused.
    update public.affiliate_otp_codes set used = true where id = v_otp.id;
    return jsonb_build_object('status', 'ok');
  end if;

  v_new_attempts := v_otp.attempts + 1;
  update public.affiliate_otp_codes
    set attempts = v_new_attempts,
        used = (v_new_attempts >= p_max_attempts)
    where id = v_otp.id;

  return jsonb_build_object(
    'status', 'wrong',
    'remaining', greatest(0, p_max_attempts - v_new_attempts)
  );
end;
$$;

-- Only the service role (what our server runs as) should be able to call this.
revoke all on function public.verify_and_consume_otp(text, text, int) from public;
grant execute on function public.verify_and_consume_otp(text, text, int) to service_role;
