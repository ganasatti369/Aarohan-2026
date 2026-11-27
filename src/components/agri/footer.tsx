import { Sprout } from "lucide-react";

export function Footer() {
  return (
    <footer className="footer">
      <div className="site-inner footer-inner">
        <span className="flex items-center gap-2">
          <Sprout size={16} className="text-primary" />
          Jay Kisan · From Seed to Harvest, Every Decision Smarter
        </span>
        <span>Built for Indian farmers in Telugu, Hindi & English.</span>
      </div>
    </footer>
  );
}
