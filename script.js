const scheduleTimes = [
  '08:00 - 09:00',
  '09:15 - 10:15',
  '10:30 - 11:30',
  '11:45 - 12:30',
  '13:00 - 14:00'
];

const directorAccounts = ['director@school.com'];
const professorAccounts = ['buneapatrickstefan@gmail.com'];
const studentAccounts = [
  { email: 'elev1@exemplu.ro', class: 'Clasa a VII-a C', grades: [] },
  { email: 'ana.popescu@exemplu.ro', class: 'Clasa a VI-a A', grades: [] }
];

let activeRole = null;
let activeClass = null;
let activeDay = 'Luni';

const allSubjects = [
  'Matematica',
  'Romana',
  'Engleza',
  'Franceza',
  'Germana',
  'Istorie',
  'Geografie',
  'Fizica',
  'Chimie',
  'Biologie',
  'Informatica',
  'Educatie Fizica',
  'Arte',
  'Muzica',
  'Religie',
  'Economica',
  'Educatie Civica',
  'Educatie Sexuala',
  'Consiliere',
  'Limba Latina'
];

const classSubjectMap = {
  'Clasa a V-a A': ['Matematica', 'Romana', 'Engleza', 'Educatie Fizica', 'Arte', 'Muzica', 'Religie', 'Consiliere', 'Educatie Sexuala'],
  'Clasa a V-a B': ['Matematica', 'Biologie', 'Romana', 'Muzica', 'Informatica', 'Geografie', 'Religie', 'Educatie Civica', 'Educatie Sexuala'],
  'Clasa a VI-a A': ['Matematica', 'Romana', 'Engleza', 'Fizica', 'Istorie', 'Geografie', 'Informatica', 'Arte', 'Educatie Sexuala'],
  'Clasa a VI-a B': ['Biologie', 'Istorie', 'Informatica', 'Chimie', 'Romana', 'Franceza', 'Educatie Fizica', 'Religie', 'Educatie Sexuala'],
  'Clasa a VII-a A': ['Matematica', 'Romana', 'Engleza', 'Fizica', 'Educatie Fizica', 'Arte', 'Muzica', 'Geografie', 'Educatie Sexuala'],
  'Clasa a VII-a B': ['Matematica', 'Chimie', 'Istorie', 'Informatica', 'Romana', 'Germana', 'Religie', 'Economie', 'Educatie Sexuala'],
  'Clasa a VII-a C': ['Fizica', 'Chimie', 'Istorie', 'Informatica', 'Romana', 'Biologie', 'Educatie Fizica', 'Educatie Civica', 'Educatie Sexuala']
};

function getRandomSubjects(count) {
  const available = [...Object.values(classSubjectMap).flat()];
  const result = [];
  while (result.length < count && available.length > 0) {
    const index = Math.floor(Math.random() * available.length);
    result.push(available.splice(index, 1)[0]);
  }
  return result;
}

function getDayIndex(day) {
  return ['Luni', 'Marti', 'Miercuri', 'Joi', 'Vineri'].indexOf(day);
}

function buildSchedule(selectedClass, day = 'Luni') {
  const subjects = classSubjectMap[selectedClass] || getRandomSubjects(5);
  const dayIndex = Math.max(0, getDayIndex(day));
  const orderedSubjects = subjects.length
    ? [...subjects.slice(dayIndex), ...subjects.slice(0, dayIndex)].slice(0, 5)
    : getRandomSubjects(5);
  const labels = ['Lec?ie', 'Task', 'Proiect', 'Recapitulare', 'Teste'];
  return scheduleTimes.map((time, index) => ({
    time,
    subject: orderedSubjects[index] || getRandomSubjects(1)[0],
    chip: labels[(index + dayIndex) % labels.length]
  }));
}

function findStudent(email) {
  return studentAccounts.find((student) => student.email.toLowerCase() === email.toLowerCase());
}

function findProfessor(email) {
  return professorAccounts.includes(email.toLowerCase());
}

