import { CLUB_INFO } from '../data.js';
import { getIcon } from '../icons.js';

export function renderClubInfoView(activities, state, appHandler) {
  const importStatus = state.importStatusMessage || '';

  return `
    <div class="space-y-6 max-w-4xl mx-auto">
      <!-- Club Banner -->
      <div class="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white p-8 rounded-2xl shadow-sm relative overflow-hidden">
        <div class="absolute right-0 top-0 translate-x-10 -translate-y-10 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div class="relative z-10 space-y-3">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-bold border border-blue-500/30">
            ${getIcon('sparkles', 'w-3.5 h-3.5')}
            <span>SYMMETRY VER 1.0</span>
          </div>
          <h2 class="text-2xl sm:text-3xl font-black tracking-tight">${CLUB_INFO.title}</h2>
          <p class="text-sm text-slate-300 max-w-xl">
            ${CLUB_INFO.description}
          </p>
        </div>
      </div>

      <!-- Team & Members -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="bg-white p-6 rounded-xl border border-slate-200/80 shadow-2xs space-y-4">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              ${getIcon('users', 'w-5 h-5')}
            </div>
            <div>
              <h3 class="text-sm font-bold text-slate-900">운영 및 개발팀</h3>
              <p class="text-xs text-slate-500">${CLUB_INFO.name} ${CLUB_INFO.team}</p>
            </div>
          </div>

          <div class="space-y-2 text-xs pt-2 border-t border-slate-100">
            <div class="flex justify-between items-center py-1">
              <span class="text-slate-500 font-medium">분과 카테고리</span>
              <span class="font-bold text-slate-800">${CLUB_INFO.category}</span>
            </div>
            <div class="flex justify-between items-center py-1">
              <span class="text-slate-500 font-medium">개발 참여자</span>
              <div class="flex gap-1.5">
                ${CLUB_INFO.members
                  .map(
                    (m) => `
                  <span class="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md font-bold text-[11px]">
                    ${m}
                  </span>
                `
                  )
                  .join('')}
              </div>
            </div>
          </div>
        </div>

        <!-- Tech Stack -->
        <div class="bg-white p-6 rounded-xl border border-slate-200/80 shadow-2xs space-y-4">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              ${getIcon('code2', 'w-5 h-5')}
            </div>
            <div>
              <h3 class="text-sm font-bold text-slate-900">시스템 기술 스택</h3>
              <p class="text-xs text-slate-500">순수 Vanilla JS & Local DB 기반</p>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2 text-xs pt-2">
            ${CLUB_INFO.techStack
              .map(
                (tech) => `
              <div class="p-2.5 bg-slate-50 rounded-lg border border-slate-100 flex items-center gap-2">
                ${getIcon('checkCircle', 'w-4 h-4 text-emerald-500 shrink-0')}
                <span>${tech}</span>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      </div>

      <!-- Local DB Storage & Backup Card -->
      <div class="bg-white p-6 rounded-xl border border-slate-200/80 shadow-2xs space-y-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center">
              ${getIcon('hardDrive', 'w-5 h-5')}
            </div>
            <div>
              <h3 class="text-sm font-bold text-slate-900">로컬스토리지 데이터 관리</h3>
              <p class="text-xs text-slate-500">
                브라우저 LocalStorage 저장 키:
                <code class="font-mono text-blue-700 bg-blue-50 px-1 py-0.5 rounded">"club_activities_v1"</code>
              </p>
            </div>
          </div>
          <span class="text-xs font-mono font-bold bg-slate-100 text-slate-700 px-3 py-1 rounded-full">
            총 ${activities.length}개 레코드
          </span>
        </div>

        ${
          importStatus
            ? `
          <div class="p-3 bg-emerald-50 text-emerald-800 rounded-lg text-xs font-semibold flex items-center gap-2 border border-emerald-200">
            ${getIcon('checkCircle', 'w-4 h-4 text-emerald-600')}
            <span>${importStatus}</span>
          </div>
        `
            : ''
        }

        <div class="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-100">
          <button
            id="btn-backup-export"
            class="bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs px-4 py-2.5 rounded-lg shadow-2xs flex items-center gap-2 transition-colors cursor-pointer"
          >
            ${getIcon('download', 'w-4 h-4')}
            <span>백업 파일 내보내기 (.json)</span>
          </button>

          <label class="bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs px-4 py-2.5 rounded-lg shadow-2xs flex items-center gap-2 transition-colors cursor-pointer">
            ${getIcon('upload', 'w-4 h-4')}
            <span>백업 파일 복원 (.json)</span>
            <input type="file" id="input-backup-import" accept=".json" class="hidden" />
          </label>

          <button
            data-action="reset-data"
            class="bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-semibold text-xs px-4 py-2.5 rounded-lg shadow-2xs flex items-center gap-2 transition-colors cursor-pointer ml-auto"
          >
            ${getIcon('rotateCcw', 'w-4 h-4')}
            <span>기본 샘플 4건으로 복원</span>
          </button>
        </div>
      </div>
    </div>
  `;
}
