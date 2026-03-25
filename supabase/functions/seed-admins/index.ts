import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const supabaseAdmin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  const admins = [
    { email: "radiantacademy.dhaka@gmail.com", password: "radiantacademy_123" },
    { email: "aliarmaansteam@gmail.com", password: "radiantacademy_123" },
  ];

  const results: string[] = [];

  for (const admin of admins) {
    // Check if user already exists
    const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers();
    const existing = existingUsers?.users?.find((u: any) => u.email === admin.email);

    let userId: string;

    if (existing) {
      userId = existing.id;
      // Update password
      await supabaseAdmin.auth.admin.updateUserById(userId, {
        password: admin.password,
      });
      results.push(`${admin.email}: already exists, password updated`);
    } else {
      // Create user
      const { data: newUser, error: createErr } = await supabaseAdmin.auth.admin.createUser({
        email: admin.email,
        password: admin.password,
        email_confirm: true,
      });
      if (createErr) {
        results.push(`${admin.email}: error creating - ${createErr.message}`);
        continue;
      }
      userId = newUser.user.id;
      results.push(`${admin.email}: created`);
    }

    // Ensure admin role exists
    const { data: roleData } = await supabaseAdmin
      .from("user_roles")
      .select("id")
      .eq("user_id", userId)
      .eq("role", "admin")
      .maybeSingle();

    if (!roleData) {
      // Remove any existing roles first
      await supabaseAdmin.from("user_roles").delete().eq("user_id", userId);
      const { error: roleErr } = await supabaseAdmin
        .from("user_roles")
        .insert({ user_id: userId, role: "admin" });
      if (roleErr) {
        results.push(`${admin.email}: role error - ${roleErr.message}`);
      } else {
        results.push(`${admin.email}: admin role assigned`);
      }
    } else {
      results.push(`${admin.email}: already admin`);
    }
  }

  return new Response(JSON.stringify({ results }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
