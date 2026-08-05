import { CATEGORIES, CATEGORY_COLORS } from '../data.js';
import { getIcon } from '../icons.js';

export function renderActivityListView(activities, state, appHandler) {
  const { searchQuery, selectedCategory, viewMode, sortBy, currentPage, itemsPerPage } = state;

  // Filter activities
  let filtered = activities.filter((act) => {
    // Category filter
    if (selectedCategory && selectedCategory !== 'all' && act.category !== selectedCategory) {
      return false;
    }

    // Search query filter
    if (searchQuery && searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      const matchTitle = act.title.toLowerCase().includes(query);
      const matchPlace = act.place.toLowerCase().includes(query);
      const matchCategory = act.category.toLowerCase().includes(query);
      const matchMemo = (act.memo || '').toLowerCase().includes(query);
      if (!matchTitle && !matchPlace && !matchCategory && !matchMemo) {
        return false;
      }
    }

    return true;
  });

  // Sort activities
  filtered.sort((a, b) => {
    if (sortBy === 'date-asc') {
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    }
    if (sortBy === 'title') {
      return a.title.localeCompare(b.title, 'ko');
    }
    if (sortBy === 'members') {
      return (b.memberCount || 0) - (a.memberCount || 0);
    }
    // Default: date-desc
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });

  // Pagination calculation
  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const validPage = Math.min(currentPage, totalPages);
  const startIndex = (validPage - 1) * itemsPerPage;
  const paginatedItems = filtered.slice(startIndex, startIndex + itemsPerPage);

  return `
    <div class="space-y-5">
      <!-- Filter Controls Bar -->
      <div class="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <!-- Category Filter Chips -->
        <div class="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          <button
            data-action="set-category"
            data-cat="all"
            class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              selectedCategory === 'all'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }"
          >
            전체보기 (${activities.length})
          </button>
          ${CATEGORIES.map((cat) => {
            const count = activities.filter((a) => a.category === cat).length;
            const isSelected = selectedCategory === cat;
            return `
              <button
                data-action="set-category"
                data-cat="${cat}"
                class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }"
              >
                ${cat} (${count})
              </button>
            `;
          }).join('')}
        </div>

        <!-- Sort & View Toggle -->
        <div class="flex items-center justify-between md:justify-end gap-3 shrink-0">
          <!-- Sort Dropdown -->
          <div class="flex items-center gap-1.5 text-xs text-slate-500">
            <span>정렬:</span>
            <select
              data-action="change-sort"
              class="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
            >
              <option value="date-desc" ${sortBy === 'date-desc' ? 'selected' : ''}>최신일자순</option>
              <option value="date-asc" ${sortBy === 'date-asc' ? 'selected' : ''}>오래된순</option>
              <option value="title" ${sortBy === 'title' ? 'selected' : ''}>활동명순</option>
              <option value="members" ${sortBy === 'members' ? 'selected' : ''}>참여인원순</option>
            </select>
          </div>

          <!-- View Mode Toggle Buttons -->
          <div class="flex items-center bg-slate-100 rounded-lg p-1 border border-slate-200">
            <button
              data-action="set-viewmode"
              data-mode="grid"
              class="p-1.5 rounded-md transition-colors cursor-pointer ${
                viewMode === 'grid' ? 'bg-white text-blue-600 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
              }"
              title="그리드 카드 보기"
            >
              ${getIcon('grid', 'w-4 h-4')}
            </button>
            <button
              data-action="set-viewmode"
              data-mode="table"
              class="p-1.5 rounded-md transition-colors cursor-pointer ${
                viewMode === 'table' ? 'bg-white text-blue-600 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
              }"
              title="테이블 보기"
            >
              ${getIcon('table', 'w-4 h-4')}
            </button>
          </div>
        </div>
      </div>

      <!-- Main Activity List Container -->
      ${
        paginatedItems.length === 0
          ? `
        <div class="bg-white p-12 rounded-xl border border-slate-200/80 text-center space-y-3">
          <div class="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
            ${getIcon('search', 'w-6 h-6')}
          </div>
          <h3 class="text-sm font-bold text-slate-800">검색 조건에 맞는 활동 내역이 없습니다</h3>
          <p class="text-xs text-slate-400 max-w-sm mx-auto">검색어를 변경하거나 카테고리 필터를 초기화해 보세요.</p>
          <button
            data-action="open-add"
            class="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-4 py-2 rounded-lg transition-colors cursor-pointer"
          >
            ${getIcon('plus', 'w-4 h-4')}
            <span>새 활동 등록하기</span>
          </button>
        </div>
      `
          : viewMode === 'grid'
          ? `
        <!-- Grid View Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          ${paginatedItems
            .map((act) => {
              const catStyle = CATEGORY_COLORS[act.category] || CATEGORY_COLORS['기타'];
              return `
              <div
                data-action="view-detail"
                data-id="${act.id}"
                class="bg-white p-5 rounded-xl border border-slate-200/80 shadow-2xs hover:border-slate-300 transition-all flex flex-col justify-between space-y-4 group cursor-pointer"
              >
                <div class="space-y-2.5">
                  <div class="flex items-center justify-between">
                    <span class="text-xs font-bold px-2.5 py-0.5 rounded-md border ${catStyle.badge} ${catStyle.border}">
                      ${act.category}
                    </span>
                    <span class="text-xs font-mono font-semibold text-slate-400">
                      ${act.date}
                    </span>
                  </div>

                  <h3 class="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug">
                    ${act.title}
                  </h3>

                  <div class="space-y-1 pt-1 text-xs text-slate-500">
                    <div class="flex items-center gap-2">
                      ${getIcon('mapPin', 'w-3.5 h-3.5 text-slate-400 shrink-0')}
                      <span class="truncate">${act.place}</span>
                    </div>
                    <div class="flex items-center gap-2">
                      ${getIcon('users', 'w-3.5 h-3.5 text-slate-400 shrink-0')}
                      <span>참여 인원 ${act.memberCount}명</span>
                    </div>
                  </div>

                  ${
                    act.memo
                      ? `<p class="text-xs text-slate-500 line-clamp-2 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                          ${act.memo}
                        </p>`
                      : ''
                  }
                </div>

                <div class="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span class="text-blue-600 font-semibold group-hover:underline flex items-center gap-1">
                    상세보기 ${getIcon('chevronRight', 'w-3.5 h-3.5')}
                  </span>
                  <div class="flex items-center gap-1" onclick="event.stopPropagation()">
                    <button
                      data-action="edit-act"
                      data-id="${act.id}"
                      class="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors cursor-pointer"
                      title="수정"
                    >
                      ${getIcon('edit', 'w-3.5 h-3.5')}
                    </button>
                    <button
                      data-action="delete-act"
                      data-id="${act.id}"
                      class="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                      title="삭제"
                    >
                      ${getIcon('trash2', 'w-3.5 h-3.5')}
                    </button>
                  </div>
                </div>
              </div>
            `;
            })
            .join('')}
        </div>
      `
          : `
        <!-- Table View -->
        <div class="bg-white rounded-xl border border-slate-200/80 shadow-2xs overflow-x-auto">
          <table class="w-full text-xs text-left border-collapse">
            <thead>
              <tr class="bg-slate-50 text-slate-600 border-b border-slate-200 font-bold">
                <th class="p-3 whitespace-nowrap">날짜</th>
                <th class="p-3 whitespace-nowrap">분류</th>
                <th class="p-3">활동명</th>
                <th class="p-3 whitespace-nowrap">장소</th>
                <th class="p-3 whitespace-nowrap text-center">참여인원</th>
                <th class="p-3 whitespace-nowrap text-right">관리</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${paginatedItems
                .map((act) => {
                  const catStyle = CATEGORY_COLORS[act.category] || CATEGORY_COLORS['기타'];
                  return `
                  <tr
                    data-action="view-detail"
                    data-id="${act.id}"
                    class="hover:bg-slate-50 transition-colors cursor-pointer group"
                  >
                    <td class="p-3 font-mono font-medium text-slate-500 whitespace-nowrap">${act.date}</td>
                    <td class="p-3 whitespace-nowrap">
                      <span class="px-2 py-0.5 rounded font-bold border ${catStyle.badge} ${catStyle.border}">
                        ${act.category}
                      </span>
                    </td>
                    <td class="p-3 font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                      ${act.title}
                    </td>
                    <td class="p-3 text-slate-600 whitespace-nowrap">${act.place}</td>
                    <td class="p-3 font-mono text-center font-semibold text-slate-700 whitespace-nowrap">${act.memberCount}명</td>
                    <td class="p-3 text-right whitespace-nowrap" onclick="event.stopPropagation()">
                      <div class="inline-flex items-center gap-1">
                        <button
                          data-action="edit-act"
                          data-id="${act.id}"
                          class="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors cursor-pointer"
                          title="수정"
                        >
                          ${getIcon('edit', 'w-3.5 h-3.5')}
                        </button>
                        <button
                          data-action="delete-act"
                          data-id="${act.id}"
                          class="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                          title="삭제"
                        >
                          ${getIcon('trash2', 'w-3.5 h-3.5')}
                        </button>
                      </div>
                    </td>
                  </tr>
                `;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      `
      }

      <!-- Pagination Footer -->
      ${
        totalPages > 1
          ? `
        <div class="flex items-center justify-between bg-white px-4 py-3 rounded-xl border border-slate-200/80 shadow-2xs text-xs">
          <span class="text-slate-500">
            총 <strong class="text-slate-800 font-mono">${totalItems}</strong>건 중
            <strong class="text-slate-800 font-mono">${startIndex + 1}-${Math.min(startIndex + itemsPerPage, totalItems)}</strong>건 표시
          </span>

          <div class="flex items-center gap-1">
            <button
              data-action="change-page"
              data-page="${validPage - 1}"
              ${validPage <= 1 ? 'disabled' : ''}
              class="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer"
            >
              ${getIcon('chevronLeft', 'w-4 h-4')}
            </button>

            ${Array.from({ length: totalPages }, (_, i) => i + 1)
              .map(
                (p) => `
                <button
                  data-action="change-page"
                  data-page="${p}"
                  class="w-8 h-8 rounded-lg font-bold transition-all cursor-pointer ${
                    p === validPage
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'text-slate-600 hover:bg-slate-100'
                  }"
                >
                  ${p}
                </button>
              `
              )
              .join('')}

            <button
              data-action="change-page"
              data-page="${validPage + 1}"
              ${validPage >= totalPages ? 'disabled' : ''}
              class="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer"
            >
              ${getIcon('chevronRight', 'w-4 h-4')}
            </button>
          </div>
        </div>
      `
          : ''
      }
    </div>
  `;
}
