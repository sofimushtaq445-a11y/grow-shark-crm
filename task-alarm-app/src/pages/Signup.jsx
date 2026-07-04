import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../api/authApi";
import { motion } from "framer-motion";
import logo from "../assets/logo.png";
import { FaEnvelope, FaLock, FaEye, FaEyeSlash, FaUser, FaArrowLeft, FaUserTie } from "react-icons/fa";

function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "", role: "employee" });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) { alert("Passwords do not match"); return; }
    if (form.password.length < 6) { alert("Password must be at least 6 characters"); return; }

    setLoading(true);
    try {
      const { data } = await registerUser({ name: form.name, email: form.email, password: form.password, role: form.role });
      localStorage.setItem("crm_token", data.token);
      localStorage.setItem("crm_loggedIn", "true");
      localStorage.setItem("crm_name", data.user.name);
      localStorage.setItem("crm_role", data.user.role);
      localStorage.setItem("crm_currentUser", JSON.stringify(data.user));
      navigate("/");
    } catch (error) {
      alert(error.response?.data?.message || "Failed to register");
    } finally {
      setLoading(false);
    }
  };

  const fieldClass = (field) => `w-full bg-transparent py-3.5 pl-11 pr-4 text-white placeholder-slate-600 focus:outline-none text-sm`;

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#050510] relative">
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-violet-600/8 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-cyan-500/8 rounded-full blur-[120px]" />
      </div>

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="relative z-10 w-full max-w-md mx-4">
        <div className="bg-white/[0.03] backdrop-blur-3xl border border-white/[0.08] rounded-3xl shadow-2xl p-8">
          <Link to="/login" className="inline-flex items-center gap-2 text-slate-500 hover:text-white text-sm mb-6 transition-colors"><FaArrowLeft /> Back to Login</Link>

          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-2xl overflow-hidden shadow-lg mx-auto mb-4 border border-white/10 bg-white/5 p-0.5">
              <img src={logo} alt="GrowSharks" className="w-full h-full object-cover rounded-xl" />
            </div>
            <h2 className="text-2xl font-bold text-white">Create Account</h2>
            <p className="text-slate-500 text-sm mt-1">Join GrowSharks CRM</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className={`rounded-xl border transition-all ${focusedField === "name" ? "border-blue-500/50 bg-white/[0.05] ring-1 ring-blue-500/20" : "border-white/[0.06] bg-white/[0.02]"}`}>
              <div className="relative">
                <FaUser className={`absolute left-4 top-1/2 -translate-y-1/2 ${focusedField === "name" ? "text-blue-400" : "text-slate-600"}`} />
                <input type="text" name="name" placeholder="Full name" value={form.name} onChange={handleChange} onFocus={() => setFocusedField("name")} onBlur={() => setFocusedField(null)} className={fieldClass("name")} required />
              </div>
            </div>

            <div className={`rounded-xl border transition-all ${focusedField === "email" ? "border-blue-500/50 bg-white/[0.05] ring-1 ring-blue-500/20" : "border-white/[0.06] bg-white/[0.02]"}`}>
              <div className="relative">
                <FaEnvelope className={`absolute left-4 top-1/2 -translate-y-1/2 ${focusedField === "email" ? "text-blue-400" : "text-slate-600"}`} />
                <input type="email" name="email" placeholder="Email address" value={form.email} onChange={handleChange} onFocus={() => setFocusedField("email")} onBlur={() => setFocusedField(null)} className={fieldClass("email")} required />
              </div>
            </div>

            <div className={`rounded-xl border transition-all ${focusedField === "role" ? "border-blue-500/50 bg-white/[0.05] ring-1 ring-blue-500/20" : "border-white/[0.06] bg-white/[0.02]"}`}>
              <div className="relative">
                <FaUserTie className={`absolute left-4 top-1/2 -translate-y-1/2 ${focusedField === "role" ? "text-blue-400" : "text-slate-600"}`} />
                <select name="role" value={form.role} onChange={handleChange} onFocus={() => setFocusedField("role")} onBlur={() => setFocusedField(null)} className="w-full bg-transparent py-3.5 pl-11 pr-4 text-white focus:outline-none text-sm appearance-none">
                  <option value="employee" className="bg-slate-800">Employee</option>
                  <option value="cto" className="bg-slate-800">CTO</option>
                  <option value="marketing_manager" className="bg-slate-800">Marketing Manager</option>
                </select>
              </div>
            </div>

            <div className={`rounded-xl border transition-all ${focusedField === "password" ? "border-blue-500/50 bg-white/[0.05] ring-1 ring-blue-500/20" : "border-white/[0.06] bg-white/[0.02]"}`}>
              <div className="relative">
                <FaLock className={`absolute left-4 top-1/2 -translate-y-1/2 ${focusedField === "password" ? "text-blue-400" : "text-slate-600"}`} />
                <input type={showPassword ? "text" : "password"} name="password" placeholder="Password (min 6 chars)" value={form.password} onChange={handleChange} onFocus={() => setFocusedField("password")} onBlur={() => setFocusedField(null)} className="w-full bg-transparent py-3.5 pl-11 pr-11 text-white placeholder-slate-600 focus:outline-none text-sm" required minLength={6} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 hover:text-white transition-colors">
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <div className={`rounded-xl border transition-all ${focusedField === "confirm" ? "border-blue-500/50 bg-white/[0.05] ring-1 ring-blue-500/20" : "border-white/[0.06] bg-white/[0.02]"}`}>
              <div className="relative">
                <FaLock className={`absolute left-4 top-1/2 -translate-y-1/2 ${focusedField === "confirm" ? "text-blue-400" : "text-slate-600"}`} />
                <input type={showConfirm ? "text" : "password"} name="confirmPassword" placeholder="Confirm password" value={form.confirmPassword} onChange={handleChange} onFocus={() => setFocusedField("confirm")} onBlur={() => setFocusedField(null)} className="w-full bg-transparent py-3.5 pl-11 pr-11 text-white placeholder-slate-600 focus:outline-none text-sm" required minLength={6} />
                <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 hover:text-white transition-colors">
                  {showConfirm ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 shadow-lg shadow-blue-500/25 transition-all disabled:opacity-50 mt-2">
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <div className="text-center mt-5">
            <p className="text-slate-600 text-sm">Already have an account? <Link to="/login" className="text-blue-400 hover:text-blue-300 font-semibold transition-colors">Sign In</Link></p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default Signup;
