import { CATEGORY_COLORS } from '../data.js';
import { getIcon } from '../icons.js';

export function renderCalendarView(activities, state, appHandler) {
  // Calendar month state
  const currentDate = state.calendarDate || new Date();
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth(); // 0-indexed

  // First day of month & Days in month
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startingDayOfWeek = firstDay.getDay(); // 0 = Sunday
  const totalDays = lastDay.getDate();

  // Previous month last day
  const prevMonthLastDay = new Date(year, month, 0).getDate();

  // Today string YYYY-MM-DD
  const todayObj = new Date();
  const todayStr = `${todayObj.getFullYear()}-${String(todayObj.getMonth() + 1).padStart(2, '0')}-${String(
    todayObj.getDate()
  ).padStart(2, '0')}`;

  // Build grid matrix cells
  const cells = [];

  // 1. Previous month padded days
  for (let i = startingDayOfWeek - 1; i >= 0; i--) {
    const dayNum = prevMonthLastDay - i;
    const prevDate = new Date(year, month - 1, dayNum);
    const dateStr = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}-${String(
      prevDate.getDate()
    ).padStart(2, '0')}`;

    cells.push({
      dateStr,
      dayNum,
      isCurrentMonth: false
    });
  }

  // 2. Current month days
  for (let d = 1; d <= totalDays; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    cells.push({
      dateStr,
      dayNum: d,
      isCurrentMonth: true
    });
  }

  // 3. Next month padded days to complete 35 or 42 cells
  const remainingCells = 42 - cells.length;
  for (let d = 1; d <= remainingCells; d++) {
    const nextDate = new Date(year, month + 1, d);
    const dateStr = `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, '0')}-${String(
      nextDate.getDate()
    ).padStart(2, '0')}`;

    cells.push({
      dateStr,
      dayNum: d,
      isCurrentMonth: false
    });
  }

  // Group activities by date YYYY-MM-DD
  const activitiesByDate = {};
  activities.forEach((act) => {
    if (!activitiesByDate[act.date]) {
      activitiesByDate[act.date] = [];
    }
    activitiesByDate[act.date].push(act);
  });

  return `
    <div class="space-y-6">
      <!-- Calendar Header Bar -->
      <div class="bg-white p-5 rounded-xl border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            ${getIcon('calendar', 'w-5 h-5')}
          </div>
          <div>
            <h3 class="text-base font-bold text-slate-900">${year}년 ${month + 1}월</h3>
            <p class="text-xs text-slate-500 mt-0.5">달력에서 활동 일정을 한눈에 확인하고 바로 등록하세요</p>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <button
            data-action="cal-today"
            class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            오늘
          </button>
          <div class="flex items-center bg-slate-100 rounded-lg p-1 border border-slate-200">
            <button
              data-action="cal-prev"
              class="p-1.5 hover:bg-white text-slate-600 rounded-md transition-colors cursor-pointer"
              title="이전 달"
            >
              ${getIcon('chevronLeft', 'w-4 h-4')}
            </button>
            <button
              data-action="cal-next"
              class="p-1.5 hover:bg-white text-slate-600 rounded-md transition-colors cursor-pointer"
              title="다음 달"
            >
              ${getIcon('chevronRight', 'w-4 h-4')}
            </button>
          </div>
        </div>
      </div>

      <!-- Calendar Grid Container -->
      <div class="bg-white rounded-xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <!-- Day Header Row -->
        <div class="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-center text-xs font-bold py-3">
          <span class="text-rose-500">일</span>
          <span class="text-slate-700">월</span>
          <span class="text-slate-700">화</span>
          <span class="text-slate-700">수</span>
          <span class="text-slate-700">목</span>
          <span class="text-slate-700">금</span>
          <span class="text-blue-600">토</span>
        </div>

        <!-- Days Matrix -->
        <div class="grid grid-cols-7 divide-x divide-y divide-slate-200/80">
          ${cells
            .map((cell, idx) => {
              const dayActs = activitiesByDate[cell.dateStr] || [];
              const isToday = cell.dateStr === todayStr;
              const colIdx = idx % 7;
              const isSunday = colIdx === 0;
              const isSaturday = colIdx === 6;

              return `
              <div
                class="p-1 sm:p-2 min-h-[68px] sm:min-h-[90px] flex flex-col justify-between transition-colors relative group ${
                  cell.isCurrentMonth ? 'bg-white' : 'bg-slate-50/50 opacity-50'
                } ${isToday ? 'bg-blue-50/30 font-bold' : ''}"
              >
                <!-- Cell Header -->
                <div class="flex items-center justify-between">
                  <span
                    class="text-[11px] sm:text-xs font-mono font-semibold rounded-full w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center ${
                      isToday
                        ? 'bg-blue-600 text-white shadow-2xs'
                        : isSunday
                        ? 'text-rose-500'
                        : isSaturday
                        ? 'text-blue-600'
                        : 'text-slate-700'
                    }"
                  >
                    ${cell.dayNum}
                  </span>

                  <button
                    data-action="open-add-date"
                    data-date="${cell.dateStr}"
                    class="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 p-0.5 sm:p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-all cursor-pointer"
                    title="${cell.dateStr} 활동 추가"
                  >
                    ${getIcon('plus', 'w-3 h-3 sm:w-3.5 sm:h-3.5')}
                  </button>
                </div>

                <!-- Cell Activity Items -->
                <div class="mt-0.5 sm:mt-1 space-y-0.5 sm:space-y-1 flex-1 overflow-y-auto max-h-16 sm:max-h-20">
                  ${dayActs
                    .map((act) => {
                      const catStyle = CATEGORY_COLORS[act.category] || CATEGORY_COLORS['기타'];
                      return `
                      <div
                        data-action="view-detail"
                        data-id="${act.id}"
                        class="text-[10px] sm:text-[11px] p-0.5 sm:p-1 rounded-md font-medium truncate cursor-pointer transition-transform hover:scale-[1.02] border ${catStyle.bg} ${catStyle.text} ${catStyle.border}"
                        title="${act.title} (${act.place})"
                      >
                        <span class="font-bold mr-0.5 hidden sm:inline">[${act.category}]</span>
                        ${act.title}
                      </div>
                    `;
                    })
                    .join('')}
                </div>
              </div>
            `;
            })
            .join('')}
        </div>
      </div>
    </div>
  `;
}
