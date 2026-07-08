-- สร้าง Super Admin เริ่มต้น
-- Email: admin@pscare.com
-- Password: pscare123
--
-- รันใน Supabase Dashboard → SQL Editor → Run

-- เปิดใช้ extension สำหรับ hash รหัสผ่าน
create extension if not exists pgcrypto;

do $$
declare
  v_user_id uuid;
  v_email text := 'admin@pscare.com';
  v_password text := 'pscare123';
begin
  -- ถ้ามี user นี้อยู่แล้ว ให้เปลี่ยน role เป็น super_admin
  select id into v_user_id
  from auth.users
  where email = v_email;

  if v_user_id is not null then
    update public.profiles
    set
      role = 'super_admin',
      full_name = coalesce(full_name, 'PS Care Admin'),
      is_active = true,
      updated_at = now()
    where id = v_user_id;

    raise notice 'User already exists — updated role to super_admin for %', v_email;
    return;
  end if;

  v_user_id := gen_random_uuid();

  -- สร้าง user ใน auth.users
  insert into auth.users (
    id,
    instance_id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at,
    confirmation_token,
    email_change,
    email_change_token_new,
    recovery_token
  ) values (
    v_user_id,
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    v_email,
    crypt(v_password, gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"],"role":"super_admin"}'::jsonb,
    '{"full_name":"PS Care Admin"}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    ''
  );

  -- สร้าง identity (จำเป็นสำหรับ login ด้วย email)
  insert into auth.identities (
    id,
    user_id,
    identity_data,
    provider,
    provider_id,
    last_sign_in_at,
    created_at,
    updated_at
  ) values (
    gen_random_uuid(),
    v_user_id,
    jsonb_build_object(
      'sub', v_user_id::text,
      'email', v_email,
      'email_verified', true
    ),
    'email',
    v_user_id::text,
    now(),
    now(),
    now()
  );

  -- trigger on_auth_user_created จะสร้าง profiles อัตโนมัติ
  -- แต่เผื่อไว้ถ้า trigger ไม่ทำงาน
  insert into public.profiles (id, email, full_name, role, is_active)
  values (v_user_id, v_email, 'PS Care Admin', 'super_admin', true)
  on conflict (id) do update
  set
    role = 'super_admin',
    full_name = excluded.full_name,
    is_active = true,
    updated_at = now();

  raise notice 'Created super_admin: %', v_email;
end $$;

-- ตรวจสอบผลลัพธ์
select
  u.email,
  p.full_name,
  p.role,
  p.is_active,
  u.email_confirmed_at is not null as email_confirmed
from auth.users u
join public.profiles p on p.id = u.id
where u.email = 'admin@pscare.com';
