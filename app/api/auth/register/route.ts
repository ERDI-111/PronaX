import { NextRequest, NextResponse } from 'next/server';
import { UserStore } from '@/lib/auth/user-store';
import { ActivityLogger } from '@/lib/logs/store';

function cleanEnv(value: string | undefined): string {
  return (value || '').trim().replace(/^['"]|['"]$/g, '').trim();
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      emri,
      mbiemri,
      email,
      telefoni,
      password,
      role = 'user',
      emriAgjencise,
      licencaArbk,
      komuna,
    } = body;

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Ju lutem shënoni një adresë të vlefshme email-i.' },
        { status: 400 }
      );
    }

    if (!password || typeof password !== 'string' || password.length < 8) {
      return NextResponse.json(
        { error: 'Fjalëkalimi duhet të ketë të paktën 8 karaktere.' },
        { status: 400 }
      );
    }

    if (!emri || !mbiemri) {
      return NextResponse.json(
        { error: 'Emri dhe mbiemri janë të detyrueshëm.' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();
    const fullName = `${String(emri).trim()} ${String(mbiemri).trim()}`.trim();
    const assignedRole = role === 'agjenci' ? 'agency' : 'user';

    if (UserStore.findByEmail(normalizedEmail)) {
      return NextResponse.json(
        { error: 'Një llogari me këtë adresë email ekziston tashmë në PronaX. Ju lutem kyçuni.' },
        { status: 400 }
      );
    }

    // 1. Persist in Supabase Auth first (auto-confirmed via Service Role when configured so 2FA login works seamlessly on Vercel)
    const supabaseUrl = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL);
    const serviceRoleKey = cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY);
    const anonKey = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

    if (supabaseUrl && serviceRoleKey && !supabaseUrl.includes('your-project')) {
      try {
        const { createClient } = await import('@supabase/supabase-js');
        const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
          auth: { persistSession: false, autoRefreshToken: false },
        });
        const { data: created, error: adminErr } = await supabaseAdmin.auth.admin.createUser({
          email: normalizedEmail,
          password,
          email_confirm: true,
          user_metadata: {
            full_name: fullName,
            phone: telefoni || '',
            user_role: assignedRole,
            agency_name: emriAgjencise || '',
            arbk_license: licencaArbk || '',
            municipality: komuna || '',
          },
        });

        if (adminErr) {
          const lower = adminErr.message.toLowerCase();
          if (lower.includes('already') || lower.includes('registered') || lower.includes('exists')) {
            return NextResponse.json(
              { error: 'Një llogari me këtë adresë email ekziston tashmë në PronaX. Ju lutem kyçuni.' },
              { status: 400 }
            );
          }
          console.warn('[register] Supabase admin.createUser warning:', adminErr.message);
        } else if (created?.user?.id) {
          // Best-effort profile sync if `profiles` migration exists
          try {
            await supabaseAdmin.from('profiles').upsert({
              id: created.user.id,
              email: normalizedEmail,
              full_name: fullName,
              phone: telefoni || '',
              role: assignedRole,
              is_verified: true,
            });
            if (assignedRole === 'agency') {
              await supabaseAdmin.from('agencies').insert({
                owner_user_id: created.user.id,
                name: emriAgjencise || fullName,
                slug: `${(emriAgjencise || fullName).toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`,
                municipality: komuna || 'Prishtinë',
                arbk_number: licencaArbk || null,
                phone: telefoni || null,
                email: normalizedEmail,
                status: 'pending',
                documents_uploaded: Boolean(licencaArbk),
              });
            }
          } catch {
            // Optional if DB tables have not been migrated yet
          }
        }
      } catch (sbErr) {
        console.warn('[register] Supabase admin setup skipped:', sbErr);
      }
    } else if (supabaseUrl && anonKey && !supabaseUrl.includes('your-project')) {
      try {
        const { createClient } = await import('@supabase/supabase-js');
        const supabase = createClient(supabaseUrl, anonKey);
        await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            data: {
              full_name: fullName,
              phone: telefoni || '',
              user_role: assignedRole,
            },
          },
        });
      } catch {
        // Fallback to UserStore
      }
    }

    // 2. Save in local UserStore
    const result = UserStore.createUser({
      email: normalizedEmail,
      password,
      fullName,
      phone: telefoni || '',
      role: assignedRole,
      agencyName: emriAgjencise,
      arbkLicense: licencaArbk,
      municipality: komuna,
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    await ActivityLogger.log({
      event_type: 'user_register',
      category: 'auth',
      actor_email: normalizedEmail,
      actor_name: fullName,
      actor_role: assignedRole,
      target_id: result.user?.id || null,
      target_label: emriAgjencise || fullName,
      description:
        assignedRole === 'agency'
          ? `U regjistrua agjenci e re: "${emriAgjencise || fullName}" (${normalizedEmail})`
          : `U regjistrua përdorues i ri: ${fullName} (${normalizedEmail})`,
      status: 'success',
      req,
    });

    return NextResponse.json({
      success: true,
      message: 'Llogaria juaj u krijua me sukses! Tani mund të kyçeni në PronaX.',
      user: {
        id: result.user?.id,
        email: result.user?.email,
        fullName: result.user?.fullName,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Dështoi regjistrimi.' }, { status: 500 });
  }
}
