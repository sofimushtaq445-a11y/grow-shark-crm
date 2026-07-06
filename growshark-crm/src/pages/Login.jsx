import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { loginUser } from "../api/authApi";
import { motion } from "framer-motion";
import logo from "../assets/logo.png";
import {
  FaEye,
  FaEyeSlash,
  FaShieldAlt,
  FaChartLine,
  FaUsersCog,
} from "react-icons/fa";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card, CardContent, CardHeader } from "../components/ui/card";
import { Label } from "../components/ui/label";
import { cn } from "../lib/utils";

const roleCards = [
  {
    role: "admin",
    title: "Admin",
    email: "admin@growsharks.com",
    password: "admin123",
    icon: <FaShieldAlt className="text-xl" />,
    gradient: "from-violet-500 to-indigo-600",
    glow: "shadow-violet-500/30",
    description: "Full system access",
  },
  {
    role: "cto",
    title: "CTO",
    email: "cto@growsharks.com",
    password: "cto123",
    icon: <FaChartLine className="text-xl" />,
    gradient: "from-emerald-500 to-teal-600",
    glow: "shadow-emerald-500/30",
    description: "Engineering & projects",
  },
  {
    role: "marketing",
    title: "Marketing",
    email: "marketing@growsharks.com",
    password: "marketing123",
    icon: <FaUsersCog className="text-xl" />,
    gradient: "from-amber-500 to-orange-600",
    glow: "shadow-amber-500/30",
    description: "Leads & campaigns",
  },
];

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);

  const login = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data } = await loginUser({ email, password });

      localStorage.setItem("crm_token", data.token);
      localStorage.setItem("crm_loggedIn", "true");
      localStorage.setItem("crm_name", data.user.name);
      localStorage.setItem("crm_role", data.user.role);
      localStorage.setItem("crm_currentUser", JSON.stringify(data.user));

      navigate("/");
    } catch (error) {
      alert(error.response?.data?.message || "Invalid Email or Password");
    } finally {
      setLoading(false);
    }
  };

  const handleRoleClick = (card) => {
    setSelectedRole(card);
    setEmail(card.email);
    setPassword(card.password);
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-[#050510]">
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-blue-600/8 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-cyan-500/8 rounded-full blur-[120px]" />
        <div className="absolute top-1/3 right-1/3 w-[400px] h-[400px] bg-violet-600/5 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/3 left-1/3 w-[300px] h-[300px] bg-fuchsia-500/5 rounded-full blur-[100px]" />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.03) 1px, transparent 0)",
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-md mx-4"
      >
        <Card className="bg-white/[0.03] backdrop-blur-3xl border-white/[0.08] shadow-[0_0_80px_-20px_rgba(59,130,246,0.15)]">
          <CardHeader className="text-center mb-0">
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }}
              className="inline-block mb-5 mx-auto"
            >
              <div className="w-20 h-20 rounded-2xl overflow-hidden shadow-2xl shadow-blue-500/20 border border-white/10 bg-white/5 p-1">
                <img
                  src={logo}
                  alt="GrowSharks"
                  className="w-full h-full object-cover rounded-xl"
                />
              </div>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-blue-100 to-cyan-200 bg-clip-text text-transparent"
            >
              GROWSHARKS
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-blue-300/60 mt-1.5 text-sm font-medium tracking-wide"
            >
              Together We Grow
            </motion.p>
          </CardHeader>

          <CardContent>
            <div className="grid grid-cols-3 gap-2.5 mb-7">
              {roleCards.map((card, i) => (
                <motion.button
                  key={card.role}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  whileHover={{ scale: 1.04, y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  onClick={() => handleRoleClick(card)}
                  className={cn(
                    "relative p-3.5 rounded-2xl border transition-all duration-300",
                    selectedRole?.role === card.role
                      ? `border-white/20 bg-white/[0.08] shadow-lg ${card.glow}`
                      : "border-white/[0.06] bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.05]"
                  )}
                >
                  <div
                    className={cn(
                      "inline-flex p-2.5 rounded-xl bg-gradient-to-br text-white mb-2.5 shadow-lg",
                      card.gradient,
                      card.glow
                    )}
                  >
                    {card.icon}
                  </div>
                  <p className="text-white text-xs font-bold">{card.title}</p>
                  <p className="text-slate-500 text-[10px] mt-0.5 leading-tight">
                    {card.description}
                  </p>
                  {selectedRole?.role === card.role && (
                    <motion.div
                      layoutId="roleIndicator"
                      className="absolute inset-0 rounded-2xl border-2 border-blue-400/50"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                </motion.button>
              ))}
            </div>

            <div className="relative mb-7">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/[0.06]" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="px-4 bg-[#050510]/80 text-slate-500 backdrop-blur-sm">
                  or sign in with email
                </span>
              </div>
            </div>

            <div className="flex justify-end mt-1 mb-4">
              <Link
                to="/forgot-password"
                className="text-xs text-blue-400/70 hover:text-blue-400 transition-colors"
              >
                Forgot password?
              </Link>
            </div>

            <form onSubmit={login}>
              <div className="space-y-3.5">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-slate-400 text-xs font-medium">
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Email address"
                    className="bg-white/[0.02] border-white/[0.06] text-white placeholder-slate-600 focus-visible:ring-blue-500/20 focus-visible:border-blue-500/50 h-12"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-slate-400 text-xs font-medium">
                    Password
                  </Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Password"
                      className="bg-white/[0.02] border-white/[0.06] text-white placeholder-slate-600 focus-visible:ring-blue-500/20 focus-visible:border-blue-500/50 h-12 pr-11"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-white transition-colors"
                    >
                      {showPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </div>
              </div>

              <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }} className="mt-6">
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 hover:from-blue-700 hover:via-blue-600 hover:to-cyan-600 shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden h-12"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full hover:translate-x-full transition-transform duration-700" />
                  {loading ? (
                    <span className="flex items-center justify-center gap-2 relative z-10">
                      <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                          fill="none"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        />
                      </svg>
                      Signing in...
                    </span>
                  ) : (
                    <span className="relative z-10">Sign In</span>
                  )}
                </Button>
              </motion.div>
            </form>

            <div className="mt-5 text-center">
              <p className="text-slate-600 text-sm">
                Don't have an account?{" "}
                <Link
                  to="/signup"
                  className="text-blue-400 hover:text-blue-300 font-semibold transition-colors"
                >
                  Sign Up
                </Link>
              </p>
            </div>

            <div className="mt-4 text-center">
              <p className="text-slate-600 text-[11px]">Secure access to GrowSharks CRM</p>
            </div>
          </CardContent>
        </Card>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-center text-slate-700 text-xs mt-6"
        >
          GrowSharks CRM &copy; {new Date().getFullYear()} &mdash; Near Paras Hospital,
          Srinagar, J&K
        </motion.p>
      </motion.div>
    </div>
  );
}

export default Login;
