import { NextRequest, NextResponse } from 'next/server';
import { PaymentStore } from '@/lib/payments/store';
import { requireUser } from '@/lib/auth/guards';
import { ProfileStore } from '@/lib/profiles/store';
import { ActivityLogger } from '@/lib/logs/store';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // 1. Try Supabase first
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (supabaseUrl && supabaseKey && !supabaseUrl.includes('your-project')) {
    try {
      const { createClient } = await import('@supabase/supabase-js');
      const supabase = createClient(supabaseUrl, supabaseKey);
      const { data, error } = await supabase
        .from('properties')
        .select('*')
        .eq('id', id)
        .single();

      if (!error && data) {
        supabase.rpc('increment_property_views', { prop_id: id }).then(() => {});
        const ownerKey = data.owner_email || data.owner_id || '';
        const ownerProfile = ownerKey ? await ProfileStore.getByIdOrEmail(ownerKey) : null;
        return NextResponse.json({ property: data, ownerProfile, source: 'supabase' });
      }
    } catch {}
  }

  // 2. Query persistent store
  const prop = await PaymentStore.getProperty(id);
  if (prop) {
    const updatedViews = (prop.views || 0) + 1;
    PaymentStore.updateProperty(id, { views: updatedViews }).catch(() => {});
    const ownerKey = prop.owner_email || prop.owner_id || '';
    const ownerProfile = ownerKey ? await ProfileStore.getByIdOrEmail(ownerKey) : null;
    return NextResponse.json({
      property: {
        ...prop,
        municipality_name: prop.municipality_id,
        settlement_name: prop.settlement_id || '',
        views: updatedViews,
      },
      ownerProfile,
      source: 'store',
    });
  }

  return NextResponse.json(
    { error: 'Prona nuk u gjet.' },
    { status: 404 }
  );
}

/**
 * Deletes a property from both Supabase and local store.
 * Allowed for the property owner or an administrator (who can delete any property).
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireUser(req);
  if (auth.response) return auth.response;

  const { id } = await params;
  const prop = await PaymentStore.getProperty(id);

  if (!prop) {
    return NextResponse.json({ error: 'Prona nuk u gjet.' }, { status: 404 });
  }

  const isAdmin = auth.user.role === 'admin';
  const userEmail = auth.user.email.toLowerCase();
  const isOwner =
    (prop.owner_id && (prop.owner_id === auth.user.id || prop.owner_id.toLowerCase() === userEmail)) ||
    (prop.owner_email && prop.owner_email.toLowerCase() === userEmail);

  if (!isAdmin && !isOwner) {
    return NextResponse.json(
      { error: 'Nuk keni leje ta fshini këtë pronë.' },
      { status: 403 }
    );
  }

  await PaymentStore.deleteProperty(id);
  await ActivityLogger.log({
    event_type: 'property_deleted',
    category: isAdmin && !isOwner ? 'moderation' : 'property',
    actor_email: auth.user.email,
    actor_name: auth.user.name || auth.user.email,
    actor_role: auth.user.role,
    target_id: id,
    target_label: prop.title,
    description: `${isAdmin && !isOwner ? 'Admin' : 'Pronari'} (${auth.user.email}) fshiu pronën "${prop.title}" (${id})`,
    status: 'warning',
    req,
  });
  return NextResponse.json({ success: true, deletedId: id });
}
