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
