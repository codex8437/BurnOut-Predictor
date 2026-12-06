const Footer = () => {
  return (
    <footer className="mt-6 w-full border-t border-white/10 bg-[#0b1120] px-6 pt-4 pb-3 text-gray-300">
      <div className="flex items-center justify-center gap-2 text-xs font-medium">
        <p>© 2026 BurnoutPredict AI. All rights reserved.</p>

        <div className="flex items-center gap-4">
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