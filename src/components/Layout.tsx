import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Boxes,
  Building2,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Cog,
  Factory,
  FileText,
  GitBranch,
  Layers,
  LayoutDashboard,
  LogOut,
  PackageCheck,
  PanelLeft,
  Search,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Target,
  Truck,
  Users,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface NavChild {
  to: string;
  label: string;
  moduleKey: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavGroup {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  to?: string;
  moduleKey?: string;
  children?: NavChild[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    id: 'overview',
    label: 'Overview',
    icon: LayoutDashboard,
    children: [
      { to: '/', label: 'Dashboard', moduleKey: 'dashboard', icon: LayoutDashboard },
    ],
  },
  {
    id: 'operations',
    label: 'Operations',
    icon: Factory,
    children: [
      { to: '/products', label: 'Products', moduleKey: 'products', icon: Layers },
      { to: '/engineering', label: 'Engineering', moduleKey: 'engineering', icon: Cog },
      { to: '/production', label: 'Production', moduleKey: 'production', icon: Factory },
      { to: '/machines', label: 'Machines', moduleKey: 'machines', icon: Wrench },
      { to: '/inventory', label: 'Inventory', moduleKey: 'inventory', icon: Boxes },
      { to: '/quality', label: 'Quality', moduleKey: 'quality', icon: ClipboardCheck },
      { to: '/subcontracting', label: 'Subcontracting', moduleKey: 'subcontracting', icon: PackageCheck },
      { to: '/dispatch', label: 'Dispatch', moduleKey: 'dispatch', icon: Truck },
    ],
  },
  {
    id: 'sales',
    label: 'Sales & CRM',
    icon: Building2,
    children: [
      { to: '/leads', label: 'Lead Management', moduleKey: 'leads', icon: Target },
      { to: '/crm', label: 'CRM & Sales', moduleKey: 'crm', icon: Building2 },
      { to: '/traceability', label: 'Order Traceability', moduleKey: 'traceability', icon: GitBranch },
    ],
  },
  {
    id: 'finance',
    label: 'Purchase & Finance',
    icon: Wallet,
    children: [
      { to: '/purchase', label: 'Purchase', moduleKey: 'purchase', icon: ShoppingCart },
      { to: '/finance', label: 'Finance', moduleKey: 'finance', icon: FileText },
      { to: '/reports', label: 'Reports', moduleKey: 'reports', icon: BarChart3 },
    ],
  },
  {
    id: 'system',
    label: 'System & HR',
    icon: Settings,
    children: [
      { to: '/hr', label: 'HR & Employees', moduleKey: 'hr', icon: Users },
      { to: '/admin', label: 'Administration', moduleKey: 'admin', icon: ShieldCheck },
      { to: '/settings', label: 'Company Profile', moduleKey: 'dashboard', icon: Settings },
    ],
  },
];

export function Layout() {
  const { user, logout, hasPermission } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [showNotifs, setShowNotifs] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showRailProfileMenu, setShowRailProfileMenu] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const visibleGroups = NAV_GROUPS.map((g) => {
    if (g.to && g.moduleKey) {
      return hasPermission(g.moduleKey, 'view') ? g : null;
    }
    const kids = (g.children || []).filter((c) => hasPermission(c.moduleKey, 'view'));
    return kids.length > 0 ? { ...g, children: kids } : null;
  }).filter(Boolean) as NavGroup[];

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    overview: true,
    operations: true,
    sales: true,
    finance: true,
    system: true,
  });

  useEffect(() => {
    for (const g of visibleGroups) {
      if (g.children?.some((c) => (c.to === '/' ? location.pathname === '/' : location.pathname.startsWith(c.to)))) {
        setOpenGroups((prev) => ({ ...prev, [g.id]: true }));
      }
    }
  }, [location.pathname]);

  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const allFlatItems = visibleGroups.flatMap((g) =>
    g.to ? [{ to: g.to, label: 'Dashboard', group: 'Overview' }] : (g.children || []).map((c) => ({ ...c, group: g.label })),
  );
  const activeRoute =
    allFlatItems.find((n) => (n.to === '/' ? location.pathname === '/' : location.pathname.startsWith(n.to))) ||
    { group: 'Overview', label: 'Dashboard', to: '/' };

  const searchMatches = globalSearch.trim()
    ? allFlatItems.filter((i) => i.label.toLowerCase().includes(globalSearch.toLowerCase())).slice(0, 6)
    : [];

  const initials = (user?.fullName || 'BT')
    .replace('[DEMO] ', '')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex h-screen overflow-hidden bg-gradient-to-br from-slate-100 via-sky-50/40 to-slate-100">
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/50 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Locked Floating Charcoal Drawer (Collapsible between Grouped Tree & Icon Rail) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex h-screen shrink-0 flex-col p-3 transition-all duration-200 lg:static lg:translate-x-0 ${collapsed ? 'lg:w-[88px]' : 'w-72'
          } ${mobileOpen ? 'translate-x-0 w-72' : '-translate-x-full'}`}
      >
        <div className="flex h-full flex-col rounded-2xl border border-slate-200/90 bg-white text-slate-700 shadow-lg shadow-slate-200/60">
          {/* White Logo Card */}
          <div className="p-3 pb-2">
            {collapsed ? (
              <button
                type="button"
                onClick={() => setCollapsed(false)}
                title="Brasstech Engineering Pvt. Ltd. — Click to expand"
                className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white p-1 shadow-xs transition-transform hover:scale-105"
              >
                <img
                  src="/brand/favicon.png"
                  alt="Brasstech"
                  className="h-9 w-9 object-contain"
                />
              </button>
            ) : (
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm lg:justify-center">
                <img
                  src="/brand/brasstech-logo.png"
                  alt="Brasstech Engineering Pvt. Ltd."
                  className="h-16 w-full object-contain"
                />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="ml-2 shrink-0 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            )}
          </div>

          {/* Navigation: Icon Rail when collapsed, Grouped Accordion Tree when expanded */}
          {collapsed ? (
            <nav className="no-scrollbar flex-1 space-y-2 overflow-y-auto overflow-x-hidden px-2.5 py-2">
              {visibleGroups.map((group, gIdx) => {
                const GroupIcon = group.icon;
                if (group.to) {
                  const active = location.pathname === group.to;
                  return (
                    <NavLink
                      key={group.id}
                      to={group.to}
                      title={group.label}
                      className={`mx-auto flex h-11 w-11 items-center justify-center rounded-xl transition-all ${active
                        ? 'bg-gradient-to-br from-[#0099d8] to-[#0284c7] text-white shadow-md shadow-sky-500/30'
                        : 'text-[#38bdf8] hover:bg-slate-800/90 hover:text-white'
                        }`}
                    >
                      <GroupIcon className="h-5 w-5" />
                    </NavLink>
                  );
                }

                return (
                  <div
                    key={group.id}
                    className={`space-y-1.5 ${gIdx > 0 ? 'border-t border-slate-200 pt-2' : ''}`}
                  >
                    {group.children?.map((child) => {
                      const ChildIcon = child.icon;
                      return (
                        <NavLink
                          key={child.to}
                          to={child.to}
                          end={child.to === '/'}
                          title={child.label}
                          className={({ isActive }) =>
                            `mx-auto flex h-11 w-11 items-center justify-center rounded-xl transition-all ${isActive
                              ? 'bg-gradient-to-br from-[#0099d8] to-[#0284c7] text-white shadow-md shadow-sky-500/30'
                              : 'text-[#0099d8] hover:bg-sky-50 hover:text-[#0284c7]'
                            }`
                          }
                        >
                          <ChildIcon className="h-5 w-5" />
                        </NavLink>
                      );
                    })}
                  </div>
                );
              })}
            </nav>
          ) : (
            <nav className="no-scrollbar flex-1 space-y-1.5 overflow-y-auto overflow-x-hidden px-3 py-2">
              {visibleGroups.map((group) => {
                const GroupIcon = group.icon;

                if (group.to) {
                  const active = location.pathname === group.to;
                  return (
                    <NavLink
                      key={group.id}
                      to={group.to}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center justify-between rounded-xl px-2.5 py-2 text-sm font-semibold transition-all ${active
                        ? 'bg-[#0099d8]/15 text-white'
                        : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                        }`}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${active ? 'bg-[#0099d8] text-white shadow-sm' : 'bg-slate-800 text-[#38bdf8]'
                            }`}
                        >
                          <GroupIcon className="h-4 w-4" />
                        </span>
                        <span>{group.label}</span>
                      </span>
                      <ChevronRight className="h-4 w-4 text-slate-400" />
                    </NavLink>
                  );
                }

                const hasActiveChild = group.children?.some((c) =>
                c.to === '/' ? location.pathname === '/' : location.pathname.startsWith(c.to),
              );
                const isOpen = Boolean(openGroups[group.id]);

                return (
                  <div key={group.id} className="space-y-1">
                    <button
                      type="button"
                      onClick={() => toggleGroup(group.id)}
                      className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-[15px] font-bold transition-all ${hasActiveChild
                        ? 'bg-sky-50 text-[#0284c7]'
                        : 'text-slate-800 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${hasActiveChild ? 'bg-[#0099d8] text-white shadow-sm' : 'bg-sky-50 text-[#0099d8]'
                            }`}
                        >
                          <GroupIcon className="h-4 w-4" />
                        </span>
                        <span>{group.label}</span>
                      </span>
                      {isOpen ? (
                        <ChevronDown className="h-4 w-4 text-slate-400" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-slate-400" />
                      )}
                    </button>

                    {isOpen && group.children && (
                      <div className="ml-5 space-y-1 border-l border-slate-200 pl-3">
                        {group.children.map((child) => {
                          const ChildIcon = child.icon;
                          return (
                            <NavLink
                              key={child.to}
                              to={child.to}
                              end={child.to === '/'}
                              onClick={() => setMobileOpen(false)}
                              className={({ isActive }) =>
                                `group flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold transition-all ${isActive
                                  ? 'bg-gradient-to-r from-[#0099d8] to-[#0284c7] text-white shadow-md shadow-sky-500/25'
                                  : 'text-slate-600 hover:bg-sky-50/70 hover:text-[#0284c7]'
                                }`
                              }
                            >
                              {({ isActive }) => (
                                <>
                                  <ChildIcon
                                    className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : 'text-[#0099d8]'}`}
                                  />
                                  <span className="truncate">{child.label}</span>
                                </>
                              )}
                            </NavLink>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          )}

          {/* User Profile & Logout Footer */}
          <div className="relative border-t border-slate-200/80 p-3">
            {collapsed ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowRailProfileMenu((v) => !v)}
                  title={`${user?.fullName} — Profile & Options`}
                  className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#0099d8] to-slate-900 text-xs font-bold text-white shadow-xs hover:ring-2 hover:ring-[#0099d8]"
                >
                  {initials}
                </button>
                {showRailProfileMenu && (
                  <div className="absolute bottom-0 left-14 z-50 w-52 rounded-2xl border border-slate-200 bg-white p-2 text-xs shadow-xl">
                    <div className="border-b border-slate-100 px-2.5 pb-2 mb-1.5">
                      <p className="truncate font-bold text-slate-900">{user?.fullName}</p>
                      <p className="truncate text-[11px] text-slate-500">{user?.roleName}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => { setCollapsed(false); setShowRailProfileMenu(false); }}
                      className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 font-medium text-slate-700 hover:bg-sky-50 hover:text-[#0284c7]"
                    >
                      <PanelLeft className="h-3.5 w-3.5 text-[#0099d8]" /> Expand Sidebar
                    </button>
                    <button
                      type="button"
                      onClick={() => { navigate('/settings'); setShowRailProfileMenu(false); }}
                      className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Settings className="h-3.5 w-3.5 text-slate-500" /> Company Profile
                    </button>
                    <button
                      type="button"
                      onClick={logout}
                      className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="h-3.5 w-3.5" /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0099d8] to-slate-900 text-xs font-bold text-white shadow-xs">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-900">{user?.fullName}</p>
                    <p className="truncate text-[11px] text-slate-500">{user?.roleName}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={logout}
                  title="Logout"
                  className="rounded-lg p-2 text-slate-500 hover:bg-white hover:text-rose-600 hover:shadow-xs"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Column (Simple clean top bar, black sidebar unchanged) */}
      <div className="flex h-screen min-w-0 flex-1 flex-col overflow-hidden bg-slate-50">
        <header className="z-20 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 sm:px-6 no-print">
          {/* Left: Toggle + Breadcrumb + Search Pill */}
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => {
                if (window.innerWidth < 1024) {
                  setMobileOpen((m) => !m);
                } else {
                  setCollapsed((c) => !c);
                }
              }}
              title="Toggle sidebar"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-xs hover:bg-slate-50 hover:text-[#0099d8]"
            >
              <PanelLeft className="h-4 w-4" />
            </button>

            <div className="hidden items-center gap-1.5 text-sm sm:flex whitespace-nowrap">
              <span className="text-slate-400">{activeRoute.group}</span>
              <span className="text-slate-300">/</span>
              <span className="font-semibold text-slate-900">{activeRoute.label}</span>
            </div>

            <div className="relative ml-1 w-full max-w-sm">
              <Search className="pointer-events-none absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && searchMatches.length > 0) {
                    navigate(searchMatches[0].to);
                    setGlobalSearch('');
                  }
                }}
                placeholder="Search pages, orders, heat lots..."
                className="w-full rounded-full border border-slate-200/90 bg-white py-1.5 pl-9 pr-4 text-sm text-slate-700 shadow-xs placeholder:text-slate-400 focus:border-[#0099d8] focus:outline-none"
              />
              {searchMatches.length > 0 && (
                <div className="absolute left-0 right-0 top-10 z-30 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl">
                  {searchMatches.map((m) => (
                    <button
                      key={m.to}
                      type="button"
                      onClick={() => {
                        navigate(m.to);
                        setGlobalSearch('');
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-sky-50 hover:text-[#0099d8]"
                    >
                      <span>{m.label}</span>
                      <span className="text-[10px] text-slate-400">{m.group}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Notification Bell + User Profile Pill */}
          <div className="relative flex items-center gap-2.5 shrink-0">
            <div className="relative">
              <button
                type="button"
                onClick={() => { setShowNotifs((v) => !v); setShowProfileMenu(false); }}
                title="Notifications"
                className="relative flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-xs hover:bg-slate-50 hover:text-[#0099d8]"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                  2
                </span>
              </button>
              {showNotifs && (
                <div className="absolute right-0 top-11 z-30 w-72 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl text-xs">
                  <p className="mb-2 font-bold text-slate-900">Plant Alerts</p>
                  <div className="space-y-2">
                    <div className="rounded-xl bg-slate-50 p-2.5">
                      <p className="font-semibold text-slate-800">Heat Lot HT-CW614N-8841 Approved</p>
                      <p className="text-slate-500">AMETEK Spectro check passed (4,250 kg).</p>
                    </div>
                    <div className="rounded-xl bg-amber-50 p-2.5">
                      <p className="font-semibold text-amber-900">Subcontract Challan SC-2026-001</p>
                      <p className="text-amber-700">600 pcs Nickel Plating due in 4 days.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => { setShowProfileMenu((v) => !v); setShowNotifs(false); }}
                className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1.5 pr-3 shadow-xs hover:bg-slate-50"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#0099d8] to-slate-900 text-[11px] font-bold text-white">
                  {initials}
                </span>
                <span className="hidden text-left sm:block">
                  <span className="block text-xs font-bold leading-tight text-slate-900">
                    {(user?.fullName || '').replace('[DEMO] ', '')}
                  </span>
                  <span className="block text-[10px] leading-tight text-slate-500">
                    {user?.roleName}
                  </span>
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>
              {showProfileMenu && (
                <div className="absolute right-0 top-11 z-30 w-48 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl text-xs">
                  <button
                    type="button"
                    onClick={() => { navigate('/settings'); setShowProfileMenu(false); }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Settings className="h-3.5 w-3.5" /> Company Profile
                  </button>
                  <button
                    type="button"
                    onClick={logout}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto overflow-x-hidden p-3 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