function findDirector(email) {
  return directorAccounts.includes(email.toLowerCase());
}

function getStudentSubjects(student) {
  const subjects = classSubjectMap[student.class];
  if (subjects && subjects.length > 0) {
    return subjects;
  }
  return allSubjects;
}

function formatGrades(student) {
  if (!student.grades || student.grades.length === 0) {
    return 'Nicio nota';
  }
  return student.grades.map((grade) => `${grade.value} (${grade.subject})`).join(', ');
}

function addGradeToStudent(email, grade, subject, assignedBy) {
  const student = findStudent(email);
  if (!student) {
    return;
  }
  student.grades = student.grades || [];
  student.grades.push({ value: grade, subject, by: assignedBy, date: new Date().toLocaleDateString() });
}

function removeGradeFromStudent(email, index) {
  const student = findStudent(email);
  if (!student || !student.grades) {
    return;
  }
  student.grades.splice(index, 1);
}

function renderStudentList() {
  const list = document.getElementById('student-list');
  list.innerHTML = '';
  const students = studentAccounts.filter((student) => activeRole === 'profesor' ? student.class === activeClass : true);
  if (students.length === 0) {
    list.innerHTML = '<li class="class-item"><div><strong>Niciun elev creat pana acum.</strong></div></li>';
    return;
  }
  students.forEach((student) => {
    const li = document.createElement('li');
    li.className = 'class-item';

    const header = document.createElement('div');
    header.innerHTML = `
      <strong>${student.email}</strong>
      <span>${student.class}</span>
    `;
    li.appendChild(header);

    const subjectSelect = document.createElement('select');
    subjectSelect.className = 'grade-subject-select';
    getStudentSubjects(student).forEach((subject) => {
      const option = document.createElement('option');
      option.value = subject;
      option.textContent = subject;
      subjectSelect.appendChild(option);
    });
    li.appendChild(subjectSelect);

    const buttons = document.createElement('div');
    buttons.className = 'grade-buttons';
    for (let i = 1; i <= 10; i += 1) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'grade-btn';
      btn.textContent = i;
      btn.addEventListener('click', () => {
        const subject = subjectSelect.value || getStudentSubjects(student)[0];
        addGradeToStudent(student.email, i, subject, activeRole || 'profesor');
        renderStudentList();
        renderDirectorLists();
      });
      buttons.appendChild(btn);
    }
    li.appendChild(buttons);

    const gradeSummary = document.createElement('div');
    gradeSummary.className = 'grade-summary';
    gradeSummary.innerHTML = `<strong>Note:</strong> ${formatGrades(student)}`;
    li.appendChild(gradeSummary);

    const gradeList = document.createElement('div');
    gradeList.className = 'grade-list';
    if (student.grades && student.grades.length) {
      student.grades.forEach((grade, index) => {
        const item = document.createElement('div');
        item.className = 'grade-item';
        item.innerHTML = `<span>${grade.value} - ${grade.subject}</span>`;
        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'grade-delete-btn';
        deleteBtn.textContent = 'Sterge';
        deleteBtn.addEventListener('click', () => {
          removeGradeFromStudent(student.email, index);
          renderStudentList();
          renderDirectorLists();
        });
        item.appendChild(deleteBtn);
        gradeList.appendChild(item);
      });
    }
    li.appendChild(gradeList);

    list.appendChild(li);
  });
}

function showLogin(role) {
  const roleText = role === 'profesor' ? 'Logheaza-te ca Profesor' : role === 'elev' ? 'Logheaza-te ca Elev' : 'Logheaza-te ca Director';
  document.getElementById('login-role-text').textContent = roleText;
  document.getElementById('login-email').value = '';
  document.getElementById('login-class').value = '';
  document.getElementById('login-error').classList.add('hidden');
  document.getElementById('login-modal').classList.remove('hidden');
  document.getElementById('login-modal').dataset.role = role;
  document.getElementById('login-class-group').style.display = role === 'director' ? 'none' : 'block';
}

function hideLogin() {
  document.getElementById('login-modal').classList.add('hidden');
}

