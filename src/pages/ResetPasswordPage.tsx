import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";

const ResetPasswordPage = () => {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);
  const [error, setError] = useState("");
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setSessionReady(true);
      }
    });

    // Also check if we already have a session (user clicked link and landed here)
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) setSessionReady(true);
    });

    return () => subscription.unsubscribe();
  }, []);

  const passwordStrength = (pw: string) => {
    if (pw.length < 8) return { valid: false, message: "At least 8 characters" };
    if (!/[a-zA-Z]/.test(pw)) return { valid: false, message: "Must contain letters" };
    if (!/[0-9]/.test(pw)) return { valid: false, message: "Must contain numbers" };
    return { valid: true, message: "Strong password ✓" };
  };

  const strength = passwordStrength(password);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!strength.valid) {
      setError(strength.message);
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });

    if (updateError) {
      if (updateError.message.toLowerCase().includes("expired") || updateError.message.toLowerCase().includes("invalid")) {
        setError("Link expired or invalid – please request a new one.");
      } else {
        setError(updateError.message);
      }
    } else {
      setSuccess(true);
      toast({ title: "Password updated! 🎉", description: "You can now sign in with your new password." });
    }
    setLoading(false);
  };

  if (!sessionReady) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center px-5">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-sm text-center">
          <span className="text-5xl mb-4 block">🔐</span>
          <h1 className="font-display font-bold text-xl text-foreground mb-2">Verifying Reset Link…</h1>
          <p className="text-muted-foreground text-sm mb-6">If this takes too long, your link may have expired.</p>
          <button onClick={() => navigate("/auth")} className="text-primary font-display font-bold text-sm">
            ← Back to Login
          </button>
        </motion.div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center px-5">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-sm text-center">
          <span className="text-5xl mb-4 block">✅</span>
          <h1 className="font-display font-bold text-xl text-foreground mb-2">Password Reset Successful!</h1>
          <p className="text-muted-foreground text-sm mb-6">You can now log in with your new password.</p>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate("/auth")}
            className="w-full py-3 gradient-primary text-primary-foreground rounded-xl font-display font-bold shadow-card"
          >
            Go to Login
          </motion.button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-5">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
        <div className="text-center mb-8">
          <span className="text-5xl mb-3 block">🔑</span>
          <h1 className="font-display font-black text-2xl text-foreground">Reset Password</h1>
          <p className="text-muted-foreground text-sm mt-1">Choose a new secure password</p>
        </div>

        <form onSubmit={handleReset} className="bg-card rounded-3xl p-6 shadow-elevated border border-border space-y-4">
          <div>
            <label className="text-xs font-display font-bold text-muted-foreground">New Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full mt-1 px-4 py-3 pr-10 bg-muted border border-border rounded-xl text-sm font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 mt-0.5 text-muted-foreground"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className={`text-xs mt-1 ${strength.valid ? "text-green-600" : "text-muted-foreground"}`}>
              {password.length > 0 ? strength.message : "Min 8 chars, letters + numbers"}
            </p>
          </div>

          <div>
            <label className="text-xs font-display font-bold text-muted-foreground">Confirm Password</label>
            <input
              type={showPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full mt-1 px-4 py-3 bg-muted border border-border rounded-xl text-sm font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>

          {error && (
            <p className="text-xs text-destructive font-display font-bold text-center">{error}</p>
          )}

          <motion.button
            whileTap={{ scale: 0.97 }}
            type="submit"
            disabled={loading}
            className="w-full py-3 gradient-primary text-primary-foreground rounded-xl font-display font-bold shadow-card disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                Update Password
              </>
            )}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
};

export default ResetPasswordPage;
