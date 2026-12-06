const Footer = () => {
  return (
    <footer className="mt-8 pt-6 pb-2 border-t border-white/10">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">

        <p className="text-xs text-gray-500">
          © 2026 BurnOut Predictor. All rights reserved.
        </p>

        <div className="flex items-center gap-4 text-xs text-gray-500">
          <button className="hover:text-gray-300 transition">
            Privacy
          </button>

          <button className="hover:text-gray-300 transition">
            Support
          </button>

          <button className="hover:text-gray-300 transition">
            Help
          </button>
        </div>

      </div>
    </footer>
  );
};

export default Footer;