function searchRoleAndOpenLogin(role) {
  if (!role) {
    alert('Selecteaza director, profesor sau elev.');
    return;
  }
  showLogin(role);
}

function highlightActiveDay(role) {
  const buttons = document.querySelectorAll(`#${role}-weekdays button`);
  buttons.forEach((button) => {
    button.classList.toggle('active', button.dataset.day === activeDay);
  });
}

function toggleWeekdayMenu(role) {
  const menu = document.getElementById(`${role}-weekdays`);
  if (!menu) return;
  menu.classList.toggle('hidden');
}

function setActiveDay(role, day) {
  activeDay = day;
  highlightActiveDay(role);
  updateDayNotice(role);
  renderSchedule(role, activeClass, day);
}

function updateDayNotice(role) {
  if (role === 'director') {
    return;
  }
  const noticeElement = document.getElementById(`${role}-notice`);
  const classMessage = role === 'profesor' ? activeClass : activeClass;
  if (noticeElement) {
    noticeElement.textContent = `Bun venit ${role === 'profesor' ? 'profesor' : 'elev'}! Acesta este orarul pentru ${classMessage} - ${activeDay}.`;
  }
}

function renderSchedule(role, selectedClass, day) {
  const schedule = buildSchedule(selectedClass || 'Toate clasele', day || activeDay);
  const listId = role === 'profesor' ? 'profesor-schedule' : role === 'elev' ? 'elev-schedule' : 'director-schedule';
  const scheduleContainer = document.getElementById(listId);
  if (!scheduleContainer) {
    return;
  }
  scheduleContainer.innerHTML = '';
  schedule.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'class-item';
    li.innerHTML = `
      <div>
        <strong>${item.time}</strong>
        <span>${item.subject}</span>
      </div>
      <span class="chip">${item.chip}</span>
    `;
    scheduleContainer.appendChild(li);
  });
}

function updateUserInfo(role, email, selectedClass) {
  const infoId = role === 'profesor' ? 'profesor-info' : role === 'elev' ? 'elev-info' : 'director-info';
  const noticeId = role === 'profesor' ? 'profesor-notice' : role === 'elev' ? 'elev-notice' : 'director-notice';
  const infoElement = document.getElementById(infoId);
  const noticeElement = document.getElementById(noticeId);
  const classMessage = role === 'director' ? 'toate clasele' : selectedClass;
  const dayMessage = role !== 'director' ? ` - ${activeDay}` : '';
  infoElement.textContent = `${role === 'profesor' ? 'Profesor' : role === 'elev' ? 'Elev' : 'Director'}: ${email} - Clasa: ${classMessage}`;
  noticeElement.textContent = `Bun venit ${role === 'director' ? 'director' : role === 'profesor' ? 'profesor' : 'elev'}! Acesta este orarul pentru ${classMessage}${dayMessage}.`;

  if (role === 'profesor') {
    document.getElementById('profesor-class-details').classList.remove('hidden');
    document.getElementById('profesor-student-manager').classList.remove('hidden');
    document.getElementById('profesor-class-name').textContent = selectedClass;
    document.getElementById('profesor-class-subjects').textContent = classSubjectMap[selectedClass]?.join(', ') || getRandomSubjects(5).join(', ');
    renderStudentList();
    highlightActiveDay('profesor');
  }

  if (role === 'elev') {
    highlightActiveDay('elev');
  }

  if (role === 'director') {
    document.getElementById('director-manager').classList.remove('hidden');
    renderDirectorLists();
  }
}

function showDashboard(role) {
  document.getElementById('profesor-dashboard').classList.toggle('active', role === 'profesor');
  document.getElementById('elev-dashboard').classList.toggle('active', role === 'elev');
  document.getElementById('director-dashboard').classList.toggle('active', role === 'director');
  document.documentElement.scrollTop = 0;
}

