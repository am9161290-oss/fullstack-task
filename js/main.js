/**
 * =====================================================
 *  نظام إدارة نتائج الطلاب — main.js
 *  منطق التطبيق الكامل | كلاسات ES6 | تحقق آمن | تجاوب
 * =====================================================
 */

'use strict';

/* =====================================================
   1. كلاس الطالب — ES6 OOP بحقول خاصة ومغلفة (Encapsulation)
   ===================================================== */

class Student {
  // حقول خاصة (Private Fields) محمية تماماً من الوصول الخارجي المباشر
  #name;
  #grade1;
  #grade2;
  #grade3;
  #attendance;

  constructor(name, grade1, grade2, grade3, attendance) {
    // التحقق من صحة الاسم
    if (!name || name.trim() === '') {
      throw new Error('يرجى إدخال اسم الطالب (الحقل لا يمكن أن يكون فارغاً).');
    }

    // التحقق من درجات المواد الثلاث
    this.#grade1 = Student.#validateGrade(grade1, 'المادة الأولى');
    this.#grade2 = Student.#validateGrade(grade2, 'المادة الثانية');
    this.#grade3 = Student.#validateGrade(grade3, 'المادة الثالثة');

    // التحقق من نسبة الحضور
    const att = parseFloat(attendance);
    if (attendance === '' || attendance === null || isNaN(att)) {
      throw new Error('يرجى إدخال نسبة الحضور كقيمة رقمية.');
    }
    if (att < 0 || att > 100) {
      throw new Error('نسبة الحضور يجب أن تكون رقماً بين 0% و 100%.');
    }

    this.#name       = name.trim();
    this.#attendance = att;
  }

