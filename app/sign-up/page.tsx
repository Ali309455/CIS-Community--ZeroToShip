"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Eye, EyeOff, ArrowRight, Check } from "lucide-react";
import authService from "@/app/appwrite/auth";
import { useAuth } from "@/providers/auth-provider";
import { apiClient } from "@/lib/api-client";

const GithubIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.167 6.839 9.49.5.09.682-.217.682-.482 0-.237-.009-.866-.013-1.7-2.782.604-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.202 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.577.688.48C19.138 20.161 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
  </svg>
);

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
  </svg>
);

function passwordStrength(pw: string): { score: number; label: string; color: string } {
  if (pw.length === 0) return { score: 0, label: "", color: "var(--line)" };
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const map = [
    { label: "Too short", color: "var(--alert)" },
    { label: "Weak", color: "var(--alert)" },
    { label: "Fair", color: "var(--signal)" },
    { label: "Good", color: "var(--growth)" },
    { label: "Strong", color: "var(--growth)" },
  ];
  return { score, ...map[score] };
}

const PERKS = [
  "Post your project and start recruiting in minutes",
  "Get discovered by students with exactly the skill you need",
  "Build a proof-of-work public profile recruiters can find",
];

export default function SignUp() {
  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [university, setUniversity] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { refreshProfile } = useAuth();

  const strength = passwordStrength(password);

  const handleStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name.trim()) { setError("Please enter your name."); return; }
    if (!email.trim()) { setError("Please enter your email."); return; }
    if (!university.trim()) { setError("Please enter your university."); return; }
    setStep(2);
  };

  const handleStep2 = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 8) { setError("Password must be at least 8 characters."); return; }
    setLoading(true);
    try {
      const result = await authService.createAccount({ email, password, name });
      if (result) {
        await apiClient("/api/users/me", { method: "PATCH", body: JSON.stringify({ university }) });
        const problem = await refreshProfile();
        if (problem) {
          setError(problem);
          setLoading(false);
          return;
        }
        router.push("/dashboard");
      } else {
        setError("Failed to create account. This email may already be registered.");
        setLoading(false);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  const inputBase =
    "w-full px-4 py-3 rounded-xl text-sm border outline-none transition-all duration-150 focus:ring-2 focus:ring-offset-1 bg-white";
  const inputStyle = {
    fontFamily: "var(--font-body)",
    borderColor: "var(--line)",
    color: "var(--ink)",
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2" style={{ background: "var(--paper)" }}>
      <div
        className="hidden lg:flex flex-col justify-between px-12 py-14 relative overflow-hidden"
        style={{ background: "var(--ink)" }}
      >
        <div
          className="absolute inset-0 opacity-[0.045] pointer-events-none"
          style={{
            backgroundImage: "linear-gradient(var(--paper) 1px, transparent 1px), linear-gradient(90deg, var(--paper) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative flex items-center gap-2.5"
        >
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "var(--signal)" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--ink)", fontWeight: 700 }}>PB</span>
          </div>
          <span className="text-base font-semibold" style={{ fontFamily: "var(--font-display)", color: "var(--paper)" }}>
            PeerBuild
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          <p
            className="text-[11px] tracking-[0.14em] uppercase mb-4"
            style={{ fontFamily: "var(--font-mono)", color: "var(--signal)" }}
          >
            Join the directory
          </p>
          <h2
            className="text-4xl font-semibold leading-[1.1] mb-6"
            style={{ fontFamily: "var(--font-display)", color: "var(--paper)" }}
          >
            Your campus is building things. Get involved.
          </h2>
          <p
            className="text-sm leading-relaxed mb-10"
            style={{ fontFamily: "var(--font-body)", color: "rgba(243,245,241,0.5)" }}
          >
            PeerBuild connects students who are building with students who have the skill to help.
          </p>

          <div className="space-y-4">
            {PERKS.map((perk, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.3 + i * 0.09 }}
                className="flex items-start gap-3"
              >
                <div
                  className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                  style={{ background: "var(--signal)" }}
                >
                  <Check size={11} color="var(--ink)" strokeWidth={3} />
                </div>
                <p
                  className="text-sm leading-relaxed"
                  style={{ fontFamily: "var(--font-body)", color: "rgba(243,245,241,0.7)" }}
                >
                  {perk}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.55 }}
          className="relative grid grid-cols-3 gap-4"
        >
          {[
            { value: "240+", label: "Active projects" },
            { value: "18", label: "Universities" },
            { value: "94%", label: "Recruiting" },
          ].map(({ value, label }) => (
            <div
              key={label}
              className="rounded-xl px-4 py-4 text-center"
              style={{ background: "rgba(243,245,241,0.06)", border: "1px solid rgba(243,245,241,0.1)" }}
            >
              <p
                className="text-2xl font-semibold mb-0.5"
                style={{ fontFamily: "var(--font-display)", color: "var(--signal)" }}
              >
                {value}
              </p>
              <p
                className="text-[10px] tracking-[0.06em] uppercase"
                style={{ fontFamily: "var(--font-mono)", color: "rgba(243,245,241,0.4)" }}
              >
                {label}
              </p>
            </div>
          ))}
        </motion.div>
      </div>

      <div className="flex flex-col justify-center px-6 sm:px-12 lg:px-16 py-14">
        <div className="flex items-center gap-2 mb-10 lg:hidden">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "var(--signal)" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--ink)", fontWeight: 700 }}>PB</span>
          </div>
          <span className="text-base font-semibold" style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}>PeerBuild</span>
        </div>

        <div className="w-full max-w-sm mx-auto lg:mx-0">
          <div className="flex items-center gap-3 mb-8">
            {[1, 2].map((s) => (
              <div key={s} className="flex items-center gap-2">
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold transition-all duration-300"
                  style={{
                    fontFamily: "var(--font-mono)",
                    background: step >= s ? (step > s ? "var(--growth)" : "var(--signal)") : "var(--line)",
                    color: step >= s ? "var(--ink)" : "rgba(22,33,62,0.4)",
                  }}
                >
                  {step > s ? <Check size={11} strokeWidth={3} /> : s}
                </div>
                <span
                  className="text-[10px] tracking-[0.08em] uppercase"
                  style={{
                    fontFamily: "var(--font-mono)",
                    color: step === s ? "var(--ink)" : "rgba(22,33,62,0.35)",
                  }}
                >
                  {s === 1 ? "Your info" : "Password"}
                </span>
                {s < 2 && (
                  <div
                    className="w-8 h-px mx-1 transition-all duration-500"
                    style={{ background: step > s ? "var(--growth)" : "var(--line)" }}
                  />
                )}
              </div>
            ))}
          </div>

          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <h1
              className="text-3xl font-semibold mb-1"
              style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
            >
              {step === 1 ? "Create your account" : "Set a password"}
            </h1>
            <p
              className="text-sm mb-8"
              style={{ fontFamily: "var(--font-body)", color: "rgba(22,33,62,0.5)" }}
            >
              {step === 1
                ? "Free forever — no credit card needed."
                : `Almost done, ${name.split(" ")[0]}.`}
            </p>

            {step === 1 && (
              <>
                <div className="grid grid-cols-2 gap-3 mb-6">
                  <button
                    onClick={() => authService.loginWithGoogle()}
                    className="flex items-center justify-center gap-2.5 py-3 rounded-xl text-sm font-medium transition-all hover:shadow-md active:scale-[0.98] border focus-visible:outline"
                    style={{ borderColor: "var(--line)", color: "var(--ink)", fontFamily: "var(--font-body)", background: "#fff" }}
                  >
                    <GoogleIcon /> Google
                  </button>
                  <button
                    onClick={() => authService.loginWithGitHub()}
                    className="flex items-center justify-center gap-2.5 py-3 rounded-xl text-sm font-medium transition-all hover:shadow-md active:scale-[0.98] border focus-visible:outline"
                    style={{ borderColor: "var(--line)", color: "var(--ink)", fontFamily: "var(--font-body)", background: "#fff" }}
                  >
                    <GithubIcon /> GitHub
                  </button>
                </div>

                <div className="flex items-center gap-3 mb-6">
                  <div className="flex-1 h-px" style={{ background: "var(--line)" }} />
                  <span className="text-[10px] tracking-[0.1em] uppercase" style={{ fontFamily: "var(--font-mono)", color: "rgba(22,33,62,0.35)" }}>
                    or with email
                  </span>
                  <div className="flex-1 h-px" style={{ background: "var(--line)" }} />
                </div>
              </>
            )}

            {error && (
              <div
                className="rounded-xl px-4 py-3 mb-5 text-sm"
                style={{ background: "rgba(193,91,74,0.1)", border: "1px solid rgba(193,91,74,0.3)", color: "var(--alert)", fontFamily: "var(--font-body)" }}
              >
                {error}
              </div>
            )}

            {step === 1 && (
              <form onSubmit={handleStep1} className="space-y-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] tracking-[0.08em] uppercase" style={{ fontFamily: "var(--font-mono)", color: "var(--ink)" }}>
                    Full name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    autoComplete="name"
                    placeholder="Priya Venkat"
                    className={inputBase}
                    style={inputStyle}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] tracking-[0.08em] uppercase" style={{ fontFamily: "var(--font-mono)", color: "var(--ink)" }}>
                    University email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                    placeholder="you@university.edu"
                    className={inputBase}
                    style={inputStyle}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] tracking-[0.08em] uppercase" style={{ fontFamily: "var(--font-mono)", color: "var(--ink)" }}>
                    University
                  </label>
                  <input
                    type="text"
                    value={university}
                    onChange={(e) => setUniversity(e.target.value)}
                    required
                    placeholder="MIT, Stanford, CMU…"
                    className={inputBase}
                    style={inputStyle}
                  />
                </div>

                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-full text-sm font-semibold mt-2 transition-all hover:opacity-90 active:scale-[0.98] focus-visible:outline"
                  style={{ background: "var(--signal)", color: "var(--ink)", fontFamily: "var(--font-body)" }}
                >
                  Continue <ArrowRight size={15} />
                </button>
              </form>
            )}

            {step === 2 && (
              <form onSubmit={handleStep2} className="space-y-4">
                <div
                  className="rounded-xl px-4 py-3 flex items-center gap-3"
                  style={{ background: "rgba(92,138,102,0.08)", border: "1px solid rgba(92,138,102,0.25)" }}
                >
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold"
                    style={{ background: "var(--signal)", fontFamily: "var(--font-mono)", color: "var(--ink)" }}
                  >
                    {name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate" style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}>
                      {name}
                    </p>
                    <p className="text-[11px] truncate" style={{ fontFamily: "var(--font-mono)", color: "rgba(22,33,62,0.45)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                      {university} &middot; {email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setStep(1); setError(""); }}
                    className="ml-auto text-[10px] tracking-[0.06em] uppercase transition-opacity hover:opacity-60 shrink-0"
                    style={{ fontFamily: "var(--font-mono)", color: "rgba(22,33,62,0.4)" }}
                  >
                    Edit
                  </button>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] tracking-[0.08em] uppercase" style={{ fontFamily: "var(--font-mono)", color: "var(--ink)" }}>
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      autoComplete="new-password"
                      placeholder="••••••••"
                      className={`${inputBase} pr-11`}
                      style={inputStyle}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded transition-opacity hover:opacity-60"
                      style={{ color: "rgba(22,33,62,0.4)" }}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>

                  {password.length > 0 && (
                    <div>
                      <div className="flex gap-1 mt-1.5 mb-1">
                        {[1, 2, 3, 4].map((i) => (
                          <div
                            key={i}
                            className="flex-1 h-1 rounded-full transition-all duration-300"
                            style={{ background: i <= strength.score ? strength.color : "var(--line)" }}
                          />
                        ))}
                      </div>
                      <p
                        className="text-[10px] tracking-[0.06em] uppercase"
                        style={{ fontFamily: "var(--font-mono)", color: strength.color }}
                      >
                        {strength.label}
                      </p>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-full text-sm font-semibold mt-2 transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-60 focus-visible:outline"
                  style={{ background: "var(--signal)", color: "var(--ink)", fontFamily: "var(--font-body)" }}
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin" width="15" height="15" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.25" />
                        <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                      </svg>
                      Creating account&hellip;
                    </span>
                  ) : (
                    <>Create account <ArrowRight size={15} /></>
                  )}
                </button>

                <p
                  className="text-[10px] text-center leading-relaxed"
                  style={{ fontFamily: "var(--font-body)", color: "rgba(22,33,62,0.35)" }}
                >
                  By creating an account you agree to our Terms of Service and Privacy Policy.
                </p>
              </form>
            )}
          </motion.div>

          <p className="text-sm text-center mt-8" style={{ fontFamily: "var(--font-body)", color: "rgba(22,33,62,0.5)" }}>
            Already have an account?{" "}
            <Link href="/sign-in" className="font-semibold transition-opacity hover:opacity-60" style={{ color: "var(--ink)" }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
