import { useState } from "react";
import { Link } from "react-router-dom";
import { forgotPassword } from "../api/authApi";
import { motion } from "framer-motion";
import logo from "../assets/logo.png";
import { FaEnvelope, FaLock, FaEye, FaEyeSlash, FaArrowLeft, FaCheckCircle } from "react-icons/fa";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [focusedField, setFocusedField] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await forgotPassword({ email, newPassword });
      setSuccess(true);
    } catch (error) {
      alert(error.response?.data?.message || "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#050510] relative">
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-emerald-500/8 rounded-full blur-[120px]" />
        </div>
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="relative z-10 bg-white/[0.03] backdrop-blur-3xl border border-white/[0.08] rounded-3xl p-10 text-center max-w-md mx-4">
          <div className="inline-flex p-4 rounded-2xl bg-emerald-500/10 mb-4"><FaCheckCircle className="text-3xl text-emerald-400" /></div>
          <h2 className="text-2xl font-bold text-white mb-2">Password Reset!</h2>
          <p className="text-slate-400 text-sm mb-6">Your password has been updated successfully.</p>
          <Link to="/login" className="inline-block px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-all">Back to Login</Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#050510] relative">
      <div className="absolute inset-0">
        <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-blue-600/8 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] bg-cyan-500/8 rounded-full blur-[120px]" />
      </div>

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="relative z-10 w-full max-w-md mx-4">
        <div className="bg-white/[0.03] backdrop-blur-3xl border border-white/[0.08] rounded-3xl shadow-2xl p-8">
          <Link to="/login" className="inline-flex items-center gap-2 text-slate-500 hover:text-white text-sm mb-6 transition-colors"><FaArrowLeft /> Back to Login</Link>

          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-2xl overflow-hidden shadow-lg mx-auto mb-4 border border-white/10 bg-white/5 p-0.5">
              <img src={logo} alt="GrowSharks" className="w-full h-full object-cover rounded-xl" />
            </div>
            <h2 className="text-2xl font-bold text-white">Forgot Password?</h2>
            <p className="text-slate-500 text-sm mt-1">Enter your email and set a new password</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className={`rounded-xl border transition-all ${focusedField === "email" ? "border-blue-500/50 bg-white/[0.05] ring-1 ring-blue-500/20" : "border-white/[0.06] bg-white/[0.02]"}`}>
              <div className="relative">
                <FaEnvelope className={`absolute left-4 top-1/2 -translate-y-1/2 ${focusedField === "email" ? "text-blue-400" : "text-slate-600"}`} />
                <input type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} onFocus={() => setFocusedField("email")} onBlur={() => setFocusedField(null)} className="w-full bg-transparent py-3.5 pl-11 pr-4 text-white placeholder-slate-600 focus:outline-none text-sm" required />
              </div>
            </div>

            <div className={`rounded-xl border transition-all ${focusedField === "password" ? "border-blue-500/50 bg-white/[0.05] ring-1 ring-blue-500/20" : "border-white/[0.06] bg-white/[0.02]"}`}>
              <div className="relative">
                <FaLock className={`absolute left-4 top-1/2 -translate-y-1/2 ${focusedField === "password" ? "text-blue-400" : "text-slate-600"}`} />
                <input type={showPassword ? "text" : "password"} placeholder="New password (min 6 chars)" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} onFocus={() => setFocusedField("password")} onBlur={() => setFocusedField(null)} className="w-full bg-transparent py-3.5 pl-11 pr-11 text-white placeholder-slate-600 focus:outline-none text-sm" required minLength={6} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 hover:text-white transition-colors">
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 shadow-lg shadow-blue-500/25 transition-all disabled:opacity-50">
              {loading ? "Resetting..." : "Reset Password"}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}

export default ForgotPassword;
