import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaDownload, FaTimes, FaMobileAlt } from "react-icons/fa";

// Custom inline SVG for the Safari Share icon
const SafariShareIcon = () => (
  <svg
    className="w-5 h-5 text-blue-500 inline-block align-middle mx-1"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v13m0-13-4 4m4-4 4 4" />
  </svg>
);

// Custom inline SVG for the "Add to Home Screen" plus icon
const AddToHomeIcon = () => (
  <svg
    className="w-5 h-5 text-white bg-slate-800 p-1 rounded inline-block align-middle mx-1 border border-slate-700/50"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
  </svg>
);

function InstallPWA() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSPrompt, setShowIOSPrompt] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (localStorage.getItem("pwa_install_dismissed")) {
      setDismissed(true);
      return;
    }

    // Detect if running on an iOS device
    const userAgent = window.navigator.userAgent || window.navigator.vendor || window.opera;
    const iosDevice = /iPad|iPhone|iPod/.test(userAgent) || 
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    
    // Check if running in standalone mode (already installed)
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone;

    if (iosDevice && !isStandalone) {
      setIsIOS(true);
      setShowIOSPrompt(true);
    }

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      // On Chromium-based browsers, don't show prompt if it's already installed
      if (!isStandalone) {
        setDeferredPrompt(e);
        setShowPrompt(true);
      }
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    if (isStandalone) {
      setShowPrompt(false);
      setShowIOSPrompt(false);
    }

    window.addEventListener("appinstalled", () => {
      setShowPrompt(false);
      setShowIOSPrompt(false);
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
    setShowIOSPrompt(false);
    localStorage.setItem("pwa_install_dismissed", "true");
    setDismissed(true);
  };

  if (dismissed) return null;

  return (
    <AnimatePresence>
      {/* Android/Chromium Standard Install Prompt */}
      {showPrompt && (
        <motion.div
          initial={{ y: 100, opacity: 0, scale: 0.9 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 100, opacity: 0, scale: 0.9 }}
          transition={{ type: "spring", stiffness: 120, damping: 15 }}
          className="fixed bottom-6 left-6 right-6 md:left-auto md:right-6 z-50 md:max-w-sm p-5 rounded-2xl bg-slate-900/90 backdrop-blur-xl border border-slate-700/50 shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] text-white flex flex-col gap-4"
        >
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-tr from-blue-500 to-cyan-400 p-3 rounded-xl shadow-lg shadow-blue-500/25 flex-shrink-0">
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

      {/* iOS-specific Custom Install Prompt */}
      {showIOSPrompt && isIOS && (
        <motion.div
          initial={{ y: 100, opacity: 0, scale: 0.9 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 100, opacity: 0, scale: 0.9 }}
          transition={{ type: "spring", stiffness: 120, damping: 15 }}
          className="fixed bottom-6 left-6 right-6 md:left-auto md:right-6 z-50 md:max-w-sm p-5 rounded-2xl bg-slate-900/90 backdrop-blur-xl border border-slate-700/50 shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] text-white flex flex-col gap-4"
        >
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-tr from-blue-500 to-cyan-400 p-3 rounded-xl shadow-lg shadow-blue-500/25 flex-shrink-0">
                <FaMobileAlt className="text-xl text-slate-950" />
              </div>
              <div>
                <h3 className="font-extrabold text-lg text-white">Install GrowSharks</h3>
                <p className="text-xs text-slate-300">Add to your Home Screen for the best experience on iOS.</p>
              </div>
            </div>
            <button 
              onClick={handleClose}
              className="text-slate-400 hover:text-white transition-colors p-1"
            >
              <FaTimes />
            </button>
          </div>

          <div className="bg-slate-950/60 rounded-xl p-3.5 border border-slate-800/80 text-sm flex flex-col gap-3">
            <div className="flex items-start gap-2.5">
              <span className="flex items-center justify-center bg-blue-500/10 text-blue-400 font-bold rounded-full w-5 h-5 text-xs flex-shrink-0 mt-0.5">1</span>
              <p className="text-slate-300 text-xs leading-relaxed">
                Tap the share button <SafariShareIcon /> in Safari's toolbar.
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="flex items-center justify-center bg-blue-500/10 text-blue-400 font-bold rounded-full w-5 h-5 text-xs flex-shrink-0 mt-0.5">2</span>
              <p className="text-slate-300 text-xs leading-relaxed">
                Scroll down and tap <span className="font-semibold text-white">Add to Home Screen</span> <AddToHomeIcon />.
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="flex items-center justify-center bg-blue-500/10 text-blue-400 font-bold rounded-full w-5 h-5 text-xs flex-shrink-0 mt-0.5">3</span>
              <p className="text-slate-300 text-xs leading-relaxed">
                Tap <span className="font-semibold text-blue-400">Add</span> in the top-right corner.
              </p>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleClose}
              className="px-5 py-2 text-sm font-semibold rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-all active:scale-95"
            >
              Got It
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default InstallPWA;