function addStudentAccount(email, className) {
  if (!email || !email.includes('@') || !className) {
    return 'Completeaza un email valid si selecteaza clasa elevului.';
  }
  if (findStudent(email)) {
    return 'Acest elev exista deja in sistem.';
  }
  studentAccounts.push({ email: email.toLowerCase(), class: className, grades: [] });
  renderStudentList();
  renderDirectorLists();
  return '';
}

function addProfessorAccount(email) {
  if (!email || !email.includes('@')) {
    return 'Completeaza un email valid pentru profesor.';
  }
  if (findProfessor(email)) {
    return 'Acest profesor exista deja in sistem.';
  }
  professorAccounts.push(email.toLowerCase());
  renderDirectorLists();
  return '';
}

function renderProfessorList() {
  const list = document.getElementById('director-professor-list');
  list.innerHTML = '';
  if (professorAccounts.length === 0) {
    list.innerHTML = '<li class="class-item"><div><strong>Niciun profesor inregistrat.</strong></div></li>';
    return;
  }
  professorAccounts.forEach((email) => {
    const li = document.createElement('li');
    li.className = 'class-item';
    li.innerHTML = `<div><strong>${email}</strong></div>`;
    list.appendChild(li);
  });
}

function renderDirectorLists() {
  renderProfessorList();
  const list = document.getElementById('director-student-list');
  list.innerHTML = '';
  if (studentAccounts.length === 0) {
    list.innerHTML = '<li class="class-item"><div><strong>Niciun elev inregistrat.</strong></div></li>';
    return;
  }
  studentAccounts.forEach((student) => {
    const li = document.createElement('li');
    li.className = 'class-item';

    const header = document.createElement('div');
    header.innerHTML = `
      <strong>${student.email}</strong>
      <span>${student.class}</span>
    `;
    li.appendChild(header);

    const subjectSelect = document.createElement('select');
    subjectSelect.className = 'grade-subject-select';
    getStudentSubjects(student).forEach((subject) => {
      const option = document.createElement('option');
      option.value = subject;
      option.textContent = subject;
      subjectSelect.appendChild(option);
    });
    li.appendChild(subjectSelect);

    const buttons = document.createElement('div');
    buttons.className = 'grade-buttons';
    for (let i = 1; i <= 10; i += 1) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'grade-btn';
      btn.textContent = i;
      btn.addEventListener('click', () => {
        const subject = subjectSelect.value || getStudentSubjects(student)[0];
        addGradeToStudent(student.email, i, subject, 'director');
        renderDirectorLists();
        renderStudentList();
      });
      buttons.appendChild(btn);
    }
    li.appendChild(buttons);

    const gradeSummary = document.createElement('div');
    gradeSummary.className = 'grade-summary';
    gradeSummary.innerHTML = `<strong>Note:</strong> ${formatGrades(student)}`;
    li.appendChild(gradeSummary);

    const gradeList = document.createElement('div');
    gradeList.className = 'grade-list';
    if (student.grades && student.grades.length) {
      student.grades.forEach((grade, index) => {
        const item = document.createElement('div');
        item.className = 'grade-item';
        item.innerHTML = `<span>${grade.value} - ${grade.subject}</span>`;
        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'grade-delete-btn';
        deleteBtn.textContent = 'Sterge';
        deleteBtn.addEventListener('click', () => {
          removeGradeFromStudent(student.email, index);
          renderDirectorLists();
          renderStudentList();
        });
        item.appendChild(deleteBtn);
        gradeList.appendChild(item);
      });
    }
    li.appendChild(gradeList);

    list.appendChild(li);
  });
}

