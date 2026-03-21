import type { ReactNode } from "react";
import { Layers } from "lucide-react";
import Link from "next/link";

type NavbarProps = {
  children?: ReactNode;
};

type PageLayoutProps = {
  children: ReactNode;
  className?: string;
};

function Navbar({ children }: NavbarProps) {
  return (
    <header className="fixed top-0 right-0 left-0 z-50 border-t-2 border-t-indigo-600 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur-sm">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-6">
        <Link
          href="/"
          className="flex items-center gap-2 transition-all duration-200"
        >
          <Layers className="h-5 w-5 text-indigo-600" aria-hidden="true" />
          <span className="bg-linear-to-r from-indigo-600 to-violet-600 bg-clip-text text-lg font-extrabold text-transparent">
            SkillGrid
          </span>
          <span className="ml-2 rounded-full bg-linear-to-r from-indigo-600 to-violet-600 px-2 py-0.5 text-xs font-semibold text-white">
            Beta
          </span>
        </Link>

        <div>{children}</div>
      </div>
    </header>
  );
}

function PageLayout({ children, className }: PageLayoutProps) {
  return (
    <div className={`min-h-screen bg-background pt-16 ${className ?? ""}`}>
      {children}
    </div>
  );
}

export { Navbar as default, PageLayout };
