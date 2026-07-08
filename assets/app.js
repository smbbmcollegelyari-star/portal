const GOOGLE_APPS_SCRIPT_URL = "";

const sampleStudents = [
  {
    registrationNumber: "2K26.M2541",
    name: "Maseerah Imean",
    departmnt: "Medical",
    program: "MBBS 2026",
    session: "2025-2026",
    status: "Active Sponsorship",
    photoUrl: ""
  },
  {
    registrationNumber: "2K26.84129",
    name: "Ghulam Fatima",
    departmnt: "Medical",
    program: "MBBS 2026",
    session: "2025-2026",
    status: "Active Sponsorship",
    photoUrl: ""
  }
];

const form = document.querySelector("#searchForm");
const input = document.querySelector("#registrationNumber");
const button = document.querySelector("#searchButton");
const readyLabel = button.querySelector(".button-ready");
const loadingLabel = button.querySelector(".button-loading");
const fieldError = document.querySelector("#fieldError");
const statusMessage = document.querySelector("#statusMessage");
const emptyState = document.querySelector("#emptyState");
const studentCard = document.querySelector("#studentCard");
const studentPhoto = document.querySelector("#studentPhoto");
const photoFallback = document.querySelector("#photoFallback");

const fields = {
  name: document.querySelector("#studentName"),
  registration: document.querySelector("#studentRegistration"),
  department: document.querySelector("#studentDepartment"),
  program: document.querySelector("#studentProgram"),
  session: document.querySelector("#studentSession"),
  status: document.querySelector("#studentStatus")
};

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const registrationNumber = input.value.trim();
  clearMessages();

  if (!registrationNumber) {
    fieldError.classList.remove("d-none");
    input.focus();
    return;
  }

  setLoading(true);

  try {
    const student = await findStudent(registrationNumber);

    if (!student) {
      showError("No student record was found for this registration number.");
      return;
    }

    showStudent(student);
  } catch (error) {
    showError("Unable to complete the search. Please check the connection and try again.");
  } finally {
    setLoading(false);
  }
});

async function findStudent(registrationNumber) {
  if (GOOGLE_APPS_SCRIPT_URL) {
    const url = new URL(GOOGLE_APPS_SCRIPT_URL);
    url.searchParams.set("registrationNumber", registrationNumber);

    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new Error("Search request failed");
    }

    const data = await response.json();
    return data.student || data;
  }

  await new Promise((resolve) => setTimeout(resolve, 650));
  return sampleStudents.find((student) => {
    return student.registrationNumber.toLowerCase() === registrationNumber.toLowerCase();
  });
}

function showStudent(student) {
  fields.name.textContent = student.name || "Student Name";
  fields.registration.textContent = student.registrationNumber || input.value.trim();
  fields.department.textContent = student.department || "Not provided";
  fields.program.textContent = student.program || "Not provided";
  fields.session.textContent = student.session || "Not provided";
  fields.status.textContent = student.status || "Not provided";

  if (student.photoUrl) {
    studentPhoto.src = student.photoUrl;
    studentPhoto.classList.remove("d-none");
    photoFallback.classList.add("d-none");
  } else {
    studentPhoto.removeAttribute("src");
    studentPhoto.classList.add("d-none");
    photoFallback.classList.remove("d-none");
  }

  emptyState.classList.add("d-none");
  statusMessage.classList.add("d-none");
  studentCard.classList.remove("d-none");
}

function showError(message) {
  statusMessage.textContent = message;
  statusMessage.classList.remove("d-none");
  studentCard.classList.add("d-none");
  emptyState.classList.remove("d-none");
}

function clearMessages() {
  fieldError.classList.add("d-none");
  statusMessage.classList.add("d-none");
}

function setLoading(isLoading) {
  button.disabled = isLoading;
  input.disabled = isLoading;
  readyLabel.classList.toggle("d-none", isLoading);
  loadingLabel.classList.toggle("d-none", !isLoading);
}
