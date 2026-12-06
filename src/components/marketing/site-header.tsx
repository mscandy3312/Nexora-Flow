"use client";

import { ArrowRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { marketingNav, salesHref, siteConfig } from "@/lib/site";
import { LogoMark } from "@/components/brand/logo-mark";

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-ink/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-3"
          onClick={() => setOpen(false)}
          aria-label={`${siteConfig.name} inicio`}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#080b20] shadow-lg shadow-blue/30">
            <LogoMark className="h-8 w-8" />
          </span>
          <span className="text-sm font-bold tracking-[0.16em] text-white uppercase">
            NEXORA <span className="text-blue">Flow</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Principal">
          {marketingNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-white/65 transition-colors hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="#producto"
            className="text-sm font-medium text-white/65 transition-colors hover:text-white"
          >
            Ver producto
          </Link>
          <Button asChild size="sm">
            <a href={salesHref}>
              Solicitar demo
              <ArrowRight aria-hidden />
            </a>
          </Button>
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-white/80 transition-colors hover:bg-white/5 hover:text-white md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </div>

      {open ? (
        <div id="mobile-menu" className="border-t border-white/10 bg-ink px-4 py-5 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Móvil">
            {marketingNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-xl px-3 py-3 text-base font-medium text-white/75 transition-colors hover:bg-white/5 hover:text-white"
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-3">
            <Button asChild size="lg" className="w-full">
              <a href={salesHref} onClick={() => setOpen(false)}>
                Solicitar demo
                <ArrowRight aria-hidden />
              </a>
            </Button>
            <Link
              href="#producto"
              className="rounded-xl border border-white/10 px-4 py-3 text-center text-sm font-semibold text-white/75 transition-colors hover:bg-white/5 hover:text-white"
              onClick={() => setOpen(false)}
            >
              Ver producto
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
