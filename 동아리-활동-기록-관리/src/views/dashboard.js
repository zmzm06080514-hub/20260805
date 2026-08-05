import { CATEGORIES, CATEGORY_COLORS } from '../data.js';
import { getIcon } from '../icons.js';

export function renderDashboardView(activities, state, appHandler) {
  const totalCount = activities.length;
  const totalMembers = activities.reduce((acc, curr) => acc + (Number(curr.memberCount) || 0), 0);
  const avgMembers = totalCount > 0 ? (totalMembers / totalCount).toFixed(1) : 0;

  // Category counts
  const categoryCounts = CATEGORIES.reduce((acc, cat) => {
    acc[cat] = activities.filter((a) => a.category === cat).length;
    return acc;
  }, {});

  // Find top category
  let topCategory = '-';
  let maxCount = 0;
  Object.entries(categoryCounts).forEach(([cat, count]) => {
    if (count > maxCount) {
      maxCount = count;
      topCategory = cat;
    }
  });

  // Recent 5 activities
  const recentActivities = [...activities].slice(0, 5);

  return `
    <div class="space-y-6">
      <!-- Top Stats Grid -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <!-- Stat 1 -->
        <div class="bg-white p-5 rounded-xl border border-slate-200/80 shadow-2xs hover:border-slate-300 transition-all">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-slate-500">총 기록 활동</span>
            <div class="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              ${getIcon('barChart3', 'w-5 h-5')}
            </div>
          </div>
          <div class="mt-3">
            <span class="text-2xl font-black text-slate-900 font-mono">${totalCount}</span>
            <span class="text-xs text-slate-500 ml-1">건</span>
          </div>
          <p class="text-[11px] text-slate-400 mt-1">로컬 DB 동기화 완료</p>
        </div>

        <!-- Stat 2 -->
        <div class="bg-white p-5 rounded-xl border border-slate-200/80 shadow-2xs hover:border-slate-300 transition-all">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-slate-500">누적 참여 인원</span>
            <div class="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              ${getIcon('users', 'w-5 h-5')}
            </div>
          </div>
          <div class="mt-3">
            <span class="text-2xl font-black text-slate-900 font-mono">${totalMembers}</span>
            <span class="text-xs text-slate-500 ml-1">명</span>
          </div>
          <p class="text-[11px] text-slate-400 mt-1">평균 회당 ${avgMembers}명 참여</p>
        </div>

        <!-- Stat 3 -->
        <div class="bg-white p-5 rounded-xl border border-slate-200/80 shadow-2xs hover:border-slate-300 transition-all">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-slate-500">주요 집중 분야</span>
            <div class="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              ${getIcon('pieChart', 'w-5 h-5')}
            </div>
          </div>
          <div class="mt-3">
            <span class="text-xl font-bold text-slate-900">${topCategory}</span>
          </div>
          <p class="text-[11px] text-slate-400 mt-1">전체 활동 중 ${maxCount}건 진행</p>
        </div>

        <!-- Stat 4 -->
        <div class="bg-white p-5 rounded-xl border border-slate-200/80 shadow-2xs hover:border-slate-300 transition-all">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-slate-500">보고서 내보내기</span>
            <div class="w-9 h-9 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              ${getIcon('fileText', 'w-5 h-5')}
            </div>
          </div>
          <div class="mt-3">
            <button
              data-action="go-report"
              class="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
            >
              <span>공식 보고서 생성</span>
              ${getIcon('arrowUpRight', 'w-3.5 h-3.5')}
            </button>
          </div>
          <p class="text-[11px] text-slate-400 mt-1">PDF & CSV 즉시 내보내기</p>
        </div>
      </div>

      <!-- Category Breakdown & Recent Activities Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Category Statistics -->
        <div class="bg-white p-5 rounded-xl border border-slate-200/80 shadow-2xs space-y-4">
          <div class="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 class="text-sm font-bold text-slate-900 flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-blue-600"></span>
              <span>카테고리별 비중</span>
            </h3>
            <span class="text-xs text-slate-400 font-mono">총 ${CATEGORIES.length}개 분야</span>
          </div>

          <div class="space-y-3.5">
            ${CATEGORIES.map((cat) => {
              const count = categoryCounts[cat] || 0;
              const percent = totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
              const catStyle = CATEGORY_COLORS[cat];

              return `
                <div class="space-y-1">
                  <div class="flex items-center justify-between text-xs">
                    <span class="font-semibold text-slate-700 flex items-center gap-1.5">
                      <span class="w-2 h-2 rounded-full ${catStyle.dot}"></span>
                      ${cat}
                    </span>
                    <span class="font-mono text-slate-500 font-medium">${count}건 (${percent}%)</span>
                  </div>
                  <div class="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="h-full ${catStyle.dot} transition-all duration-500" style="width: ${percent}%"></div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Recent Activities Feed -->
        <div class="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-200/80 shadow-2xs space-y-4">
          <div class="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 class="text-sm font-bold text-slate-900">최근 등록된 활동</h3>
              <p class="text-[11px] text-slate-400">최근 일자 순으로 정렬된 활동 목록</p>
            </div>
            <button
              data-action="go-list"
              class="text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors cursor-pointer"
            >
              전체보기 &rarr;
            </button>
          </div>

          ${
            recentActivities.length === 0
              ? `
            <div class="text-center py-10 text-slate-400 text-xs">
              <p>등록된 동아리 활동이 없습니다.</p>
              <button
                data-action="open-add"
                class="mt-2 text-blue-600 font-bold hover:underline cursor-pointer"
              >
                + 첫 활동 등록하기
              </button>
            </div>
          `
              : `
            <div class="divide-y divide-slate-100">
              ${recentActivities
                .map((act) => {
                  const catStyle = CATEGORY_COLORS[act.category] || CATEGORY_COLORS['기타'];
                  return `
                  <div
                    data-action="view-detail"
                    data-id="${act.id}"
                    class="py-3 flex items-center justify-between hover:bg-slate-50 px-2 rounded-lg transition-colors cursor-pointer group"
                  >
                    <div class="space-y-1 min-w-0 flex-1 pr-3">
                      <div class="flex items-center gap-2">
                        <span class="text-[10px] font-bold px-2 py-0.5 rounded border ${catStyle.badge} ${catStyle.border}">
                          ${act.category}
                        </span>
                        <h4 class="text-xs font-bold text-slate-800 group-hover:text-blue-600 truncate transition-colors">
                          ${act.title}
                        </h4>
                      </div>
                      <div class="flex items-center gap-3 text-[11px] text-slate-400">
                        <span class="font-mono">${act.date}</span>
                        <span>•</span>
                        <span class="truncate">${act.place}</span>
                      </div>
                    </div>

                    <div class="flex items-center gap-2 shrink-0">
                      <span class="text-xs font-mono text-slate-500 font-semibold bg-slate-100 px-2 py-0.5 rounded">
                        ${act.memberCount}명
                      </span>
                      <span class="text-slate-300 group-hover:text-blue-600 transition-colors">
                        ${getIcon('chevronRight', 'w-4 h-4')}
                      </span>
                    </div>
                  </div>
                `;
                })
                .join('')}
            </div>
          `
          }
        </div>
      </div>
    </div>
  `;
}
