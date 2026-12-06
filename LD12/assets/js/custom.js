/* ==========================================================================
   VILNIUS TECH – Skriptinis programavimas – 11 laboratorinis darbas (LD11)
   Failas: assets/js/custom.js
   Funkcionalumas: Kontaktų formos apdorojimas, realaus laiko validacija,
                   lietuviško tel. numerio formatavimas ir formos išvalymas.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("cvContactForm");
  if (!form) return;

  // Formos laukai
  const fields = {
    firstName: document.getElementById("firstName"),
    lastName: document.getElementById("lastName"),
    email: document.getElementById("email"),
    phone: document.getElementById("phone"),
    address: document.getElementById("address"),
    rating1: document.getElementById("rating1"),
    rating2: document.getElementById("rating2"),
    rating3: document.getElementById("rating3")
  };

  // Klaidų pranešimų elementai
  const errors = {
    firstName: document.getElementById("firstNameError"),
    lastName: document.getElementById("lastNameError"),
    email: document.getElementById("emailError"),
    phone: document.getElementById("phoneError"),
    address: document.getElementById("addressError"),
    rating1: document.getElementById("rating1Error"),
    rating2: document.getElementById("rating2Error"),
    rating3: document.getElementById("rating3Error")
  };

  const submitBtn = document.getElementById("submitBtn");
  const resetBtn = document.getElementById("resetBtn");
  const resultContainer = document.getElementById("formResultContainer");
  const resultData = document.getElementById("formResultData");
  const resultAverage = document.getElementById("formResultAverage");

  // Reguliariosios išraiškos (Regex) validacijai
  const lettersOnlyRegex = /^[A-Za-zĄČĘĖĮŠŲŪŽąčęėįšųūž\s-]+$/;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const ltPhoneRegex = /^\+370 6\d{2} \d{5}$/;

  // Pagalbinė funkcija klaidos rodymui / slėpimui
  function setFieldState(key, errorMessage, showError) {
    const input = fields[key];
    const errorEl = errors[key];

    if (errorMessage) {
      if (showError) {
        input.classList.add("field-invalid");
        input.classList.remove("field-valid");
        errorEl.textContent = errorMessage;
      }
      return false;
    } else {
      input.classList.remove("field-invalid");
      input.classList.add("field-valid");
      errorEl.textContent = "";
      return true;
    }
  }

  // Papildoma 2 užduotis: Telefono numerio formatavimas realiu laiku (+370 6xx xxxxx)
  function formatLithuanianPhone(rawValue) {
    // Paliekame tik skaitmenis
    let digits = rawValue.replace(/\D/g, "");

    if (digits.length === 0) {
      return "";
    }

    // Jei vartotojas pradeda vesti nuo 6, 86 arba 06 – automatiškai suformuojame 370 pradžią
    if (digits.startsWith("6")) {
      digits = "370" + digits;
    } else if (digits.startsWith("86") || digits.startsWith("06")) {
      digits = "370" + digits.slice(1);
    } else if (!digits.startsWith("3")) {
      digits = "370" + digits;
    }

    // Apribojame ilgį iki 11 skaitmenų (370 + 6xx + xxxxx)
    digits = digits.slice(0, 11);

    let formatted = "+" + digits.slice(0, 3);
    if (digits.length > 3) {
      formatted += " " + digits.slice(3, 6);
    }
    if (digits.length > 6) {
      formatted += " " + digits.slice(6, 11);
    }

    return formatted;
  }

  // Papildoma 1 ir 2 užduotys: Atskiras kiekvieno lauko tikrinimas
  function validateField(key, showError = true) {
    const value = fields[key].value.trim();

    switch (key) {
      case "firstName":
        if (!value) return setFieldState(key, "Vardas yra privalomas.", showError);
        if (!lettersOnlyRegex.test(value)) {
          return setFieldState(key, "Vardą gali sudaryti tik raidės.", showError);
        }
        return setFieldState(key, "", showError);

      case "lastName":
        if (!value) return setFieldState(key, "Pavardė yra privaloma.", showError);
        if (!lettersOnlyRegex.test(value)) {
          return setFieldState(key, "Pavardę gali sudaryti tik raidės.", showError);
        }
        return setFieldState(key, "", showError);

      case "email":
        if (!value) return setFieldState(key, "El. paštas yra privalomas.", showError);
        if (!emailRegex.test(value)) {
          return setFieldState(key, "Įveskite teisingą el. pašto adresą (pvz., vardas@pastas.lt).", showError);
        }
        return setFieldState(key, "", showError);

      case "phone":
        if (!value) return setFieldState(key, "Telefono numeris yra privalomas.", showError);
        if (!ltPhoneRegex.test(value)) {
          return setFieldState(key, "Numeris turi atitikti formatą +370 6xx xxxxx.", showError);
        }
        return setFieldState(key, "", showError);

      case "address":
        if (!value) return setFieldState(key, "Adresas yra privalomas.", showError);
        if (value.length < 4) {
          return setFieldState(key, "Įveskite pilnesnį adresą (bent 4 simboliai).", showError);
        }
        return setFieldState(key, "", showError);

      case "rating1":
      case "rating2":
      case "rating3": {
        if (!value) return setFieldState(key, "Įvertinimas yra privalomas.", showError);
        const num = Number(value);
        if (!Number.isInteger(num) || num < 1 || num > 10) {
          return setFieldState(key, "Įveskite sveikąjį skaičių nuo 1 iki 10.", showError);
        }
        return setFieldState(key, "", showError);
      }

      default:
        return true;
    }
  }

  // Privaloma 6 ir Papildoma 1.e užduotys: „Siųsti“ mygtuko aktyvavimo tikrinimas
  function updateSubmitButtonState() {
    const allValid = Object.keys(fields).every((key) => {
      const value = fields[key].value.trim();
      if (!value) return false;

      if (key === "firstName" || key === "lastName") return lettersOnlyRegex.test(value);
      if (key === "email") return emailRegex.test(value);
      if (key === "phone") return ltPhoneRegex.test(value);
      if (key === "address") return value.length >= 4;
      if (key.startsWith("rating")) {
        const num = Number(value);
        return Number.isInteger(num) && num >= 1 && num <= 10;
      }
      return true;
    });

    submitBtn.disabled = !allValid;
  }

  // Realaus laiko įvykių klausytojai kiekvienam laukui
  Object.keys(fields).forEach((key) => {
    fields[key].addEventListener("input", () => {
      if (key === "phone") {
        fields.phone.value = formatLithuanianPhone(fields.phone.value);
      }
      validateField(key, true);
      updateSubmitButtonState();
    });

    fields[key].addEventListener("blur", () => {
      validateField(key, true);
      updateSubmitButtonState();
    });
  });

  // Privaloma 4 ir 5 užduotys: Formos pateikimo apdorojimas
  form.addEventListener("submit", (event) => {
    // 4.a. Sustabdome numatytąjį puslapio perkrovimą
    event.preventDefault();

    // Galutinis visų laukų patikrinimas
    let isFormValid = true;
    Object.keys(fields).forEach((key) => {
      if (!validateField(key, true)) {
        isFormValid = false;
      }
    });

    if (!isFormValid) {
      updateSubmitButtonState();
      return;
    }

    // 4.b. Surenkame visas laukų vertes į JavaScript objektą
    const formData = {
      vardas: fields.firstName.value.trim(),
      pavarde: fields.lastName.value.trim(),
      elPastas: fields.email.value.trim(),
      telefonas: fields.phone.value.trim(),
      adresas: fields.address.value.trim(),
      klausimas1: Number(fields.rating1.value.trim()),
      klausimas2: Number(fields.rating2.value.trim()),
      klausimas3: Number(fields.rating3.value.trim())
    };

    // 4.c. Išvedame objektą naršyklės konsolėje
    console.log("Pateikti kontaktų formos duomenys:", formData);

    // 5. Apskaičiuojame 3 klausimų įvertinimų vidurkį
    const average = ((formData.klausimas1 + formData.klausimas2 + formData.klausimas3) / 3).toFixed(2);

    // 4.d. Pavaizduojame objekto vertes svetainėje formos apačioje
    resultData.innerHTML = `
      <p><strong>Vardas:</strong> ${formData.vardas}</p>
      <p><strong>Pavardė:</strong> ${formData.pavarde}</p>
      <p><strong>El. paštas:</strong> ${formData.elPastas}</p>
      <p><strong>Tel. Numeris:</strong> ${formData.telefonas}</p>
      <p><strong>Adresas:</strong> ${formData.adresas}</p>
      <p><strong>1 vertinimo klausimas (Dizainas):</strong> ${formData.klausimas1} / 10</p>
      <p><strong>2 vertinimo klausimas (Darbai):</strong> ${formData.klausimas2} / 10</p>
      <p><strong>3 vertinimo klausimas (Aiškumas):</strong> ${formData.klausimas3} / 10</p>
    `;

    // 5. Rezultato pateikimas formatu: Vardas Pavardė: vidurkis
    resultAverage.textContent = `${formData.vardas} ${formData.pavarde}: ${average}`;

    resultContainer.classList.remove("d-none");
  });

  // Papildoma 3 užduotis: Formos išvalymo mygtukas „Išvalyti“
  resetBtn.addEventListener("click", () => {
    form.reset();

    Object.keys(fields).forEach((key) => {
      fields[key].classList.remove("field-invalid", "field-valid");
      errors[key].textContent = "";
    });

    resultData.innerHTML = "";
    resultAverage.textContent = "";
    resultContainer.classList.add("d-none");

    submitBtn.disabled = true;
  });

  // Pradinė mygtuko būsena užkrovus puslapį
  updateSubmitButtonState();
});


/* ==========================================================================
   VILNIUS TECH – Skriptinis programavimas – 12 laboratorinis darbas (LD12)
   Interaktyvus vartotojo kompetencijų pažangos modulis (Skill Kanban):
   - Dinaminis kortelių generavimas iš objektų masyvo
   - Būsenų keitimas, XP, 4 lygių ir rangų skaičiavimas, progreso juosta
   - Dinaminė statistika, 4 SVG avatarų keitimas su if/else
   - Local Storage saugojimas ir 3 pasiekimų (Achievements) sistema
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const moduleRoot = document.getElementById("skill-progress-module");
  if (!moduleRoot) return;

  const STORAGE_KEY = "cv_skill_kanban_state_v1";
  const STATUSES = ["Planuojama", "Mokomasi", "Atlikta"];

  // 2.a, 2.b, 2.c: 7 AI inžinieriaus įgūdžiai (20-80 XP, bendra suma = 425 XP >= 300 XP)
  const initialSkills = [
    { id: 1, name: "Python programavimas (NumPy, Pandas)", status: "Atlikta", xp: 50 },
    { id: 2, name: "MATLAB signalų ir 3D grafikų analizė", status: "Atlikta", xp: 40 },
    { id: 3, name: "Mašininis mokymasis (Scikit-Learn)", status: "Mokomasi", xp: 60 },
    { id: 4, name: "Gilusis mokymasis (PyTorch / Neuroniniai tinklai)", status: "Mokomasi", xp: 75 },
    { id: 5, name: "Didžiųjų kalbos modelių (LLM) ir RAG sistemos", status: "Planuojama", xp: 80 },
    { id: 6, name: "Kompiuterinė rega (OpenCV / YOLO)", status: "Planuojama", xp: 65 },
    { id: 7, name: "MLOps, Docker ir FastAPI diegimas", status: "Planuojama", xp: 55 }
  ];

  // DOM nuorodos
  const colPlanuojama = document.getElementById("colPlanuojama");
  const colMokomasi = document.getElementById("colMokomasi");
  const colAtlikta = document.getElementById("colAtlikta");
  const countPlanuojama = document.getElementById("countPlanuojama");
  const countMokomasi = document.getElementById("countMokomasi");
  const countAtlikta = document.getElementById("countAtlikta");

  const avatarImg = document.getElementById("userLevelAvatar");
  const currentLevelBadge = document.getElementById("currentLevelBadge");
  const currentRankEl = document.getElementById("currentRank");
  const totalXpEl = document.getElementById("totalXpValue");
  const xpNextLevelInfo = document.getElementById("xpNextLevelInfo");
  const xpProgressBar = document.getElementById("xpProgressBar");
  const xpLevelMinLabel = document.getElementById("xpLevelMinLabel");
  const xpLevelMaxLabel = document.getElementById("xpLevelMaxLabel");
  const xpProgressPercentLabel = document.getElementById("xpProgressPercentLabel");

  const statTotalSkills = document.getElementById("statTotalSkills");
  const statCompletedSkills = document.getElementById("statCompletedSkills");
  const statCompletionPercent = document.getElementById("statCompletionPercent");

  const achExplorer = document.getElementById("achExplorer");
  const achMaster = document.getElementById("achMaster");
  const achExpert = document.getElementById("achExpert");
  const resetKanbanBtn = document.getElementById("resetKanbanBtn");

  // 1 funkcija (Papildoma 1): Duomenų nuskaitymas iš Local Storage arba pradinės būsenos atkūrimas
  function loadSkillsState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (err) {
      console.warn("Nepavyko nuskaityti Local Storage:", err);
    }
    return initialSkills.map((item) => ({ ...item }));
  }

  // 2 funkcija (Papildoma 1): Duomenų išsaugojimas į Local Storage
  function saveSkillsState(currentSkills) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(currentSkills));
    } catch (err) {
      console.warn("Nepavyko išsaugoti į Local Storage:", err);
    }
  }

  let skills = loadSkillsState();

  // 3 funkcija (4 ir 5 punktai): Lygio, rango ir progreso procento apskaičiavimas
  function calculateLevelInfo(totalXP) {
    if (totalXP < 50) {
      const progress = Math.round(((totalXP - 0) / (50 - 0)) * 100);
      return { level: 1, rank: "Pradedantysis", minXP: 0, maxXP: 50, progressPercent: progress, isMax: false };
    } else if (totalXP < 150) {
      const progress = Math.round(((totalXP - 50) / (150 - 50)) * 100);
      return { level: 2, rank: "Praktikantas", minXP: 50, maxXP: 150, progressPercent: progress, isMax: false };
    } else if (totalXP < 300) {
      const progress = Math.round(((totalXP - 150) / (300 - 150)) * 100);
      return { level: 3, rank: "Specialistas", minXP: 150, maxXP: 300, progressPercent: progress, isMax: false };
    } else {
      return { level: 4, rank: "Profesionalas", minXP: 300, maxXP: 300, progressPercent: 100, isMax: true };
    }
  }

  // 4 funkcija (7 punktas): Vartotojo SVG ikonėlės atnaujinimas naudojant if / else
  function updateUserAvatar(level) {
    if (level === 1) {
      avatarImg.src = "assets/img/avatar-lvl1.svg";
      avatarImg.alt = "1 lygio personažas – Pradedantysis";
    } else if (level === 2) {
      avatarImg.src = "assets/img/avatar-lvl2.svg";
      avatarImg.alt = "2 lygio personažas – Praktikantas";
    } else if (level === 3) {
      avatarImg.src = "assets/img/avatar-lvl3.svg";
      avatarImg.alt = "3 lygio personažas – Specialistas";
    } else {
      avatarImg.src = "assets/img/avatar-lvl4.svg";
      avatarImg.alt = "4 lygio personažas – Profesionalas";
    }
  }

  // 5 funkcija (Papildoma 2): Pasiekimų (Achievements) kortelių būsenos atnaujinimas
  function setAchievementCardState(cardEl, unlocked, iconClass) {
    const iconEl = cardEl.querySelector(".achievement-icon i");
    const statusEl = cardEl.querySelector(".achievement-status");

    if (unlocked) {
      cardEl.classList.remove("locked");
      cardEl.classList.add("unlocked");
      iconEl.className = `bi ${iconClass}`;
      statusEl.textContent = "Atrakintas";
    } else {
      cardEl.classList.remove("unlocked");
      cardEl.classList.add("locked");
      iconEl.className = "bi bi-lock-fill";
      statusEl.textContent = "Neatrakintas";
    }
  }

  function updateAchievements(completedCount, level) {
    setAchievementCardState(achExplorer, completedCount >= 1, "bi-compass-fill");
    setAchievementCardState(achMaster, completedCount >= 4, "bi-award-fill");
    setAchievementCardState(achExpert, level >= 4, "bi-trophy-fill");
  }

  // 6 funkcija (4, 5, 6 punktai): XP, lygio, rango, progreso juostos ir statistikos perskaičiavimas
  function updateProgressAndStats() {
    const totalCount = skills.length;
    const completedSkills = skills.filter((s) => s.status === "Atlikta");
    const completedCount = completedSkills.length;
    const completedPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    // XP skaičiuojamas tik iš „Atlikta“ būsenos įgūdžių
    const totalXP = completedSkills.reduce((sum, skill) => sum + skill.xp, 0);
    const levelInfo = calculateLevelInfo(totalXP);

    totalXpEl.textContent = totalXP;
    currentLevelBadge.textContent = `${levelInfo.level} lygis`;
    currentRankEl.textContent = levelInfo.rank;

    // Progreso juostos atnaujinimas
    xpProgressBar.style.width = `${levelInfo.progressPercent}%`;
    xpProgressBar.setAttribute("aria-valuenow", String(levelInfo.progressPercent));
    xpProgressPercentLabel.textContent = `${levelInfo.progressPercent}%`;

    if (levelInfo.isMax) {
      xpNextLevelInfo.textContent = "Pasiektas aukščiausias 4 lygis (maksimalus progresas)!";
      xpLevelMinLabel.textContent = "300+ XP";
      xpLevelMaxLabel.textContent = "MAX";
    } else {
      const xpLeft = levelInfo.maxXP - totalXP;
      xpNextLevelInfo.textContent = `Iki ${levelInfo.level + 1} lygio liko ${xpLeft} XP (${totalXP} / ${levelInfo.maxXP} XP)`;
      xpLevelMinLabel.textContent = `${levelInfo.minXP} XP`;
      xpLevelMaxLabel.textContent = `${levelInfo.maxXP} XP`;
    }

    // Statistikos atnaujinimas
    statTotalSkills.textContent = totalCount;
    statCompletedSkills.textContent = completedCount;
    statCompletionPercent.textContent = `${completedPercent}%`;

    // Avataro ir pasiekimų atnaujinimas
    updateUserAvatar(levelInfo.level);
    updateAchievements(completedCount, levelInfo.level);
  }

  // 7 funkcija (3 punktas): Įgūdžio būsenos keitimas be puslapio perkrovimo
  function changeSkillStatus(skillId, newStatus) {
    const targetSkill = skills.find((s) => s.id === skillId);
    if (!targetSkill || targetSkill.status === newStatus) return;

    targetSkill.status = newStatus;
    saveSkillsState(skills);
    renderKanbanBoard();
    updateProgressAndStats();
  }

  // 8 funkcija (2.d ir 2.e punktai): Dinaminis įgūdžių kortelių generavimas į 3 stulpelius
  function renderKanbanBoard() {
    colPlanuojama.innerHTML = "";
    colMokomasi.innerHTML = "";
    colAtlikta.innerHTML = "";

    let plannedCnt = 0;
    let learningCnt = 0;
    let doneCnt = 0;

    skills.forEach((skill) => {
      const card = document.createElement("div");
      card.className = "kanban-card";

      const header = document.createElement("div");
      header.className = "kanban-card-top";

      const title = document.createElement("h5");
      title.className = "kanban-card-title";
      title.textContent = skill.name;

      const xpBadge = document.createElement("span");
      xpBadge.className = "kanban-xp-badge";
      xpBadge.textContent = `+${skill.xp} XP`;

      header.appendChild(title);
      header.appendChild(xpBadge);

      // Būsenos keitimo mygtukai (galima pakeisti į bet kurią iš 3 būsenų)
      const actions = document.createElement("div");
      actions.className = "kanban-status-buttons";

      STATUSES.forEach((statusName) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `status-btn ${skill.status === statusName ? "active-status" : ""}`;
        btn.textContent = statusName;
        btn.addEventListener("click", () => changeSkillStatus(skill.id, statusName));
        actions.appendChild(btn);
      });

      card.appendChild(header);
      card.appendChild(actions);

      if (skill.status === "Planuojama") {
        colPlanuojama.appendChild(card);
        plannedCnt++;
      } else if (skill.status === "Mokomasi") {
        colMokomasi.appendChild(card);
        learningCnt++;
      } else {
        colAtlikta.appendChild(card);
        doneCnt++;
      }
    });

    countPlanuojama.textContent = plannedCnt;
    countMokomasi.textContent = learningCnt;
    countAtlikta.textContent = doneCnt;
  }

  // Pradinių būsenų atstatymo mygtukas
  if (resetKanbanBtn) {
    resetKanbanBtn.addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEY);
      skills = initialSkills.map((item) => ({ ...item }));
      renderKanbanBoard();
      updateProgressAndStats();
    });
  }

  // Pradinis paleidimas
  renderKanbanBoard();
  updateProgressAndStats();
});