  // دالة مساعدة خاصة للتحقق من قيمة أي درجة
  static #validateGrade(value, label) {
    const g = parseFloat(value);
    if (value === '' || value === null || isNaN(g)) {
      throw new Error(`درجة ${label} مطلوبة ولا يمكن تركها فارغة.`);
    }
    if (g < 0 || g > 100) {
      throw new Error(`درجة ${label} يجب أن تكون بين 0 و 100 فقط (القيمة المدخلة: ${g}).`);
    }
    return g;
  }

  // ---- Getters (قراءة البيانات المحمية) ----
  get name()       { return this.#name; }
  get grade1()     { return this.#grade1; }
  get grade2()     { return this.#grade2; }
  get grade3()     { return this.#grade3; }
  get attendance() { return this.#attendance; }

  // حساب المتوسط العام للطالب
  get average() {
    return parseFloat(((this.#grade1 + this.#grade2 + this.#grade3) / 3).toFixed(2));
  }

  // ---- Setters (تعديل البيانات بأمان وتحقق مسبق) ----
  set name(val) {
    if (!val || val.trim() === '') throw new Error('اسم الطالب لا يمكن أن يكون فارغاً.');
    this.#name = val.trim();
  }
  set grade1(val) { this.#grade1 = Student.#validateGrade(val, 'المادة الأولى'); }
  set grade2(val) { this.#grade2 = Student.#validateGrade(val, 'المادة الثانية'); }
  set grade3(val) { this.#grade3 = Student.#validateGrade(val, 'المادة الثالثة'); }
  set attendance(val) {
    const att = parseFloat(val);
    if (isNaN(att) || att < 0 || att > 100) {
      throw new Error('نسبة الحضور يجب أن تكون بين 0 و 100.');
    }
    this.#attendance = att;
  }
}


/* =====================================================
   2. حالة التطبيق وقاعدة البيانات المؤقتة
   ===================================================== */

let studentsList = [];


/* =====================================================
   3. مراجع عناصر الواجهة (DOM Elements)
   ===================================================== */

// عناصر النموذج
const studentForm     = document.getElementById('studentForm');
const inputName       = document.getElementById('studentName');
const inputGrade1     = document.getElementById('grade1');
const inputGrade2     = document.getElementById('grade2');
const inputGrade3     = document.getElementById('grade3');
const inputAttendance = document.getElementById('attendance');

// الأزرار
const addBtn          = document.getElementById('addBtn');
const mercyBtn        = document.getElementById('mercyBtn');
const clearAllBtn     = document.getElementById('clearAllBtn');

// رسائل التنبيه
const errorAlert      = document.getElementById('errorAlert');
const errorMessage    = document.getElementById('errorMessage');
const successAlert    = document.getElementById('successAlert');

// قسم الجدول
const emptyState      = document.getElementById('emptyState');
const tableWrapper    = document.getElementById('tableWrapper');
const tableBody       = document.getElementById('studentsTableBody');

// تقرير الرحمة
const mercyReportCard = document.getElementById('mercyReportCard');
const mercyReportBody = document.getElementById('mercyReportBody');

// الإحصائيات السريعة والعدادات
const statTotal       = document.getElementById('statTotal');
const statPassing     = document.getElementById('statPassing');
const statStruggling  = document.getElementById('statStruggling');
const statAvg         = document.getElementById('statAvg');
const studentCount    = document.getElementById('studentCount');
const navCounter      = document.getElementById('navCounter');


/* =====================================================
   4. دوال مساعدة للواجهة والتنبيهات
   ===================================================== */

function clearError() {
  errorAlert.classList.add('d-none');
  errorMessage.textContent = '';
}

function showError(msg) {
  errorMessage.textContent = msg;
  errorAlert.classList.remove('d-none');
  
  // تمرير سلس نحو رسالة الخطأ لتنبيه المستخدم
  errorAlert.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function showSuccess() {
  successAlert.classList.remove('d-none');
  setTimeout(() => successAlert.classList.add('d-none'), 2500);
}

function clearInputs() {
  inputName.value       = '';
  inputGrade1.value     = '';
  inputGrade2.value     = '';
  inputGrade3.value     = '';
  inputAttendance.value = '';
  inputName.focus();
}

/**
 * دالة مساعدة لتحديد لون الدرجة برمجياً
 */
function gradeColorClass(g) {
  if (g >= 90) return 'grade-num--perfect';
  if (g >= 70) return 'grade-num--high';
  if (g >= 50) return 'grade-num--pass';
  if (g >= 40) return 'grade-num--mercy';
  return 'grade-num--fail';
}

/**
 * دالة استخراج نصوص وشارات الحالة
 */
function statusBadge(avg) {
  if (avg >= 50) return { text: 'ناجح',      css: 'status-badge--pass'  };
  if (avg >= 40) return { text: 'في الخطر',  css: 'status-badge--mercy' };
  return           { text: 'راسب',           css: 'status-badge--fail'  };
}

/**
 * إنشاء الحرف الأول أو أول حرفين كرمز للأفاتار
 */
function getInitials(name) {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return parts[0][0] + parts[1][0];
  }
  return name[0] || 'ط';
}

/**
 * فئة شريط تقدم الحضور
 */
function progressClass(pct) {
  if (pct >= 75) return 'progress-bar-fill--high';
  if (pct >= 50) return 'progress-bar-fill--medium';
  return 'progress-bar-fill--low';
}


/* =====================================================
   5. دوال بناء وعرض عناصر الجدول
   ===================================================== */

/**
 * بناء صف واحد لطالب في الجدول باستخدام Template Literals
 */
function buildStudentRow(student, index, isNew = false) {
  const avg    = student.average;
  const sb     = statusBadge(avg);
  const inits  = getInitials(student.name);
  const pc     = progressClass(student.attendance);

  return `
    <tr ${isNew ? 'class="new-row-anim"' : ''} data-index="${index - 1}">
      <td class="text-center"><span class="row-num">${index}</span></td>
      <td>
        <div class="student-cell">
          <div class="student-avatar">${inits}</div>
          <span class="student-name">${student.name}</span>
        </div>
      </td>
      <td class="text-center">
        <span class="grade-num ${gradeColorClass(student.grade1)}">${student.grade1}</span>
      </td>
      <td class="text-center">
        <span class="grade-num ${gradeColorClass(student.grade2)}">${student.grade2}</span>
      </td>
      <td class="text-center">
        <span class="grade-num ${gradeColorClass(student.grade3)}">${student.grade3}</span>
      </td>
      <td class="text-center">
        <span class="avg-cell ${gradeColorClass(avg)}">${avg}</span>
      </td>
      <td class="text-center">
        <div class="attendance-cell">
          <span class="attendance-value">${student.attendance}%</span>
          <div class="progress-bar-wrap">
            <div class="progress-bar-fill ${pc}" style="width: ${student.attendance}%"></div>
          </div>
        </div>
      </td>
      <td class="text-center">
        <span class="status-badge ${sb.css}">${sb.text}</span>
      </td>
    </tr>
  `;
}

/**
 * إعادة رسم الجدول بالكامل
 */
function renderTable() {
  if (studentsList.length === 0) {
    emptyState.classList.remove('d-none');
    tableWrapper.classList.add('d-none');
    tableBody.innerHTML = '';
    return;
  }

  tableBody.innerHTML = studentsList
    .map((s, i) => buildStudentRow(s, i + 1, false))
    .join('');

  emptyState.classList.add('d-none');
  tableWrapper.classList.remove('d-none');
}

/**
 * تحديث الإحصائيات الأربع وعدادات الطلاب
 */
function updateStats() {
  const total      = studentsList.length;
  const passing    = studentsList.filter(s => s.average >= 50).length;
  const struggling = studentsList.filter(s => s.average >= 40 && s.average <= 49).length;
  const classAvg   = total > 0
    ? (studentsList.reduce((sum, s) => sum + s.average, 0) / total).toFixed(1)
    : null;

  statTotal.textContent      = total;
  statPassing.textContent    = passing;
  statStruggling.textContent = struggling;
  statAvg.textContent        = classAvg ?? '—';
  studentCount.textContent   = total;
  navCounter.textContent     = total;
}


/* =====================================================
   6. إضافة طالب جديد مع التمرير الفوري للجدول
   ===================================================== */

studentForm.addEventListener('submit', (e) => {
  e.preventDefault();
  clearError();

  try {
    // محاولة إنشاء كائن Student جديد (التحقق الآمن عبر try...catch)
    const student = new Student(
      inputName.value,
      inputGrade1.value,
      inputGrade2.value,
      inputGrade3.value,
      inputAttendance.value
    );

    // إضافة الطالب للمصفوفة
    studentsList.push(student);

    // إظهار الجدول وإخفاء الحالة الفارغة
    emptyState.classList.add('d-none');
    tableWrapper.classList.remove('d-none');

    // إدراج الصف الجديد في نهاية الجدول مع تأثير الحركة والإبراز
    const newRowHTML = buildStudentRow(student, studentsList.length, true);
    tableBody.insertAdjacentHTML('beforeend', newRowHTML);

    // تحديث الأرقام والإحصائيات
    updateStats();
    clearInputs();
    showSuccess();

    // ✅ التحويل والتمرير التلقائي الفوري لجدول الطلاب مباشرة
    const tableCard = document.getElementById('tableCard');
    if (tableCard) {
      setTimeout(() => {
        const topbar = document.querySelector('.topbar');
        const offset = (topbar ? topbar.offsetHeight : 60) + 14;
        const targetPosition = tableCard.getBoundingClientRect().top + window.pageYOffset - offset;

        window.scrollTo({
          top: Math.max(0, targetPosition),
          behavior: 'smooth'
        });
      }, 100);
    }

  } catch (err) {
    // عرض رسالة الخطأ الواضحة داخل صندوق التنبيه
    showError(err.message);
  }
});


/* =====================================================
   7. منطق لجنة الرحمة (Filter, Map, Reduce)
   ===================================================== */

mercyBtn.addEventListener('click', () => {
  // التحقق من وجود طلاب مسجلين
  if (studentsList.length === 0) {
    showError('قائمة الطلاب فارغة. يرجى إضافة طالب واحد على الأقل قبل تفعيل لجنة الرحمة.');
    return;
  }

  clearError();

  // 1. FILTER: تصفية الطلاب الذين متوسطهم بين 40 و49 (شاملة)
  const strugglingStudents = studentsList.filter(
    s => s.average >= 40 && s.average <= 49
  );

  // 2. MAP: إضافة 5 درجات رحمة لكل طالب مستحق مع الحد الأقصى 100
  const adjustedStudents = strugglingStudents.map(s => ({
    name:        s.name,
    originalAvg: s.average,
    adjustedAvg: Math.min(100, parseFloat((s.average + 5).toFixed(2)))
  }));

  // 3. REDUCE: حساب المتوسط العام بعد التعديل وتفادي القسمة على صفر
  const overallAdjustedAvg = adjustedStudents.length > 0
    ? (adjustedStudents.reduce((sum, s) => sum + s.adjustedAvg, 0) / adjustedStudents.length).toFixed(2)
    : 0;

  // عرض التقرير النهائي
  renderMercyReport(strugglingStudents.length, adjustedStudents, overallAdjustedAvg);
});


/* =====================================================
   8. عرض تقرير لجنة الرحمة والتمرير إليه
   ===================================================== */

function renderMercyReport(count, students, overallAvg) {
  // حالة عدم وجود طلاب في دائرة الخطر
  if (count === 0) {
    mercyReportBody.innerHTML = `
      <div class="mercy-empty">
        <div class="mercy-empty-icon">
          <i class="fas fa-circle-check"></i>
        </div>
        <p class="mercy-empty-title">لا يوجد طلاب في دائرة الخطر حالياً</p>
        <p class="mercy-empty-desc">
          كافة الطلاب المسجلين إما ناجحون (متوسط 50 فأكثر) أو أقل من 40.
          لجنة الرحمة تنطبق فقط على الطلاب بين 40 و 49 درجة.
        </p>
      </div>
    `;
    mercyReportCard.classList.remove('d-none');
    scrollToElement(mercyReportCard);
    return;
  }

  // بناء قائمة الطلاب المستفيدين
  const rowsHTML = students.map(s => `
    <div class="mercy-student-row">
      <div class="mercy-student-left">
        <div class="mercy-student-avatar">${getInitials(s.name)}</div>
        <span class="mercy-student-name">${s.name}</span>
      </div>
      <div class="mercy-student-scores">
        <span class="score-original">${s.originalAvg}</span>
        <span class="score-arrow"><i class="fas fa-arrow-left"></i></span>
        <span class="score-adjusted">${s.adjustedAvg}</span>
      </div>
    </div>
  `).join('');

  mercyReportBody.innerHTML = `
    <!-- ملخص الإحصائيات الثلاث للرحمة -->
    <div class="mercy-stats-row">
      <div class="mercy-stat-box">
        <span class="mercy-stat-value">${count}</span>
        <span class="mercy-stat-label">طلاب في الخطر</span>
      </div>
      <div class="mercy-stat-box">
        <span class="mercy-stat-value">+5</span>
        <span class="mercy-stat-label">درجات مضافة</span>
      </div>
      <div class="mercy-stat-box">
        <span class="mercy-stat-value">${overallAvg}</span>
        <span class="mercy-stat-label">المتوسط المعدّل</span>
      </div>
    </div>

    <!-- قائمة الطلاب المستفيدين -->
    <p class="section-label">قائمة الطلاب المستفيدين من قرار الرحمة</p>
    ${rowsHTML}

    <!-- ملاحظة إرشادية -->
    <div class="mercy-note">
      <i class="fas fa-circle-info"></i>
      <span>ملاحظة: تُضاف 5 درجات للطلاب الواقعين بين 40 و 49 درجة لمساعدتهم في اجتياز المقرر الدراسي بنجاح.</span>
    </div>
  `;

  mercyReportCard.classList.remove('d-none');
  scrollToElement(mercyReportCard);
}

/**
 * دالة مساعدة للتمرير السلس إلى أي عنصر مع مراعاة الشريط العلوي
 */
function scrollToElement(elem) {
  setTimeout(() => {
    const topbar = document.querySelector('.topbar');
    const offset = (topbar ? topbar.offsetHeight : 60) + 14;
    const targetPosition = elem.getBoundingClientRect().top + window.pageYOffset - offset;

    window.scrollTo({
      top: Math.max(0, targetPosition),
      behavior: 'smooth'
    });
  }, 100);
}


/* =====================================================
   9. مسح جميع البيانات
   ===================================================== */

clearAllBtn.addEventListener('click', () => {
  if (studentsList.length === 0) return;

  if (confirm(`هل أنت متأكد من رغبتك في حذف جميع الطلاب المسجلين (${studentsList.length} طالب)؟`)) {
    studentsList = [];
    tableBody.innerHTML = '';
    mercyReportCard.classList.add('d-none');
    mercyReportBody.innerHTML = '';
    renderTable();
    updateStats();
    clearError();
  }
});


/* =====================================================
   10. مسح رسالة الخطأ تلقائياً عند بدء الكتابة
   ===================================================== */

[inputName, inputGrade1, inputGrade2, inputGrade3, inputAttendance].forEach(inp => {
  inp.addEventListener('input', () => {
    if (!errorAlert.classList.contains('d-none')) {
      clearError();
    }
  });
});


/* =====================================================
   11. التهيئة الأولية عند تحميل الصفحة
   ===================================================== */

(function init() {
  renderTable();
  updateStats();
})();
