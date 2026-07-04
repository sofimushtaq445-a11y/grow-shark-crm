import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaDownload, FaTimes, FaMobileAlt } from "react-icons/fa";

function InstallPWA() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (localStorage.getItem("pwa_install_dismissed")) {
      setDismissed(true);
      return;
    }

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowPrompt(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    if (window.matchMedia("(display-mode: standalone)").matches) {
      setShowPrompt(false);
    }

    window.addEventListener("appinstalled", () => {
      setShowPrompt(false);
      setDeferredPrompt(null);
    });

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User response to the install prompt: ${outcome}`);

    setDeferredPrompt(null);
    setShowPrompt(false);
  };

  const handleClose = () => {
    setShowPrompt(false);
    localStorage.setItem("pwa_install_dismissed", "true");
    setDismissed(true);
  };

  if (dismissed) return null;

  return (
    <AnimatePresence>
      {showPrompt && (
        <motion.div
          initial={{ y: 100, opacity: 0, scale: 0.9 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 100, opacity: 0, scale: 0.9 }}
          transition={{ type: "spring", stiffness: 120, damping: 15 }}
          className="fixed bottom-6 right-6 z-50 max-w-sm w-full p-5 rounded-2xl bg-slate-900/90 backdrop-blur-xl border border-slate-700/50 shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] text-white flex flex-col gap-4"
        >
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-tr from-blue-500 to-cyan-400 p-3 rounded-xl shadow-lg shadow-blue-500/25">
                <FaMobileAlt className="text-xl text-slate-950" />
              </div>
              <div>
                <h3 className="font-extrabold text-lg text-white">Install GrowSharks</h3>
                <p className="text-sm text-slate-300">Add to home screen for quick access and offline support.</p>
              </div>
            </div>
            <button 
              onClick={handleClose}
              className="text-slate-400 hover:text-white transition-colors p-1"
            >
              <FaTimes />
            </button>
          </div>

          <div className="flex gap-3 justify-end">
            <button
              onClick={handleClose}
              className="px-4 py-2 text-sm font-semibold rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-all"
            >
              Not Now
            </button>
            <button
              onClick={handleInstallClick}
              className="px-5 py-2 text-sm font-bold rounded-xl bg-gradient-to-r from-blue-500 to-cyan-400 text-slate-950 hover:shadow-lg hover:shadow-cyan-500/20 active:scale-95 transition-all flex items-center gap-2"
            >
              <FaDownload className="text-sm" />
              Install App
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default InstallPWA;
