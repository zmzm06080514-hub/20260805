import { CATEGORIES, CATEGORY_COLORS } from './data.js';
import { getIcon } from './icons.js';
import {
  initDB,
  getActivities,
  addActivity,
  updateActivity,
  deleteActivity,
  resetDBData,
  exportBackupJSON,
  importBackupJSON
} from './db.js';

import { renderDashboardView } from './views/dashboard.js';
import { renderActivityListView } from './views/activityList.js';
import { renderCalendarView } from './views/calendar.js';
import { renderReportView, setupReportEvents } from './views/report.js';
import { renderClubInfoView } from './views/clubInfo.js';
import { renderModals } from './views/modals.js';

class App {
  constructor() {
    this.state = {
      activities: [],
      activeTab: 'dashboard',
      searchQuery: '',
      selectedCategory: 'all',
      viewMode: 'grid',
      sortBy: 'date-desc',
      currentPage: 1,
      itemsPerPage: 6,
      calendarDate: new Date(),
      reportPreset: 'all',
      reportStartDate: '',
      reportEndDate: '',
      isMobileMenuOpen: false,
      isFormModalOpen: false,
      editingActivity: null,
      prefillDate: null,
      detailActivity: null,
      deletingActivity: null,
      importStatusMessage: '',
      formErrors: {}
    };

    this.rootEl = document.getElementById('app');
  }

  async init() {
    try {
      const initialData = await initDB();
      this.state.activities = initialData;
    } catch (err) {
      console.error('Database initialization error:', err);
    }

    this.renderSkeleton();
    this.attachGlobalListeners();
    this.updateUI();
  }

  /**
   * Render initial DOM skeleton frame
   */
  renderSkeleton() {
    this.rootEl.innerHTML = `
      <div class="flex h-screen bg-slate-100 overflow-hidden font-sans">
        <!-- Sidebar Navigation Container -->
        <div id="sidebar-container" class="no-print"></div>

        <!-- Main Content Column -->
        <div class="flex-1 flex flex-col min-w-0 overflow-hidden">
          <!-- Top Sticky Header -->
          <div id="header-container" class="no-print"></div>

          <!-- Main Scrollable Tab View Area -->
          <main class="flex-1 overflow-y-auto p-3 sm:p-6 lg:p-8 pb-20 md:pb-8">
            <div id="view-container" class="max-w-7xl mx-auto space-y-6"></div>
          </main>
        </div>

        <!-- Mobile Bottom Navigation Bar -->
        <div id="mobile-nav-container" class="no-print"></div>

        <!-- Modals Root Overlay -->
        <div id="modal-container"></div>
      </div>
    `;
  }

  /**
   * Re-render current UI state
   */
  updateUI() {
    this.renderHeader();
    this.renderSidebar();
    this.renderMobileNav();
    this.renderCurrentView();
    this.renderModalLayer();
  }

