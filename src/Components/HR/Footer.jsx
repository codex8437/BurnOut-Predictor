const Footer = () => {
  return (
    <footer className="mt-6 w-full min-w-0 border-t border-white/10 bg-[#0b1120] px-4 sm:px-6 pt-4 pb-3 text-gray-300">
      <div className="flex flex-col items-center justify-center gap-3 text-center text-xs font-medium sm:flex-row sm:flex-wrap sm:gap-4">
        <p>© 2026 BurnoutPredict AI. All rights reserved.</p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <span className="cursor-pointer transition hover:text-white">
            Privacy
          </span>

          <span className="cursor-pointer transition hover:text-white">
            Help & Support
          </span>

          <span className="cursor-pointer transition hover:text-white">
            Version 1.0
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;