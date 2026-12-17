import 'dotenv/config';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { getSupabase } from '../src/server/supabase';

async function main(): Promise<void> {
  const email = process.env.MEDIGO_BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase();
  const name = process.env.MEDIGO_BOOTSTRAP_ADMIN_NAME?.trim();
  const password = process.env.MEDIGO_BOOTSTRAP_ADMIN_PASSWORD;

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Set MEDIGO_BOOTSTRAP_ADMIN_EMAIL to a valid email address.');
  }
  if (!name || name.length < 2 || name.length > 100) {
    throw new Error('Set MEDIGO_BOOTSTRAP_ADMIN_NAME to the real administrator name (2–100 characters).');
  }
  if (!password || password.length < 20) {
    throw new Error('Set MEDIGO_BOOTSTRAP_ADMIN_PASSWORD to a unique password of at least 20 characters.');
  }

  const supabase = getSupabase();
  if (!supabase) {
    throw new Error('SUPABASE_URL and a server-only SUPABASE_SERVICE_ROLE_KEY (legacy service_role JWT or sb_secret_ key) are required.');
  }

  const { data: admins, error: adminsError } = await supabase
    .from('users')
    .select('id')
    .eq('role', 'ADMIN')
    .limit(1);
  if (adminsError) {
    throw new Error('Could not check for an existing administrator. Confirm that the MediGo database schema has been applied.');
  }
  if (admins && admins.length > 0) {
    throw new Error('An administrator account already exists. Bootstrap is one-time and will not create another administrator.');
  }

  const { data: existingUser, error: emailError } = await supabase
    .from('users')
    .select('id')
    .eq('email', email)
    .maybeSingle();
  if (emailError) throw new Error('Could not check whether the administrator email is already registered.');
  if (existingUser) throw new Error('That email address is already associated with an account.');

  const passwordHash = await bcrypt.hash(password, 12);
  const id = `USR-ADM-${crypto.randomUUID()}`;
  const { error: insertError } = await supabase.from('users').insert({
    id,
    email,
    name,
    role: 'ADMIN',
    password_hash: passwordHash,
    active: true,
    must_change_password: true,
    token_version: 0,
    created_at: new Date().toISOString(),
  });

  if (insertError) {
    throw new Error('The initial administrator account could not be durably created.');
  }

  console.log(`Created the first MediGo administrator account for ${email}.`);
  console.log('Log in and change the password immediately. Remove the bootstrap environment variables from your shell/deployment after this one-time operation.');
}

main().catch(error => {
  console.error(`MediGo admin bootstrap failed: ${error instanceof Error ? error.message : 'Unexpected error'}`);
  process.exitCode = 1;
});