  /**
   * Render Top Header
   */
  renderHeader() {
    const container = document.getElementById('header-container');
    if (!container) return;

    const TAB_TITLES = {
      dashboard: { title: '활동 대시보드', subtitle: '동아리 주요 실적 및 현황 요약' },
      list: { title: '활동 기록 목록', subtitle: '전체 동아리 일지 조회 및 관리' },
      calendar: { title: '활동 캘린더', subtitle: '월별 일정 모아보기 및 간편 등록' },
      report: { title: '공식 보고서 생성', subtitle: 'PDF / CSV 보고서 내보내기' },
      info: { title: '동아리 정보', subtitle: '시스템 정보 및 로컬 DB 백업' }
    };

    const currentInfo = TAB_TITLES[this.state.activeTab] || TAB_TITLES.dashboard;
    const todayStr = new Date().toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'short'
    });

    container.innerHTML = `
      <header class="bg-white border-b border-slate-200/80 px-4 sm:px-6 py-3.5 sm:py-4 sticky top-0 z-10 shadow-2xs">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <!-- Title & Mobile Hamburger Button -->
          <div class="flex items-center justify-between sm:justify-start gap-3">
            <div class="flex items-center gap-2.5">
              <button
                data-action="toggle-mobile-menu"
                class="md:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                aria-label="메뉴 열기"
              >
                ${getIcon('menu', 'w-5 h-5')}
              </button>
              <div>
                <div class="flex items-center gap-2">
                  <h2 class="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">${currentInfo.title}</h2>
                  <span class="bg-blue-50 text-blue-700 text-xs font-bold px-2.5 py-0.5 rounded-full border border-blue-200/80">
                    ${this.state.activities.length}건
                  </span>
                </div>
                <p class="text-[11px] sm:text-xs text-slate-500 mt-0.5 hidden xs:block">${currentInfo.subtitle}</p>
              </div>
            </div>

            <!-- Mobile Top Quick Add -->
            <button
              data-action="open-add"
              class="sm:hidden bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-2xs flex items-center gap-1 transition-colors cursor-pointer shrink-0"
            >
              ${getIcon('plus', 'w-3.5 h-3.5')}
              <span>등록</span>
            </button>
          </div>

          <!-- Search & Desktop Actions -->
          <div class="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <div class="relative flex-1 sm:flex-none sm:min-w-[220px] lg:min-w-[260px]">
              <span class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                ${getIcon('search', 'w-4 h-4')}
              </span>
              <input
                type="text"
                id="header-search-input"
                value="${this.state.searchQuery}"
                placeholder="활동명, 장소, 카테고리 검색..."
                class="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-7 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
              ${
                this.state.searchQuery
                  ? `
                <button
                  data-action="clear-search"
                  class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                >
                  ${getIcon('x', 'w-3.5 h-3.5')}
                </button>
              `
                  : ''
              }
            </div>

            <div class="hidden xl:flex items-center gap-1.5 bg-slate-50 text-slate-600 px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 shrink-0">
              ${getIcon('calendar', 'w-3.5 h-3.5 text-blue-600')}
              <span>${todayStr}</span>
            </div>

            <button
              data-action="open-add"
              class="hidden sm:flex bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs font-semibold px-3.5 py-2 rounded-lg shadow-2xs items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            >
              ${getIcon('plus', 'w-4 h-4')}
              <span>활동 등록</span>
            </button>
          </div>
        </div>
      </header>
    `;

    // Attach search input key listener
    const searchInput = document.getElementById('header-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.state.searchQuery = e.target.value;
        if (this.state.activeTab !== 'list') {
          this.state.activeTab = 'list';
        }
        this.state.currentPage = 1;
        this.updateUI();
      });
    }
  }

  /**
   * Render Sidebar (Desktop & Mobile Drawer)
   */
  renderSidebar() {
    const container = document.getElementById('sidebar-container');
    if (!container) return;

    const navItems = [
      { id: 'dashboard', label: '대시보드', icon: 'layoutDashboard' },
      { id: 'list', label: '활동 목록', icon: 'listFilter', badge: this.state.activities.length },
      { id: 'calendar', label: '캘린더', icon: 'calendar' },
      { id: 'report', label: '보고서 생성', icon: 'fileText' },
      { id: 'info', label: '동아리 정보', icon: 'info' }
    ];

    const categoryCounts = CATEGORIES.reduce((acc, cat) => {
      acc[cat] = this.state.activities.filter((a) => a.category === cat).length;
      return acc;
    }, {});

    const sidebarHTML = `
      <div class="flex flex-col h-full bg-white text-slate-700 font-sans">
        <!-- Brand -->
        <div class="p-5 border-b border-slate-100 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-lg shadow-md shadow-blue-500/20">
              N
            </div>
            <div>
              <h1 class="font-bold text-slate-900 text-base leading-tight">SYMMETRY</h1>
              <p class="text-[11px] text-blue-600 font-semibold tracking-wide uppercase">동아리 활동 기록</p>
            </div>
          </div>
          <!-- Mobile Close Button -->
          <button
            data-action="close-mobile-menu"
            class="md:hidden p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            aria-label="메뉴 닫기"
          >
            ${getIcon('x', 'w-5 h-5')}
          </button>
        </div>

        <!-- Add Button -->
        <div class="p-4">
          <button
            data-action="open-add"
            class="w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold py-2.5 px-4 rounded-lg shadow-2xs flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            ${getIcon('plusCircle', 'w-4 h-4')}
            <span>새 활동 등록하기</span>
          </button>
        </div>

        <!-- Nav List -->
        <nav class="flex-1 px-3 space-y-1 overflow-y-auto">
          <div class="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-3 py-2">메뉴</div>
          ${navItems
            .map((item) => {
              const isActive = this.state.activeTab === item.id;
              return `
              <button
                data-action="set-tab"
                data-tab="${item.id}"
                class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg font-medium text-sm transition-all cursor-pointer ${
                  isActive
                    ? 'bg-blue-50 text-blue-600 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }"
              >
                <div class="flex items-center gap-3">
                  ${getIcon(item.icon, `w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`)}
                  <span>${item.label}</span>
                </div>
                ${
                  item.badge !== undefined
                    ? `<span class="text-xs font-mono font-bold px-2 py-0.5 rounded-full ${
                        isActive ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                      }">${item.badge}</span>`
                    : ''
                }
              </button>
            `;
            })
            .join('')}

          <div class="pt-4 border-t border-slate-100">
            <div class="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-3 py-2">카테고리</div>
            ${CATEGORIES.map((cat) => {
              const count = categoryCounts[cat] || 0;
              const catStyle = CATEGORY_COLORS[cat];
              return `
                <div
                  data-action="filter-category-from-sidebar"
                  data-cat="${cat}"
                  class="flex items-center justify-between px-3 py-1.5 rounded-md text-xs hover:bg-slate-50 cursor-pointer transition-colors"
                >
                  <div class="flex items-center gap-2">
                    <span class="w-2 h-2 rounded-full ${catStyle.dot}"></span>
                    <span class="text-slate-600 font-medium">${cat}</span>
                  </div>
                  <span class="text-slate-400 font-mono">${count}</span>
                </div>
              `;
            }).join('')}
          </div>
        </nav>

        <!-- Footer -->
        <div class="p-4 border-t border-slate-100 bg-slate-50/50 space-y-3">
          <div class="flex items-center gap-2 text-xs text-slate-500">
            ${getIcon('hardDrive', 'w-4 h-4 text-slate-400')}
            <div>
              <p class="font-semibold text-slate-700">로컬스토리지 저장소</p>
              <p class="text-[10px] text-slate-400">LocalStorage Engine</p>
            </div>
          </div>

          <button
            data-action="reset-data"
            class="w-full flex items-center justify-center gap-1.5 py-1.5 px-2 text-xs text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
          >
            ${getIcon('rotateCcw', 'w-3.5 h-3.5')}
            <span>샘플 데이터 초기화</span>
          </button>
        </div>
      </div>
    `;

    container.innerHTML = `
      <!-- Desktop Sidebar -->
      <aside class="hidden md:flex w-64 bg-white text-slate-700 flex-col h-screen border-r border-slate-200/90 shrink-0 sticky top-0 shadow-xs">
        ${sidebarHTML}
      </aside>

      <!-- Mobile Drawer Overlay -->
      ${
        this.state.isMobileMenuOpen
          ? `
        <div class="md:hidden fixed inset-0 z-50 flex">
          <div
            data-action="close-mobile-menu"
            class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
          ></div>
          <div class="relative w-72 max-w-[80vw] bg-white h-full shadow-2xl flex flex-col z-10 transition-transform duration-300 animate-slide-in-left">
            ${sidebarHTML}
          </div>
        </div>
      `
          : ''
      }
    `;
  }

  /**
   * Render Mobile Bottom Navigation Bar
   */
  renderMobileNav() {
    const container = document.getElementById('mobile-nav-container');
    if (!container) return;

    const navs = [
      { id: 'dashboard', label: '대시보드', icon: 'layoutDashboard' },
      { id: 'list', label: '활동 목록', icon: 'listFilter' },
      { id: 'calendar', label: '캘린더', icon: 'calendar' },
      { id: 'report', label: '보고서', icon: 'fileText' }
    ];

    container.innerHTML = `
      <nav class="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-lg px-2 py-1.5 flex items-center justify-around">
        <button
          data-action="set-tab"
          data-tab="dashboard"
          class="flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg text-[10px] font-semibold transition-colors cursor-pointer ${
            this.state.activeTab === 'dashboard' ? 'text-blue-600 font-bold' : 'text-slate-500 hover:text-slate-800'
          }"
        >
          ${getIcon('layoutDashboard', 'w-5 h-5')}
          <span>대시보드</span>
        </button>

        <button
          data-action="set-tab"
          data-tab="list"
          class="flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg text-[10px] font-semibold transition-colors cursor-pointer ${
            this.state.activeTab === 'list' ? 'text-blue-600 font-bold' : 'text-slate-500 hover:text-slate-800'
          }"
        >
          ${getIcon('listFilter', 'w-5 h-5')}
          <span>활동 목록</span>
        </button>

        <!-- Center Quick Add Floating Button -->
        <button
          data-action="open-add"
          class="w-11 h-11 -mt-4 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-full shadow-md flex items-center justify-center transition-transform active:scale-95 cursor-pointer"
          title="새 활동 등록"
        >
          ${getIcon('plus', 'w-6 h-6')}
        </button>

        <button
          data-action="set-tab"
          data-tab="calendar"
          class="flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg text-[10px] font-semibold transition-colors cursor-pointer ${
            this.state.activeTab === 'calendar' ? 'text-blue-600 font-bold' : 'text-slate-500 hover:text-slate-800'
          }"
        >
          ${getIcon('calendar', 'w-5 h-5')}
          <span>캘린더</span>
        </button>

        <button
          data-action="set-tab"
          data-tab="report"
          class="flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg text-[10px] font-semibold transition-colors cursor-pointer ${
            this.state.activeTab === 'report' ? 'text-blue-600 font-bold' : 'text-slate-500 hover:text-slate-800'
          }"
        >
          ${getIcon('fileText', 'w-5 h-5')}
          <span>보고서</span>
        </button>
      </nav>
    `;
  }

  /**
   * Render Current Active Tab View
   */
  renderCurrentView() {
    const container = document.getElementById('view-container');
    if (!container) return;

    const { activeTab, activities } = this.state;

    if (activeTab === 'dashboard') {
      container.innerHTML = renderDashboardView(activities, this.state, this);
    } else if (activeTab === 'list') {
      container.innerHTML = renderActivityListView(activities, this.state, this);
    } else if (activeTab === 'calendar') {
      container.innerHTML = renderCalendarView(activities, this.state, this);
    } else if (activeTab === 'report') {
      container.innerHTML = renderReportView(activities, this.state, this);
      setupReportEvents(activities, this.state, (action) => this.handleAction(action));
    } else if (activeTab === 'info') {
      container.innerHTML = renderClubInfoView(activities, this.state, this);
      this.setupClubInfoEvents();
    }
  }

  /**
   * Render Modals Container Layer
   */
  renderModalLayer() {
    const container = document.getElementById('modal-container');
    if (!container) return;

    container.innerHTML = renderModals(this.state, this);
    this.setupModalEvents();
  }

  /**
   * Setup Event Listeners inside Activity Registration Form Modal
   */
  setupModalEvents() {
    const form = document.getElementById('activity-registration-form');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(form);

        const title = (formData.get('title') || '').toString().trim();
        const category = (formData.get('category') || '정기회의').toString();
        const date = (formData.get('date') || '').toString();
        const place = (formData.get('place') || '').toString().trim();
        const memberCount = parseInt((formData.get('memberCount') || '0').toString(), 10);
        const memo = (formData.get('memo') || '').toString().trim();

        // Validation checks
        const errors = {};
        if (!title) errors.title = '활동명을 입력해 주세요.';
        if (!date) errors.date = '진행 일자를 선택해 주세요.';
        if (!place) errors.place = '진행 장소를 입력해 주세요.';
        if (isNaN(memberCount) || memberCount <= 0) errors.memberCount = '1명 이상의 참여 인원을 입력해 주세요.';

        if (Object.keys(errors).length > 0) {
          this.state.formErrors = errors;
          this.renderModalLayer();
          return;
        }

        const payload = {
          title,
          category,
          date,
          place,
          memberCount,
          memo
        };

        if (this.state.editingActivity) {
          payload.id = this.state.editingActivity.id;
          await updateActivity(payload);
        } else {
          await addActivity(payload);
        }

        this.state.activities = await getActivities();
        this.state.isFormModalOpen = false;
        this.state.editingActivity = null;
        this.state.prefillDate = null;
        this.state.formErrors = {};
        this.updateUI();
      });
    }

    // Modal backdrops click close
    const formBackdrop = document.getElementById('modal-backdrop-form');
    if (formBackdrop) {
      formBackdrop.addEventListener('click', () => {
        this.state.isFormModalOpen = false;
        this.state.editingActivity = null;
        this.state.prefillDate = null;
        this.state.formErrors = {};
        this.updateUI();
      });
    }

    const detailBackdrop = document.getElementById('modal-backdrop-detail');
    if (detailBackdrop) {
      detailBackdrop.addEventListener('click', () => {
        this.state.detailActivity = null;
        this.updateUI();
      });
    }

    const deleteBackdrop = document.getElementById('modal-backdrop-delete');
    if (deleteBackdrop) {
      deleteBackdrop.addEventListener('click', () => {
        this.state.deletingActivity = null;
        this.updateUI();
      });
    }
  }

  /**
   * Setup Backup / Restore File Picker Events in Club Info view
   */
  setupClubInfoEvents() {
    const backupExportBtn = document.getElementById('btn-backup-export');
    if (backupExportBtn) {
      backupExportBtn.addEventListener('click', () => {
        exportBackupJSON();
      });
    }

    const backupImportInput = document.getElementById('input-backup-import');
    if (backupImportInput) {
      backupImportInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = async (event) => {
          try {
            const items = await importBackupJSON(event.target.result);
            this.state.activities = items;
            this.state.importStatusMessage = `성공적으로 ${items.length}건의 기록을 로컬 DB에 복원했습니다.`;
            this.updateUI();
          } catch (err) {
            alert(err.message);
          }
        };
        reader.readAsText(file);
      });
    }
  }

  /**
   * Global Event Delegation for data-action attributes
   */
  attachGlobalListeners() {
    document.addEventListener('click', async (e) => {
      const target = e.target.closest('[data-action]');
      if (!target) return;

      const action = target.getAttribute('data-action');
      if (!action) return;

      if (action === 'toggle-mobile-menu') {
        this.state.isMobileMenuOpen = !this.state.isMobileMenuOpen;
        this.updateUI();
      } else if (action === 'close-mobile-menu') {
        this.state.isMobileMenuOpen = false;
        this.updateUI();
      } else if (action === 'set-tab') {
        const tab = target.getAttribute('data-tab');
        this.state.activeTab = tab;
        this.state.isMobileMenuOpen = false;
        this.updateUI();
      } else if (action === 'go-list') {
        this.state.activeTab = 'list';
        this.updateUI();
      } else if (action === 'go-report') {
        this.state.activeTab = 'report';
        this.updateUI();
      } else if (action === 'open-add') {
        this.state.isFormModalOpen = true;
        this.state.editingActivity = null;
        this.state.prefillDate = null;
        this.state.formErrors = {};
        this.state.isMobileMenuOpen = false;
        this.updateUI();
      } else if (action === 'open-add-date') {
        const date = target.getAttribute('data-date');
        this.state.isFormModalOpen = true;
        this.state.editingActivity = null;
        this.state.prefillDate = date;
        this.state.formErrors = {};
        this.updateUI();
      } else if (action === 'close-form-modal') {
        this.state.isFormModalOpen = false;
        this.state.editingActivity = null;
        this.state.prefillDate = null;
        this.state.formErrors = {};
        this.updateUI();
      } else if (action === 'close-detail-modal') {
        this.state.detailActivity = null;
        this.updateUI();
      } else if (action === 'close-delete-modal') {
        this.state.deletingActivity = null;
        this.updateUI();
      } else if (action === 'view-detail') {
        const id = target.getAttribute('data-id');
        const act = this.state.activities.find((a) => a.id === id);
        if (act) {
          this.state.detailActivity = act;
          this.updateUI();
        }
      } else if (action === 'edit-act' || action === 'trigger-edit-from-detail') {
        const id = target.getAttribute('data-id');
        const act = this.state.activities.find((a) => a.id === id);
        if (act) {
          this.state.detailActivity = null;
          this.state.editingActivity = act;
          this.state.isFormModalOpen = true;
          this.state.formErrors = {};
          this.updateUI();
        }
      } else if (action === 'delete-act' || action === 'trigger-delete-from-detail') {
        const id = target.getAttribute('data-id');
        const act = this.state.activities.find((a) => a.id === id);
        if (act) {
          this.state.detailActivity = null;
          this.state.deletingActivity = act;
          this.updateUI();
        }
      } else if (action === 'confirm-delete') {
        const id = target.getAttribute('data-id');
        if (id) {
          await deleteActivity(id);
          this.state.activities = await getActivities();
          this.state.deletingActivity = null;
          this.updateUI();
        }
      } else if (action === 'set-category') {
        const cat = target.getAttribute('data-cat');
        this.state.selectedCategory = cat;
        this.state.currentPage = 1;
        this.updateUI();
      } else if (action === 'filter-category-from-sidebar') {
        const cat = target.getAttribute('data-cat');
        this.state.selectedCategory = cat;
        this.state.activeTab = 'list';
        this.state.isMobileMenuOpen = false;
        this.state.currentPage = 1;
        this.updateUI();
      } else if (action === 'set-viewmode') {
        const mode = target.getAttribute('data-mode');
        this.state.viewMode = mode;
        this.updateUI();
      } else if (action === 'change-page') {
        const page = parseInt(target.getAttribute('data-page') || '1', 10);
        this.state.currentPage = page;
        this.updateUI();
      } else if (action === 'cal-prev') {
        const cur = this.state.calendarDate;
        this.state.calendarDate = new Date(cur.getFullYear(), cur.getMonth() - 1, 1);
        this.updateUI();
      } else if (action === 'cal-next') {
        const cur = this.state.calendarDate;
        this.state.calendarDate = new Date(cur.getFullYear(), cur.getMonth() + 1, 1);
        this.updateUI();
      } else if (action === 'cal-today') {
        this.state.calendarDate = new Date();
        this.updateUI();
      } else if (action === 'set-report-preset') {
        const preset = target.getAttribute('data-preset');
        this.state.reportPreset = preset;
        this.updateUI();
      } else if (action === 'clear-search') {
        this.state.searchQuery = '';
        this.updateUI();
      } else if (action === 'reset-data') {
        if (confirm('모든 데이터를 초기 샘플 데이터 4건으로 복원하시겠습니까?')) {
          const fresh = await resetDBData();
          this.state.activities = fresh;
          this.state.importStatusMessage = '샘플 데이터로 초기화되었습니다.';
          this.state.isMobileMenuOpen = false;
          this.updateUI();
        }
      }
    });

    // Global Select element changes
    document.addEventListener('change', (e) => {
      const select = e.target.closest('[data-action="change-sort"]');
      if (select) {
        this.state.sortBy = select.value;
        this.state.currentPage = 1;
        this.updateUI();
      }
    });
  }

  handleAction(action) {
    if (action.type === 'set-report-start') {
      this.state.reportStartDate = action.value;
      this.updateUI();
    } else if (action.type === 'set-report-end') {
      this.state.reportEndDate = action.value;
      this.updateUI();
    }
  }
}

export const app = new App();