document.addEventListener('DOMContentLoaded', function () {
  document.getElementById('btn-profesor').addEventListener('click', function () {
    showLogin('profesor');
  });
  document.getElementById('btn-elev').addEventListener('click', function () {
    showLogin('elev');
  });
  document.getElementById('btn-director').addEventListener('click', function () {
    showLogin('director');
  });
  document.getElementById('login-submit').addEventListener('click', function () {
    const role = document.getElementById('login-modal').dataset.role;
    const email = document.getElementById('login-email').value.trim();
    const selectedClass = document.getElementById('login-class').value;
    const errorMessage = document.getElementById('login-error');

    if (!email || !email.includes('@') || (role !== 'director' && !selectedClass)) {
      errorMessage.textContent = 'Completeaza un email valid si selecteaza clasa.';
      errorMessage.classList.remove('hidden');
      return;
    }

    if (role === 'profesor') {
      if (!findProfessor(email)) {
        errorMessage.textContent = 'Doar profesorul autorizat poate intra aici.';
        errorMessage.classList.remove('hidden');
        return;
      }
    } else if (role === 'director') {
      if (!findDirector(email)) {
        errorMessage.textContent = 'Doar directorul autorizat poate intra aici.';
        errorMessage.classList.remove('hidden');
        return;
      }
    } else {
      const student = findStudent(email);
      if (!student || student.class !== selectedClass) {
        errorMessage.textContent = 'Nu ai cont la aceasta clasa. Cere profesorului sa iti creeze unul.';
        errorMessage.classList.remove('hidden');
        return;
      }
    }

    activeRole = role;
    activeClass = role === 'director' ? null : selectedClass;
    errorMessage.classList.add('hidden');
    hideLogin();
    showDashboard(role);
    updateUserInfo(role, email, selectedClass);
    renderSchedule(role, selectedClass);
    if (role === 'profesor' || role === 'director') {
      renderStudentList();
      renderDirectorLists();
    }
  });

  document.getElementById('login-cancel').addEventListener('click', hideLogin);
  const searchForm = document.getElementById('search-form');
  if (searchForm) {
    searchForm.addEventListener('submit', function (event) {
      event.preventDefault();
      const role = document.getElementById('search-role').value;
      searchRoleAndOpenLogin(role);
    });
  }
  document.getElementById('profesor-menu-button').addEventListener('click', function () {
    toggleWeekdayMenu('profesor');
  });
  document.getElementById('elev-menu-button').addEventListener('click', function () {
    toggleWeekdayMenu('elev');
  });
  document.querySelectorAll('#profesor-weekdays button').forEach((button) => {
    button.addEventListener('click', function () {
      setActiveDay('profesor', this.dataset.day);
      document.getElementById('profesor-weekdays').classList.add('hidden');
    });
  });
  document.querySelectorAll('#elev-weekdays button').forEach((button) => {
    button.addEventListener('click', function () {
      setActiveDay('elev', this.dataset.day);
      document.getElementById('elev-weekdays').classList.add('hidden');
    });
  });
  document.getElementById('add-student-btn').addEventListener('click', function () {
    const email = document.getElementById('new-student-email').value.trim();
    const studentClass = document.getElementById('new-student-class').value;
    const errorElement = document.getElementById('student-add-error');
    const message = addStudentAccount(email, studentClass);
    if (message) {
      errorElement.textContent = message;
      errorElement.classList.remove('hidden');
      return;
    }
    errorElement.classList.add('hidden');
    document.getElementById('new-student-email').value = '';
    document.getElementById('new-student-class').value = '';
  });
  document.getElementById('add-prof-btn').addEventListener('click', function () {
    const email = document.getElementById('new-prof-email').value.trim();
    const errorElement = document.getElementById('prof-add-error');
    const message = addProfessorAccount(email);
    if (message) {
      errorElement.textContent = message;
      errorElement.classList.remove('hidden');
      return;
    }
    errorElement.classList.add('hidden');
    document.getElementById('new-prof-email').value = '';
  });
  document.getElementById('add-director-student-btn').addEventListener('click', function () {
    const email = document.getElementById('director-student-email').value.trim();
    const studentClass = document.getElementById('director-student-class').value;
    const errorElement = document.getElementById('director-student-add-error');
    const message = addStudentAccount(email, studentClass);
    if (message) {
      errorElement.textContent = message;
      errorElement.classList.remove('hidden');
      return;
    }
    errorElement.classList.add('hidden');
    document.getElementById('director-student-email').value = '';
    document.getElementById('director-student-class').value = '';
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      hideLogin();
    }
  });
});
