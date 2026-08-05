import { CATEGORIES } from '../data.js';
import { getIcon } from '../icons.js';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

export function renderReportView(activities, state, appHandler) {
  const preset = state.reportPreset || 'all';
  const customStart = state.reportStartDate || '';
  const customEnd = state.reportEndDate || '';

  // Calculate filtered activities based on date preset
  let filtered = [...activities];
  const now = new Date();

  if (preset === '1m') {
    const past = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
    filtered = filtered.filter((a) => new Date(a.date) >= past);
  } else if (preset === '3m') {
    const past = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
    filtered = filtered.filter((a) => new Date(a.date) >= past);
  } else if (preset === 'year') {
    const yearStart = new Date(now.getFullYear(), 0, 1);
    filtered = filtered.filter((a) => new Date(a.date) >= yearStart);
  } else if (preset === 'custom' && customStart && customEnd) {
    filtered = filtered.filter((a) => a.date >= customStart && a.date <= customEnd);
  }

  // Summary Metrics
  const totalCount = filtered.length;
  const totalMembers = filtered.reduce((acc, curr) => acc + (Number(curr.memberCount) || 0), 0);
  const avgMembers = totalCount > 0 ? (totalMembers / totalCount).toFixed(1) : 0;

  // Category counts
  const categoryBreakdown = CATEGORIES.map((cat) => {
    const catActs = filtered.filter((a) => a.category === cat);
    const count = catActs.length;
    const members = catActs.reduce((acc, curr) => acc + (Number(curr.memberCount) || 0), 0);
    return { category: cat, count, members };
  });

  const todayDisplayStr = new Date().toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return `
    <div class="space-y-6">
      <!-- Controls Card -->
      <div class="bg-white p-5 rounded-xl border border-slate-200/80 shadow-2xs space-y-4 no-print">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 class="text-base font-bold text-slate-900 flex items-center gap-2">
              ${getIcon('fileText', 'w-5 h-5 text-blue-600')}
              <span>보고서 생성 조건 설정</span>
            </h3>
            <p class="text-xs text-slate-500 mt-0.5">보고서 추출 기간 및 양식을 지정하세요</p>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <button
              id="btn-export-pdf"
              class="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-4 py-2 rounded-lg shadow-2xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              ${getIcon('download', 'w-4 h-4')}
              <span>PDF 내보내기</span>
            </button>

            <button
              id="btn-export-csv"
              class="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-3.5 py-2 rounded-lg shadow-2xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              ${getIcon('fileSpreadsheet', 'w-4 h-4')}
              <span>CSV 내보내기</span>
            </button>

            <button
              id="btn-print-report"
              class="bg-slate-800 hover:bg-slate-900 text-white font-semibold text-xs px-3.5 py-2 rounded-lg shadow-2xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              ${getIcon('printer', 'w-4 h-4')}
              <span>인쇄</span>
            </button>
          </div>
        </div>

        <!-- Period Presets -->
        <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          <span class="text-xs text-slate-500 font-medium mr-1">추출 기간:</span>
          ${[
            { id: 'all', label: '전체' },
            { id: '1m', label: '최근 1개월' },
            { id: '3m', label: '최근 3개월' },
            { id: 'year', label: '올해 (2026년)' },
            { id: 'custom', label: '사용자 지정' }
          ]
            .map(
              (item) => `
            <button
              data-action="set-report-preset"
              data-preset="${item.id}"
              class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                preset === item.id ? 'bg-blue-600 text-white shadow-2xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }"
            >
              ${item.label}
            </button>
          `
            )
            .join('')}

          ${
            preset === 'custom'
              ? `
            <div class="flex items-center gap-2 text-xs text-slate-600 ml-auto">
              ${getIcon('calendar', 'w-3.5 h-3.5 text-blue-600')}
              <input
                type="date"
                id="report-start-date"
                value="${customStart}"
                class="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
              />
              <span>~</span>
              <input
                type="date"
                id="report-end-date"
                value="${customEnd}"
                class="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
              />
            </div>
          `
              : ''
          }
        </div>
      </div>

      <!-- Official Executive Report Document Container -->
      <div class="bg-slate-100 p-4 sm:p-8 rounded-xl border border-slate-200 flex justify-center">
        <div
          id="official-report-document"
          class="bg-white text-slate-900 w-full max-w-3xl p-8 sm:p-12 rounded-lg shadow-sm border border-slate-200 font-sans print-content space-y-8"
        >
          <!-- Document Header -->
          <div class="border-b-2 border-slate-900 pb-6 flex items-start justify-between">
            <div class="space-y-1">
              <div class="flex items-center gap-2 text-blue-600 font-extrabold text-xs tracking-widest uppercase">
                ${getIcon('sparkles', 'w-4 h-4')}
                <span>OFFICIAL CLUB ACTIVITY REPORT</span>
              </div>
              <h1 class="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
                동아리 활동 종합 실적 보고서
              </h1>
              <p class="text-xs text-slate-500 font-mono pt-1">
                발행일자: ${todayDisplayStr} | 문서번호: N-CLUB-2026-08
              </p>
            </div>
            <div class="text-right text-xs text-slate-400 font-mono">
              SYMMETRY
            </div>
          </div>

          <!-- Section 1: Executive Summary -->
          <div class="space-y-3">
            <h2 class="text-sm font-bold text-slate-900 uppercase tracking-wider bg-slate-50 p-2 rounded-md border-l-4 border-blue-600">
              1. 활동 개요 요약 (Executive Summary)
            </h2>
            <div class="grid grid-cols-3 gap-3 text-center">
              <div class="bg-slate-50 p-3 rounded-lg border border-slate-200">
                <div class="text-xs text-slate-500 font-medium">총 활동 건수</div>
                <div class="text-xl font-black text-blue-900 font-mono mt-1">${totalCount}건</div>
              </div>
              <div class="bg-slate-50 p-3 rounded-lg border border-slate-200">
                <div class="text-xs text-slate-500 font-medium">누적 참여 인원</div>
                <div class="text-xl font-black text-indigo-900 font-mono mt-1">${totalMembers}명</div>
              </div>
              <div class="bg-slate-50 p-3 rounded-lg border border-slate-200">
                <div class="text-xs text-slate-500 font-medium">평균 참여 인원</div>
                <div class="text-xl font-black text-emerald-900 font-mono mt-1">${avgMembers}명</div>
              </div>
            </div>
          </div>

          <!-- Section 2: Category Breakdown Table -->
          <div class="space-y-3">
            <h2 class="text-sm font-bold text-slate-900 uppercase tracking-wider bg-slate-50 p-2 rounded-md border-l-4 border-blue-600">
              2. 카테고리별 세부 실적
            </h2>
            <table class="w-full text-xs text-left border-collapse border border-slate-200">
              <thead>
                <tr class="bg-slate-100 border-b border-slate-200 font-bold text-slate-700">
                  <th class="p-2.5 border-r border-slate-200">분류</th>
                  <th class="p-2.5 border-r border-slate-200 text-center">진행 건수</th>
                  <th class="p-2.5 border-r border-slate-200 text-center">누적 참여자</th>
                  <th class="p-2.5 text-center">건당 평균 인원</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200">
                ${categoryBreakdown
                  .map(
                    (item) => `
                  <tr>
                    <td class="p-2.5 font-bold text-slate-800 border-r border-slate-200">${item.category}</td>
                    <td class="p-2.5 font-mono text-center border-r border-slate-200">${item.count}건</td>
                    <td class="p-2.5 font-mono text-center border-r border-slate-200">${item.members}명</td>
                    <td class="p-2.5 font-mono text-center">${item.count > 0 ? (item.members / item.count).toFixed(1) : 0}명</td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>

          <!-- Section 3: Detailed Activity Logs -->
          <div class="space-y-3">
            <h2 class="text-sm font-bold text-slate-900 uppercase tracking-wider bg-slate-50 p-2 rounded-md border-l-4 border-blue-600">
              3. 상세 활동 내역
            </h2>
            ${
              filtered.length === 0
                ? `<p class="text-xs text-slate-400 py-4 text-center">선택된 기간 내 활동 내역이 없습니다.</p>`
                : `
              <table class="w-full text-xs text-left border-collapse border border-slate-200">
                <thead>
                  <tr class="bg-slate-100 border-b border-slate-200 font-bold text-slate-700">
                    <th class="p-2 border-r border-slate-200 whitespace-nowrap">일자</th>
                    <th class="p-2 border-r border-slate-200 whitespace-nowrap">분류</th>
                    <th class="p-2 border-r border-slate-200">활동 주제</th>
                    <th class="p-2 border-r border-slate-200">장소</th>
                    <th class="p-2 text-center whitespace-nowrap">인원</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-200">
                  ${filtered
                    .map(
                      (act) => `
                    <tr>
                      <td class="p-2 font-mono whitespace-nowrap border-r border-slate-200">${act.date}</td>
                      <td class="p-2 font-bold whitespace-nowrap border-r border-slate-200">${act.category}</td>
                      <td class="p-2 font-semibold text-slate-900 border-r border-slate-200">${act.title}</td>
                      <td class="p-2 text-slate-600 border-r border-slate-200">${act.place}</td>
                      <td class="p-2 font-mono text-center whitespace-nowrap">${act.memberCount}명</td>
                    </tr>
                  `
                    )
                    .join('')}
                </tbody>
              </table>
            `
            }
          </div>

          <!-- Official Signatures Footer -->
          <div class="pt-8 border-t border-slate-300 flex items-end justify-between">
            <div class="space-y-1 text-xs text-slate-500">
              <p>위 활동 내역은 동아리 공식 로컬 데이터베이스에 기록된 내용과 일치함을 확인합니다.</p>
              <p class="font-bold text-slate-800">SYMMETRY 동아리 회장 / 기획팀 일동</p>
            </div>
            <div class="border-2 border-slate-900 px-4 py-2 rounded text-center text-xs font-bold text-slate-900 tracking-widest">
              [직인 생략]
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

/**
 * Setup event listeners for PDF / CSV / Print export in Report view
 */
export function setupReportEvents(activities, state, appHandler) {
  // PDF Export Handler
  const pdfBtn = document.getElementById('btn-export-pdf');
  if (pdfBtn) {
    pdfBtn.addEventListener('click', async () => {
      const docElement = document.getElementById('official-report-document');
      if (!docElement) return;

      pdfBtn.disabled = true;
      pdfBtn.innerText = 'PDF 생성 중...';

      try {
        const canvas = await html2canvas(docElement, { scale: 2 });
        const imgData = canvas.toDataURL('image/png');

        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(`NClub_Activity_Report_${new Date().toISOString().slice(0, 10)}.pdf`);
      } catch (err) {
        alert('PDF 내보내기 중 오류가 발생했습니다: ' + err.message);
      } finally {
        pdfBtn.disabled = false;
        pdfBtn.innerText = 'PDF 내보내기';
      }
    });
  }

  // CSV Export Handler
  const csvBtn = document.getElementById('btn-export-csv');
  if (csvBtn) {
    csvBtn.addEventListener('click', () => {
      let csvContent = 'data:text/csv;charset=utf-8,\uFEFF';
      csvContent += 'ID,날짜,분류,활동명,장소,참여인원,메모\n';

      activities.forEach((act) => {
        const row = [
          act.id,
          act.date,
          act.category,
          `"${(act.title || '').replace(/"/g, '""')}"`,
          `"${(act.place || '').replace(/"/g, '""')}"`,
          act.memberCount,
          `"${(act.memo || '').replace(/"/g, '""')}"`
        ].join(',');
        csvContent += row + '\n';
      });

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `symmetry_activity_logs_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    });
  }

  // Print Handler
  const printBtn = document.getElementById('btn-print-report');
  if (printBtn) {
    printBtn.addEventListener('click', () => {
      window.print();
    });
  }

  // Custom Date Change
  const startInput = document.getElementById('report-start-date');
  const endInput = document.getElementById('report-end-date');

  if (startInput) {
    startInput.addEventListener('change', (e) => {
      appHandler({ type: 'set-report-start', value: e.target.value });
    });
  }
  if (endInput) {
    endInput.addEventListener('change', (e) => {
      appHandler({ type: 'set-report-end', value: e.target.value });
    });
  }
}
