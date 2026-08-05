import { CATEGORIES, CATEGORY_COLORS } from '../data.js';
import { getIcon } from '../icons.js';

/**
 * Render Modal Container Overlay
 */
export function renderModals(state, appHandler) {
  const { isFormModalOpen, editingActivity, prefillDate, detailActivity, deletingActivity, formErrors } = state;

  return `
    <!-- Activity Form Modal (Create / Edit) -->
    ${isFormModalOpen ? renderFormModal(editingActivity, prefillDate, formErrors) : ''}

    <!-- Activity Detail Modal -->
    ${detailActivity ? renderDetailModal(detailActivity) : ''}

    <!-- Delete Confirmation Modal -->
    ${deletingActivity ? renderDeleteModal(deletingActivity) : ''}
  `;
}

function renderFormModal(initialData, prefillDate, errors = {}) {
  const isEditing = !!initialData;
  const todayDefault = prefillDate || new Date().toISOString().slice(0, 10);

  const title = initialData ? initialData.title : '';
  const category = initialData ? initialData.category : '정기회의';
  const date = initialData ? initialData.date : todayDefault;
  const place = initialData ? initialData.place : '';
  const memberCount = initialData ? initialData.memberCount : 10;
  const memo = initialData ? initialData.memo || '' : '';

  return `
    <div
      class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fade-in"
      id="modal-backdrop-form"
    >
      <div
        class="bg-white rounded-xl max-w-lg w-full shadow-lg border border-slate-200 overflow-hidden transform transition-all"
        onclick="event.stopPropagation()"
      >
        <!-- Modal Header -->
        <div class="bg-slate-900 text-white p-5 flex items-center justify-between">
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
              ${getIcon(isEditing ? 'edit' : 'plus', 'w-4 h-4 text-white')}
            </div>
            <div>
              <h3 class="font-bold text-sm text-white">${isEditing ? '활동 내역 수정' : '신규 활동 등록'}</h3>
              <p class="text-[11px] text-slate-400">동아리 일지 및 세부 정보를 기록합니다</p>
            </div>
          </div>
          <button
            data-action="close-form-modal"
            class="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            ${getIcon('x', 'w-5 h-5')}
          </button>
        </div>

        <!-- Form Body -->
        <form id="activity-registration-form" class="p-6 space-y-4">
          <!-- Activity Title -->
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">
              활동명 <span class="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="title"
              value="${title}"
              placeholder="예: 8월 정기 기획 회의, 알고리즘 스터디"
              class="w-full bg-slate-50 border ${
                errors.title ? 'border-rose-500 focus:ring-rose-500' : 'border-slate-200 focus:ring-blue-500'
              } rounded-lg px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:bg-white transition-all"
            />
            ${
              errors.title
                ? `<p class="text-xs text-rose-500 mt-1 flex items-center gap-1 font-medium">${getIcon(
                    'alertTriangle',
                    'w-3.5 h-3.5'
                  )} ${errors.title}</p>`
                : ''
            }
          </div>

          <!-- Category & Date Grid -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <!-- Category -->
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">
                활동 분류 <span class="text-rose-500">*</span>
              </label>
              <select
                name="category"
                class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all cursor-pointer"
              >
                ${CATEGORIES.map(
                  (cat) => `<option value="${cat}" ${category === cat ? 'selected' : ''}>${cat}</option>`
                ).join('')}
              </select>
            </div>

            <!-- Date -->
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">
                진행 일자 <span class="text-rose-500">*</span>
              </label>
              <input
                type="date"
                name="date"
                value="${date}"
                class="w-full bg-slate-50 border ${
                  errors.date ? 'border-rose-500 focus:ring-rose-500' : 'border-slate-200 focus:ring-blue-500'
                } rounded-lg px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:bg-white transition-all cursor-pointer"
              />
              ${
                errors.date
                  ? `<p class="text-xs text-rose-500 mt-1 flex items-center gap-1 font-medium">${getIcon(
                      'alertTriangle',
                      'w-3.5 h-3.5'
                    )} ${errors.date}</p>`
                  : ''
              }
            </div>
          </div>

          <!-- Place & Member Count Grid -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <!-- Place -->
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">
                진행 장소 <span class="text-rose-500">*</span>
              </label>
              <div class="relative">
                <span class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                  ${getIcon('mapPin', 'w-4 h-4')}
                </span>
                <input
                  type="text"
                  name="place"
                  value="${place}"
                  placeholder="예: 학생회관 301호"
                  class="w-full bg-slate-50 border ${
                    errors.place ? 'border-rose-500 focus:ring-rose-500' : 'border-slate-200 focus:ring-blue-500'
                  } rounded-lg pl-9 pr-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:bg-white transition-all"
                />
              </div>
              ${
                errors.place
                  ? `<p class="text-xs text-rose-500 mt-1 flex items-center gap-1 font-medium">${getIcon(
                      'alertTriangle',
                      'w-3.5 h-3.5'
                    )} ${errors.place}</p>`
                  : ''
              }
            </div>

            <!-- Member Count -->
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">
                참여 인원 (명) <span class="text-rose-500">*</span>
              </label>
              <input
                type="number"
                name="memberCount"
                min="1"
                max="500"
                value="${memberCount}"
                class="w-full bg-slate-50 border ${
                  errors.memberCount ? 'border-rose-500 focus:ring-rose-500' : 'border-slate-200 focus:ring-blue-500'
                } rounded-lg px-3.5 py-2.5 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:bg-white transition-all"
              />
              ${
                errors.memberCount
                  ? `<p class="text-xs text-rose-500 mt-1 flex items-center gap-1 font-medium">${getIcon(
                      'alertTriangle',
                      'w-3.5 h-3.5'
                    )} ${errors.memberCount}</p>`
                  : ''
              }
            </div>
          </div>

          <!-- Memo -->
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">활동 상세 메모 및 안건</label>
            <textarea
              name="memo"
              rows="3"
              placeholder="활동 주요 안건, 결과 및 비고 사항을 작성하세요..."
              class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all resize-none"
            >${memo}</textarea>
          </div>

          <!-- Footer Buttons -->
          <div class="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              data-action="close-form-modal"
              class="px-4 py-2.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 font-semibold text-xs transition-colors cursor-pointer"
            >
              취소
            </button>
            <button
              type="submit"
              class="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-5 py-2.5 rounded-lg shadow-2xs flex items-center gap-1.5 transition-all cursor-pointer"
            >
              ${getIcon('checkCircle2', 'w-4 h-4')}
              <span>${isEditing ? '수정 완료' : '등록 저장'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
}

function renderDetailModal(activity) {
  const catStyle = CATEGORY_COLORS[activity.category] || CATEGORY_COLORS['기타'];

  return `
    <div
      class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fade-in"
      id="modal-backdrop-detail"
    >
      <div
        class="bg-white rounded-xl max-w-lg w-full shadow-lg border border-slate-200 overflow-hidden transform transition-all"
        onclick="event.stopPropagation()"
      >
        <!-- Header -->
        <div class="bg-slate-900 text-white p-6 flex items-start justify-between gap-4">
          <div class="space-y-2">
            <span class="inline-block text-xs px-2.5 py-1 rounded-md font-bold border ${catStyle.badge} ${catStyle.border}">
              ${activity.category}
            </span>
            <h3 class="text-xl font-bold tracking-tight text-white leading-snug">${activity.title}</h3>
          </div>
          <button
            data-action="close-detail-modal"
            class="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            ${getIcon('x', 'w-5 h-5')}
          </button>
        </div>

        <!-- Details Grid -->
        <div class="p-6 space-y-4">
          <div class="grid grid-cols-2 gap-3">
            <div class="bg-slate-50 p-3.5 rounded-lg border border-slate-100 flex items-center gap-3">
              ${getIcon('calendar', 'w-5 h-5 text-blue-600 shrink-0')}
              <div>
                <p class="text-[10px] font-bold text-slate-400 uppercase">활동 날짜</p>
                <p class="text-xs font-bold text-slate-900 font-mono mt-0.5">${activity.date}</p>
              </div>
            </div>

            <div class="bg-slate-50 p-3.5 rounded-lg border border-slate-100 flex items-center gap-3">
              ${getIcon('users', 'w-5 h-5 text-indigo-600 shrink-0')}
              <div>
                <p class="text-[10px] font-bold text-slate-400 uppercase">참여 인원</p>
                <p class="text-xs font-bold text-slate-900 font-mono mt-0.5">${activity.memberCount}명</p>
              </div>
            </div>
          </div>

          <div class="bg-slate-50 p-3.5 rounded-lg border border-slate-100 flex items-center gap-3">
            ${getIcon('mapPin', 'w-5 h-5 text-emerald-600 shrink-0')}
            <div>
              <p class="text-[10px] font-bold text-slate-400 uppercase">진행 장소</p>
              <p class="text-xs font-bold text-slate-900 mt-0.5">${activity.place}</p>
            </div>
          </div>

          <div class="space-y-1.5">
            <p class="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              ${getIcon('fileText', 'w-3.5 h-3.5 text-slate-400')}
              <span>활동 상세 메모</span>
            </p>
            <div class="bg-slate-50 border border-slate-200 rounded-lg p-4 text-xs text-slate-700 leading-relaxed min-h-[80px]">
              ${activity.memo ? activity.memo : '작성된 상세 메모가 없습니다.'}
            </div>
          </div>

          <!-- Actions Footer -->
          <div class="pt-4 border-t border-slate-100 flex items-center justify-between">
            <button
              data-action="trigger-delete-from-detail"
              data-id="${activity.id}"
              class="text-rose-600 hover:text-rose-800 hover:bg-rose-50 px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              ${getIcon('trash2', 'w-4 h-4')}
              <span>삭제하기</span>
            </button>

            <div class="flex items-center gap-2">
              <button
                data-action="trigger-edit-from-detail"
                data-id="${activity.id}"
                class="bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold text-xs px-4 py-2 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                ${getIcon('edit', 'w-4 h-4')}
                <span>수정</span>
              </button>
              <button
                data-action="close-detail-modal"
                class="bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs px-4 py-2 rounded-lg transition-colors cursor-pointer"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderDeleteModal(activity) {
  return `
    <div
      class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
      id="modal-backdrop-delete"
    >
      <div
        class="bg-white rounded-xl max-w-sm w-full p-6 shadow-lg border border-slate-200 space-y-4 transform transition-all text-center"
        onclick="event.stopPropagation()"
      >
        <div class="w-12 h-12 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
          ${getIcon('alertTriangle', 'w-6 h-6')}
        </div>

        <div class="space-y-1">
          <h3 class="text-base font-bold text-slate-900">활동 기록 삭제</h3>
          <p class="text-xs text-slate-500">
            <strong class="text-slate-800">"${activity.title}"</strong><br />
            해당 활동을 로컬 DB에서 삭제하시겠습니까?
          </p>
        </div>

        <div class="flex items-center justify-center gap-3 pt-2">
          <button
            data-action="close-delete-modal"
            class="flex-1 py-2.5 rounded-lg border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition-colors cursor-pointer"
          >
            취소
          </button>
          <button
            data-action="confirm-delete"
            data-id="${activity.id}"
            class="flex-1 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs shadow-2xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
          >
            ${getIcon('trash2', 'w-4 h-4')}
            <span>삭제하기</span>
          </button>
        </div>
      </div>
    </div>
  `;
}
