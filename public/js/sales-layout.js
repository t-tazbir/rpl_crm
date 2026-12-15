// One shared Sales workspace shell used by both the Sales workspace and lead details.
function mountSalesLayout() {
  const sidebarMount = document.getElementById('salesSidebarMount');
  const navbarMount = document.getElementById('salesNavbarMount');
  if (!sidebarMount || !navbarMount) {
    console.error('Sales layout mounts are missing from this page.');
    return;
  }

  sidebarMount.innerHTML = `
    <div id="overlay" class="fixed inset-0 bg-slate-900/50 z-30 hidden" onclick="closeSidenav()"></div>
    <aside id="sidenav" class="fixed inset-y-0 left-0 z-40 w-72 -translate-x-full bg-ink text-white flex flex-col justify-between md:static md:translate-x-0 md:w-64 md:shrink-0 md:h-screen md:overflow-y-auto">
      <div>
        <div class="px-6 py-6 border-b border-white/10 flex items-center justify-between">
          <div><p class="text-[11px] uppercase tracking-[0.18em] text-gold font-semibold">Rangs Properties Ltd</p><h1 class="font-display text-xl font-semibold mt-1 leading-tight">My<br>Dashboard</h1></div>
          <button onclick="closeSidenav()" class="md:hidden text-white/60 hover:text-white p-1" aria-label="Close menu"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
        </div>
        <nav class="p-4 space-y-1" id="navList" aria-label="Sales workspace">
          <a class="nav-item w-full flex items-center justify-between text-left px-4 py-2.5 rounded-lg text-slate-300 hover:bg-white/5 transition" data-tab="today" data-route-link href="/todaysfollowup"><span class="flex items-center gap-3"><span class="nav-dot w-1.5 h-1.5 rounded-full bg-slate-500"></span><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 3v3M16 3v3"/></svg><span class="text-sm font-medium">Today's Follow-ups</span></span><span id="badgeToday" class="hidden text-[10px] font-bold bg-gold text-ink rounded-full px-1.5 py-0.5 min-w-[18px] text-center"></span></a>
          <a class="nav-item w-full flex items-center gap-3 text-left px-4 py-2.5 rounded-lg text-slate-300 hover:bg-white/5 transition" data-tab="leads" data-route-link href="/leads"><span class="nav-dot w-1.5 h-1.5 rounded-full bg-slate-500"></span><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 6h16M4 12h16M4 18h10"/></svg><span class="text-sm font-medium">My Leads</span></a>
          <a class="nav-item w-full flex items-center justify-between text-left px-4 py-2.5 rounded-lg text-slate-300 hover:bg-white/5 transition" data-tab="stale" data-route-link href="/staleleads"><span class="flex items-center gap-3"><span class="nav-dot w-1.5 h-1.5 rounded-full bg-slate-500"></span><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 9v4m0 4h.01M10.3 3.9 2.7 17a2 2 0 0 0 1.7 3h15.2a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/></svg><span class="text-sm font-medium">Stale Leads</span></span><span id="badgeStale" class="hidden text-[10px] font-bold bg-brand-rose text-white rounded-full px-1.5 py-0.5 min-w-[18px] text-center"></span></a>
          <a class="nav-item w-full flex items-center gap-3 text-left px-4 py-2.5 rounded-lg text-slate-300 hover:bg-white/5 transition" data-tab="todo" data-route-link href="/mytodos"><span class="nav-dot w-1.5 h-1.5 rounded-full bg-slate-500"></span><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg><span class="text-sm font-medium">To-Do</span></a>
          <a class="nav-item w-full flex items-center gap-3 text-left px-4 py-2.5 rounded-lg text-slate-300 hover:bg-white/5 transition" data-tab="performance" data-route-link href="/myperform"><span class="nav-dot w-1.5 h-1.5 rounded-full bg-slate-500"></span><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3v18h18"/><path d="M7 15l4-6 3 3 5-7"/></svg><span class="text-sm font-medium">My Performance</span></a>
          <a class="nav-item w-full flex items-center gap-3 text-left px-4 py-2.5 rounded-lg text-slate-300 hover:bg-white/5 transition" data-tab="profile" data-route-link href="/myprofile"><span class="nav-dot w-1.5 h-1.5 rounded-full bg-slate-500"></span><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg><span class="text-sm font-medium">My Profile</span></a>
        </nav>
      </div>
      <div class="p-4 border-t border-white/10">
        <a href="/myprofile" data-route-link class="w-full flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-white/5 transition text-left mb-2"><img id="sidebarAvatar" src="" class="w-9 h-9 rounded-full object-cover border border-white/10 hidden" alt=""><span id="sidebarAvatarFallback" class="w-9 h-9 rounded-full bg-gold text-ink font-display font-semibold flex items-center justify-center text-sm shrink-0"></span><span class="min-w-0"><span id="sidebarUserName" class="block text-sm font-medium text-white truncate"></span><span id="sidebarUserRole" class="block text-xs text-slate-400 truncate"></span></span></a>
        <button onclick="logout()" class="w-full bg-white/5 hover:bg-brand-rose/90 hover:text-white text-slate-300 py-2 rounded-lg text-sm font-medium transition">Logout</button>
      </div>
    </aside>`;

  navbarMount.innerHTML = `
    <header class="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-hair px-4 sm:px-6 py-3 flex items-center justify-between">
      <button onclick="openSidenav()" class="md:hidden p-1.5 -ml-1.5 text-ink" aria-label="Open menu"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
      <p class="font-display text-sm font-semibold text-ink">Rangs — My Dashboard</p>
      <span class="text-xs text-slate-400 hidden sm:block">Sales Workspace</span>
    </header>`;

  const routeTabs = {
    '/todaysfollowup': 'today', '/leads': 'leads', '/staleleads': 'stale',
    '/mytodos': 'todo', '/myperform': 'performance', '/myprofile': 'profile'
  };
  const activeTab = location.pathname.startsWith('/leads/') ? 'leads' : routeTabs[location.pathname];
  if (activeTab) {
    const activeLink = sidebarMount.querySelector(`.nav-item[data-tab="${activeTab}"]`);
    if (activeLink) {
      activeLink.dataset.active = 'true';
      activeLink.setAttribute('aria-current', 'page');
    }
  }
  const displayName = localStorage.getItem('name') || '';
  const displayRole = (localStorage.getItem('role') || '').replace(/_/g, ' ');
  sidebarMount.querySelector('#sidebarUserName').textContent = displayName;
  sidebarMount.querySelector('#sidebarUserRole').textContent = displayRole;
  const initials = displayName.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();
  sidebarMount.querySelector('#sidebarAvatarFallback').textContent = initials || 'U';

  window.openSidenav = function () {
    document.getElementById('sidenav').classList.remove('-translate-x-full');
    document.getElementById('overlay').classList.remove('hidden');
  };
  window.closeSidenav = function () {
    document.getElementById('sidenav').classList.add('-translate-x-full');
    document.getElementById('overlay').classList.add('hidden');
  };
  window.logout = async function () {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch (_) { /* clear the local display state even if logout cannot reach the API */ }
    localStorage.clear();
    location.assign('/login.html');
  };
}

if (document.getElementById('salesSidebarMount') && document.getElementById('salesNavbarMount')) {
  mountSalesLayout();
} else if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountSalesLayout, { once: true });
} else {
  mountSalesLayout();
}
