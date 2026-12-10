"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  ChartNoAxesCombined,
  LayoutDashboard,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react";
import { brand } from "@/lib/config";
import { isReportKind, webReportTitles } from "@/lib/analytics/types";

const MIN = 180;
const MAX = 360;
const DEFAULT = 240;
const navigation = [
  { href: "/", label: "ダッシュボード", Icon: LayoutDashboard },
  { href: "/recipes", label: "レシピ一覧", Icon: BookOpen },
  { href: "/analytics", label: "アナリティクス", Icon: ChartNoAxesCombined },
];

function readSidebar() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(brand.sidebarStorageKey) || "{}",
    );
    return {
      width: Math.max(MIN, Math.min(MAX, Number(saved.width) || DEFAULT)),
      collapsed: saved.collapsed === true,
    };
  } catch {
    return { width: DEFAULT, collapsed: false };
  }
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [width, setWidth] = useState(DEFAULT);
  const [collapsed, setCollapsed] = useState(false);
  const [ready, setReady] = useState(false);
  const [resizing, setResizing] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      const saved = readSidebar();
      setWidth(saved.width);
      setCollapsed(saved.collapsed);
      setReady(true);
    });
  }, []);
  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(
          brand.sidebarStorageKey,
          JSON.stringify({ width, collapsed }),
        );
      } catch {
        /* Storage may be disabled. */
      }
    }, 150);
    return () => window.clearTimeout(timer);
  }, [width, collapsed, ready]);
  useEffect(() => {
    if (!resizing) return;
    const move = (event: PointerEvent) =>
      setWidth(Math.max(MIN, Math.min(MAX, event.clientX)));
    const stop = () => setResizing(false);
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerup", stop);
    document.addEventListener("pointercancel", stop);
    document.body.classList.add("resizing-sidebar");
    return () => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerup", stop);
      document.removeEventListener("pointercancel", stop);
      document.body.classList.remove("resizing-sidebar");
    };
  }, [resizing]);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const active =
    navigation.find(({ href }) => pathname === href || (href !== "/" && pathname.startsWith(href + "/"))) || navigation[0];
  const reportKind = pathname.startsWith("/analytics/") ? pathname.split("/")[2] : "";
  const reportTitle = isReportKind(reportKind) ? webReportTitles[reportKind] : undefined;

  return (
    <div
      className={`app-shell${collapsed ? " sidebar-collapsed" : ""}`}
      style={{ "--sidebar-expanded-width": `${width}px` } as CSSProperties}
    >
      <a className="skip-link" href="#main">
        本文へ移動
      </a>
      <header className="mobile-header">
        <button
          className="icon-button"
          type="button"
          aria-label="メニューを開く"
          aria-expanded={menuOpen}
          aria-controls="main-sidebar"
          onClick={() => setMenuOpen(true)}
        >
          <Menu size={21} />
        </button>
        <span className="mobile-title">
          <Image src={brand.logo} alt={brand.name} width={102} height={27} />
          <small>{brand.adminLabel}</small>
        </span>
      </header>
      {menuOpen && (
        <button
          className="sidebar-overlay"
          type="button"
          aria-hidden="true"
          tabIndex={-1}
          onClick={() => setMenuOpen(false)}
        />
      )}
      <aside
        className={`sidebar${menuOpen ? " mobile-open" : ""}`}
        id="main-sidebar"
        aria-label="メインメニュー"
      >
        <button
          className="mobile-close"
          type="button"
          aria-label="メニューを閉じる"
          onClick={() => setMenuOpen(false)}
        >
          <X size={18} />
        </button>
        <div className="brand-row">
          <div className="brand-identity">
            <Image src={brand.logo} alt={brand.name} width={170} height={46} />
            <span>{brand.adminLabel}</span>
          </div>
          <button
            className="sidebar-toggle"
            type="button"
            aria-label={
              collapsed ? "サイドバーを広げる" : "サイドバーを折りたたむ"
            }
            title={collapsed ? "サイドバーを広げる" : "サイドバーを折りたたむ"}
            onClick={() => setCollapsed((value) => !value)}
          >
            {collapsed ? (
              <PanelLeftOpen size={18} />
            ) : (
              <PanelLeftClose size={18} />
            )}
          </button>
        </div>
        <div className="workspace-label">ワークスペース</div>
        <nav className="primary-nav">
          {navigation.map(({ href, label, Icon }) => (
            <Link
              key={href}
              href={href}
              className={`nav-item${active.href === href ? " active" : ""}`}
              aria-current={active.href === href ? "page" : undefined}
              aria-label={label}
              title={label}
              onClick={() => setMenuOpen(false)}
            >
              <Icon size={18} />
              <span>{label}</span>
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <span className="sidebar-note">UI試作 · サンプルデータ</span>
        </div>
      </aside>
      <div
        className={`sidebar-resize-handle${resizing ? " is-resizing" : ""}`}
        role="separator"
        aria-label="サイドバーの幅"
        aria-orientation="vertical"
        aria-valuemin={MIN}
        aria-valuemax={MAX}
        aria-valuenow={width}
        tabIndex={collapsed ? -1 : 0}
        onPointerDown={(event) => {
          event.preventDefault();
          setResizing(true);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            setWidth((value) =>
              Math.max(
                MIN,
                Math.min(MAX, value + (event.key === "ArrowRight" ? 8 : -8)),
              ),
            );
          }
          if (event.key === "Home" || event.key === "End") {
            event.preventDefault();
            setWidth(event.key === "Home" ? MIN : MAX);
          }
        }}
      />
      <main id="main" className="workspace">
        <div className="page-frame">
          <div className="topbar">
            <span>
              ワークスペース <span className="breadcrumb-slash">/</span>{" "}
              {reportTitle ? (
                <>
                  <Link href="/analytics">{active.label}</Link>
                  <span className="breadcrumb-slash" aria-hidden="true">/</span>
                  <strong>{reportTitle}</strong>
                </>
              ) : <strong>{active.label}</strong>}
            </span>
            <span className="topbar-note">UI試作</span>
          </div>
          {children}
        </div>
      </main>
      <nav className="mobile-tabbar" aria-label="画面切り替え">
        {navigation.map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            className={active.href === href ? "active" : ""}
            aria-current={active.href === href ? "page" : undefined}
          >
            <span>
              <Icon size={21} />
            </span>
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
