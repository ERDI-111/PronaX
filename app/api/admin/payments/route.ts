import { NextRequest, NextResponse } from 'next/server';
import { PaymentStore } from '@/lib/payments/store';
import { EmailService } from '@/lib/email/service';
import { PaymentService } from '@/lib/payments/service';
import { requireAdmin } from '@/lib/auth/guards';
import { UserStore } from '@/lib/auth/user-store';
import { ActivityLogger } from '@/lib/logs/store';

interface NormalizedAdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  properties: number;
  joined: string;
  status: 'aktiv' | 'pezulluar';
  provider?: string;
}

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth.response) return auth.response;

  try {
    // 1. Authoritative Properties (Supabase primary + disk fallback)
    const allProperties = await PaymentStore.getAllProperties();
    const now = new Date();

    const totalProperties = allProperties.length;
    const activeProperties = allProperties.filter(
      (p) => p.status === 'published' && (!p.expires_at || new Date(p.expires_at) > now)
    ).length;
    const pendingModerationProps = allProperties.filter((p) => p.status === 'pending_moderation');
    const expiredProperties = allProperties.filter(
      (p) => p.status === 'expired' || (p.status === 'published' && p.expires_at && new Date(p.expires_at) <= now)
    ).length;

    // Count properties per owner (by owner_id and lowercase owner_email)
    const propCountByKey = new Map<string, number>();
    for (const p of allProperties) {
      if (p.owner_id) {
        propCountByKey.set(p.owner_id.toLowerCase(), (propCountByKey.get(p.owner_id.toLowerCase()) || 0) + 1);
      }
      if (p.owner_email && p.owner_email.toLowerCase() !== p.owner_id?.toLowerCase()) {
        propCountByKey.set(p.owner_email.toLowerCase(), (propCountByKey.get(p.owner_email.toLowerCase()) || 0) + 1);
      }
    }

    // 2. Collect users from ALL sources (Supabase Auth + profiles + UserStore), deduplicated by email
    const usersByEmail = new Map<string, NormalizedAdminUser>();
    let pendingAgenciesList: Array<{
      id: string;
      name: string;
      owner: string;
      email: string;
      municipality: string;
      arbk: string;
      submittedAt: string;
      docsUploaded: boolean;
    }> = [];
    let supabaseTransactions: Array<{
      id: string;
      owner: string;
      property: string;
      amount: number;
      plan_id: string;
      status: string;
      date: string;
    }> = [];
    let supabaseSuccessfulPayments: Array<{ amount_cents: number; created_at: string }> = [];
    let dataSource = 'disk';

    // Seed from local UserStore first
    for (const u of UserStore.getAll()) {
      const emailKey = u.email.toLowerCase().trim();
      if (!emailKey || u.role === 'admin') continue;
      const count = propCountByKey.get(emailKey) || propCountByKey.get(u.id.toLowerCase()) || 0;
      usersByEmail.set(emailKey, {
        id: u.id,
        name: u.fullName || emailKey.split('@')[0],
        email: emailKey,
        role: u.role === 'agency' ? 'agjenci' : 'privat',
        properties: count,
        joined: u.createdAt
          ? new Date(u.createdAt).toLocaleDateString('sq-AL', { day: '2-digit', month: 'short', year: 'numeric' })
          : '—',
        status: u.isVerified ? 'aktiv' : 'pezulluar',
      });
    }

    // Merge authoritative Supabase data when configured
    const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
    const supabaseKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

    if (supabaseUrl && supabaseKey && !supabaseUrl.includes('your-project')) {
      try {
        const { createClient } = await import('@supabase/supabase-js');
        const supabase = createClient(supabaseUrl, supabaseKey, {
          auth: { autoRefreshToken: false, persistSession: false },
        });
        dataSource = 'supabase';

        const [authListRes, profilesRes, agenciesRes, paymentsRes] = await Promise.all([
          supabase.auth.admin.listUsers({ perPage: 200 }).catch(() => ({ data: { users: [] } })),
          supabase.from('profiles').select('id, full_name, email, role, created_at, is_verified, is_suspended').order('created_at', { ascending: false }).limit(200),
          supabase.from('agencies').select('id, name, municipality, arbk_number, created_at, owner_user_id, email, documents_uploaded, status').eq('status', 'pending').order('created_at', { ascending: false }).limit(50),
          supabase.from('payments').select('id, user_id, property_id, amount_cents, plan_id, status, created_at').order('created_at', { ascending: false }).limit(50),
        ]);

        // Map profiles by id/email
        const profileRows = profilesRes.data || [];
        for (const u of profileRows) {
          const emailKey = (u.email || '').toLowerCase().trim();
          if (!emailKey || u.role === 'admin') continue;
          const count = propCountByKey.get(emailKey) || propCountByKey.get(String(u.id).toLowerCase()) || 0;
          const isAgency = u.role === 'agency' || u.role === 'agjenci';
          usersByEmail.set(emailKey, {
            id: u.id,
            name: u.full_name || emailKey.split('@')[0],
            email: emailKey,
            role: isAgency ? 'agjenci' : 'privat',
            properties: count,
            joined: u.created_at
              ? new Date(u.created_at).toLocaleDateString('sq-AL', { day: '2-digit', month: 'short', year: 'numeric' })
              : '—',
            status: u.is_suspended ? 'pezulluar' : u.is_verified !== false ? 'aktiv' : 'pezulluar',
          });
        }

        // Merge Supabase Auth users (catches Google OAuth or Auth users without a profiles row)
        const authUsers = authListRes?.data?.users || [];
        for (const au of authUsers) {
          const emailKey = (au.email || '').toLowerCase().trim();
          if (!emailKey) continue;
          const metaRole = String(au.user_metadata?.user_role || au.app_metadata?.role || 'user');
          if (metaRole === 'admin' || UserStore.isBootstrapAdminEmail(emailKey)) continue;
          if (!usersByEmail.has(emailKey)) {
            const count = propCountByKey.get(emailKey) || propCountByKey.get(au.id.toLowerCase()) || 0;
            const isAgency = metaRole === 'agency' || metaRole === 'agjenci';
            usersByEmail.set(emailKey, {
              id: au.id,
              name: String(au.user_metadata?.full_name || au.user_metadata?.name || emailKey.split('@')[0]),
              email: emailKey,
              role: isAgency ? 'agjenci' : 'privat',
              properties: count,
              joined: au.created_at
                ? new Date(au.created_at).toLocaleDateString('sq-AL', { day: '2-digit', month: 'short', year: 'numeric' })
                : '—',
              status: 'aktiv',
            });
          }
        }

        // Agencies pending verification
        pendingAgenciesList = (agenciesRes.data || []).map((a: any) => ({
          id: a.id,
          name: a.name,
          owner: a.email || 'Pronar',
          email: a.email || '',
          municipality: a.municipality || 'Kosovë',
          arbk: a.arbk_number || '—',
          submittedAt: new Date(a.created_at).toLocaleDateString('sq-AL'),
          docsUploaded: !!a.documents_uploaded,
        }));

        // Payments from Supabase
        const sbPayments = paymentsRes.data || [];
        supabaseSuccessfulPayments = sbPayments.filter((p: any) => p.status === 'successful');
        supabaseTransactions = sbPayments.map((t: any) => ({
          id: t.id,
          owner: t.user_id || '—',
          property: t.property_id || '—',
          amount: (t.amount_cents || 0) / 100,
          plan_id: t.plan_id || 'monthly',
          status: t.status,
          date: new Date(t.created_at).toLocaleDateString('sq-AL', { day: '2-digit', month: 'short', year: 'numeric' }),
        }));
      } catch (dbError) {
        console.warn('[AdminPayments] Supabase query warning:', dbError);
      }
    }

    // Merge local payments & transactions (for free_plan or disk-recorded payments)
    const localReport = await PaymentService.getFinancialReport();
    const localPayments = await PaymentStore.listAllPayments();

    const seenTxIds = new Set(supabaseTransactions.map((t) => t.id));
    const mergedTransactions = [...supabaseTransactions];
    for (const lp of localPayments) {
      if (!seenTxIds.has(lp.id)) {
        mergedTransactions.push({
          id: lp.id,
          owner: lp.user_id,
          property: lp.property_id,
          amount: (lp.amount_cents || 0) / 100,
          plan_id: lp.plan_id || 'monthly',
          status: lp.status,
          date: new Date(lp.created_at).toLocaleDateString('sq-AL', { day: '2-digit', month: 'short', year: 'numeric' }),
        });
      }
    }

    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    const sbRevenueCents = supabaseSuccessfulPayments.reduce((s, p) => s + (p.amount_cents || 0), 0);
    const sbMonthCents = supabaseSuccessfulPayments
      .filter((p) => p.created_at >= monthStart)
      .reduce((s, p) => s + (p.amount_cents || 0), 0);

    const totalRevenue = (sbRevenueCents > 0 ? sbRevenueCents : localReport.totalGrossCents) / 100;
    const thisMonthRevenue =
      sbMonthCents > 0
        ? sbMonthCents / 100
        : localPayments
            .filter((p) => p.status === 'successful' && p.created_at >= monthStart)
            .reduce((s, p) => s + (p.amount_cents || 0), 0) / 100;

    const usersArray = Array.from(usersByEmail.values());
    const agencyUsersCount = usersArray.filter((u) => u.role === 'agjenci').length;

    const formattedPendingProperties = pendingModerationProps.map((p) => ({
      id: p.id,
      title: p.title,
      owner: p.owner_name || p.owner_email || 'I panjohur',
      municipality: p.municipality_id || 'Kosovë',
      price: p.price || 0,
      type: p.listing_type || 'shitje',
      submittedAt: p.created_at
        ? new Date(p.created_at).toLocaleString('sq-AL', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
        : '—',
      status: p.status,
    }));

    const formattedAllProperties = allProperties.map((p) => ({
      id: p.id,
      title: p.title,
      owner: p.owner_name || p.owner_email || 'I panjohur',
      ownerEmail: p.owner_email || '',
      municipality: p.municipality_id || 'Kosovë',
      price: p.price || 0,
      type: p.listing_type || 'shitje',
      planId: p.plan_id || 'free',
      submittedAt: p.created_at
        ? new Date(p.created_at).toLocaleString('sq-AL', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
        : '—',
      status: p.status,
    }));

    return NextResponse.json({
      success: true,
      stats: {
        totalProperties,
        activeProperties,
        pendingModeration: pendingModerationProps.length,
        expiredProperties,
        totalUsers: usersArray.length,
        agencyUsers: agencyUsersCount,
        pendingAgencies: pendingAgenciesList.length,
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        thisMonthRevenue: Math.round(thisMonthRevenue * 100) / 100,
        totalTransactions: mergedTransactions.length,
      },
      pendingProperties: formattedPendingProperties,
      allProperties: formattedAllProperties,
      pendingAgencies: pendingAgenciesList,
      users: usersArray,
      transactions: mergedTransactions.slice(0, 50),
      source: dataSource,
      report: localReport,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Dështoi leximi i të dhënave të administratorit.';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth.response) return auth.response;

  try {
    const body = (await req.json()) as {
      action?: 'approve_property' | 'reject_property' | 'delete_property' | 'approve_agency' | 'reject_agency' | 'toggle_user_status';
      id?: string;
      status?: string;
    };

    const { action, id } = body;
    if (!action || !id) {
      return NextResponse.json({ error: 'Mungon action ose id.' }, { status: 400 });
    }

    if (action === 'delete_property') {
      const existing = await PaymentStore.getProperty(id);
      await PaymentStore.deleteProperty(id);
      await ActivityLogger.log({
        event_type: 'property_deleted',
        category: 'moderation',
        actor_email: auth.user.email,
        actor_name: auth.user.name || 'Admin',
        actor_role: 'admin',
        target_id: id,
        target_label: existing?.title || id,
        description: `Admin (${auth.user.email}) fshiu pronën "${existing?.title || id}"`,
        status: 'warning',
        req,
      });
      return NextResponse.json({ success: true, deletedId: id });
    }

    if (action === 'approve_property' || action === 'reject_property') {
      const now = new Date();
      const updated = await PaymentStore.updatePropertyStatus(
        id,
        action === 'approve_property' ? 'published' : 'rejected',
        action === 'approve_property'
          ? { published_at: now.toISOString() }
          : undefined
      );
      if (!updated) {
        return NextResponse.json({ error: 'Prona nuk u gjet.' }, { status: 404 });
      }

      if (action === 'approve_property') {
        PaymentStore.createNotification({
          user_id: updated.owner_id,
          property_id: updated.id,
          type: 'listing_published',
          title: 'Prona u aprovua dhe u publikua!',
          message: `Shpallja "${updated.title}" u aprovua nga stafi dhe tani është publike në PronaX.`,
          action_url: `/prona/${updated.id}`,
        }).catch(() => {});
        if (updated.owner_email) {
          EmailService.sendListingPublishedEmail({
            to: updated.owner_email,
            propertyTitle: updated.title,
            publishedAt: now.toLocaleDateString('sq-AL'),
            expiresAt: 'Pa afat skadimi',
          }).catch(() => {});
        }

        import('@/lib/saved-searches/matcher')
          .then(({ notifyMatchingSavedSearches }) => notifyMatchingSavedSearches(updated))
          .catch(() => {});
      } else {
        PaymentStore.createNotification({
          user_id: updated.owner_id,
          property_id: updated.id,
          type: 'listing_rejected',
          title: 'Shpallja nuk u aprovua',
          message: `Shpallja "${updated.title}" u refuzua nga moderimi. Kontrolloni të dhënat dhe provoni sërish.`,
          action_url: '/dashboard/pronat',
        }).catch(() => {});
        if (updated.owner_email) {
          EmailService.sendListingRejectedEmail({
            to: updated.owner_email,
            propertyTitle: updated.title,
            reason: 'Ju lutem rishikoni të dhënat e pronës dhe kontaktoni stafin nëse keni pyetje.',
          }).catch(() => {});
        }
      }

      await ActivityLogger.log({
        event_type: action === 'approve_property' ? 'property_approved' : 'property_rejected',
        category: 'moderation',
        actor_email: auth.user.email,
        actor_name: auth.user.name || 'Admin',
        actor_role: 'admin',
        target_id: updated.id,
        target_label: updated.title,
        description: `Admin (${auth.user.email}) ${action === 'approve_property' ? 'aprovoi' : 'refuzoi'} pronën "${updated.title}"`,
        status: action === 'approve_property' ? 'success' : 'warning',
        req,
      });

      return NextResponse.json({ success: true, property: updated });
    }

    const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
    const supabaseKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
    if (supabaseUrl && supabaseKey && !supabaseUrl.includes('your-project')) {
      const { createClient } = await import('@supabase/supabase-js');
      const supabase = createClient(supabaseUrl, supabaseKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      });

      if (action === 'approve_agency' || action === 'reject_agency') {
        await supabase
          .from('agencies')
          .update({ status: action === 'approve_agency' ? 'approved' : 'rejected' })
          .eq('id', id);
        await ActivityLogger.log({
          event_type: action === 'approve_agency' ? 'agency_approved' : 'agency_rejected',
          category: 'moderation',
          actor_email: auth.user.email,
          actor_name: auth.user.name || 'Admin',
          actor_role: 'admin',
          target_id: id,
          description: `Admin (${auth.user.email}) ${action === 'approve_agency' ? 'aprovoi' : 'refuzoi'} agjencinë ${id}`,
          status: action === 'approve_agency' ? 'success' : 'warning',
          req,
        });
        return NextResponse.json({ success: true });
      }

      if (action === 'toggle_user_status') {
        const suspend = body.status === 'aktiv';
        await supabase
          .from('profiles')
          .update({ is_suspended: suspend, is_verified: !suspend })
          .eq('id', id);
        return NextResponse.json({ success: true });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Dështoi veprimi i administratorit.';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
