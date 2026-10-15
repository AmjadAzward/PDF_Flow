import React, { useState } from "react";
import { supabase } from "@/api/supabaseClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogIn, Mail, Lock, Loader2 } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import { safeReturnTo } from "@/lib/authReturnTo";
import PasswordInput from "@/components/common/PasswordInput";
import { accountAccessError } from "@/lib/accountAccess";
import { verifyDeviceAccess } from "@/lib/deviceAccess";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(() => new URLSearchParams(window.location.search).get('reason') === 'idle' ? 'You were logged out after 30 minutes of inactivity.' : '');
  const [loading, setLoading] = useState(false);
  // Post-login destination (e.g. the MCP OAuth consent page sends users here
  // with returnTo so the grant flow can resume). Same-origin paths only.
  const returnTo = safeReturnTo();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (!supabase) throw new Error('Supabase is not configured yet.');
      const { data: loginData, error: loginError } = await supabase.functions.invoke('auth-login', { body: { email, password } });
      if (loginError) {
        let message = loginError.message;
        try { message = (await loginError.context?.json())?.error || message; } catch { /* Keep the SDK error. */ }
        throw new Error(message);
      }
      if (loginData?.error) throw new Error(loginData.error);
      const { data: sessionData, error: sessionError } = await supabase.auth.setSession({ access_token: loginData.access_token, refresh_token: loginData.refresh_token });
      if (sessionError || !sessionData.user) throw sessionError || new Error('Unable to start your session');
      const { data: profile } = await supabase.from('profiles').select('role,status,starts_at,expires_at').eq('id', sessionData.user.id).single();
      const accessError = accountAccessError(profile);
      if (accessError) {
        await supabase.auth.signOut();
        throw new Error(accessError);
      }
      if (profile?.role !== 'admin') {
        try { await verifyDeviceAccess(); }
        catch (deviceError) { await supabase.auth.signOut(); throw deviceError; }
      }
      window.location.href = returnTo === '/' && profile?.role === 'admin' ? '/admin' : returnTo;
    } catch (err) {
      setError(err.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      icon={LogIn}
      title="Welcome back"
      subtitle="Log in to your account"
      footer="Need an account? Contact your administrator."
    >
      {error && (
        <div role="alert" aria-live="assertive" className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              autoFocus
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-10 h-12"
              required
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <PasswordInput
              id="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-10 h-12"
              required
            />
          </div>
        </div>
        <Button type="submit" className="w-full h-12 font-medium" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Logging in...
            </>
          ) : (
            "Log in"
          )}
        </Button>
      </form>
    </AuthLayout>
  );
}
