// SUPABASE CONNECTION

let supabase = null;

async function initializeSupabase() {
  try {
    const module = await import("./supabase.js");
    supabase = module.supabase;

    console.info("[Midnight Archives] Supabase client ready");

    return true;
  } catch (error) {
    console.warn(
      "[Midnight Archives] Cloud unavailable. Local mode remains active.",
      error
    );

    return false;
  }
}


import { Editor } from "https://esm.sh/@tiptap/core@2.11.5";
import StarterKit from "https://esm.sh/@tiptap/starter-kit@2.11.5";
import Underline from "https://esm.sh/@tiptap/extension-underline@2.11.5";
import TextStyle from "https://esm.sh/@tiptap/extension-text-style@2.11.5";
import Color from "https://esm.sh/@tiptap/extension-color@2.11.5";
import FontFamily from "https://esm.sh/@tiptap/extension-font-family@2.11.5";
import TextAlign from "https://esm.sh/@tiptap/extension-text-align@2.11.5";
import Placeholder from "https://esm.sh/@tiptap/extension-placeholder@2.11.5";


/* ========================================
   THE MIDNIGHT ARCHIVES
   ======================================== */

const journals = [];

/* ========================================
   AUTHENTICATION ELEMENTS
   ======================================== */

const authScreen = document.getElementById("authScreen");
const app = document.getElementById("app");

/* LOGIN FORM */

const loginForm = document.getElementById("loginForm");
const loginEmail = document.getElementById("loginEmail");
const loginPassword = document.getElementById("loginPassword");

const loginButton = document.getElementById("loginButton");
const guestButton = document.getElementById("guestButton");

const toggleLoginPassword =
  document.getElementById("toggleLoginPassword");

const forgotPasswordButton =
  document.getElementById("forgotPasswordButton");

const authError = document.getElementById("authError");

/* ACCOUNT CONTROLS */

const accountControls =
  document.getElementById("accountControls");

const accountButton =
  document.getElementById("accountButton");

const accountMenu =
  document.getElementById("accountMenu");

const accountName =
  document.getElementById("accountName");

const accountEmail =
  document.getElementById("accountEmail");

const accountStatus =
  document.getElementById("accountStatus");

const accountSignIn =
  document.getElementById("accountSignIn");

const accountSignOut =
  document.getElementById("accountSignOut");

const accountChangePassword =
  document.getElementById("accountChangePassword");

/* PASSWORD MANAGEMENT */

const passwordDialog =
  document.getElementById("passwordDialog");

const passwordDialogTitle =
  document.getElementById("passwordDialogTitle");

const passwordDialogSubtitle =
  document.getElementById("passwordDialogSubtitle");

const passwordForm =
  document.getElementById("passwordForm");

/* PASSWORD FIELDS */

const recoveryEmailField =
  document.getElementById("recoveryEmailField");

const recoveryEmail =
  document.getElementById("recoveryEmail");

const currentPasswordField =
  document.getElementById("currentPasswordField");

const currentPassword =
  document.getElementById("currentPassword");

const newPasswordField =
  document.getElementById("newPasswordField");

const newPassword =
  document.getElementById("newPassword");

const confirmPasswordField =
  document.getElementById("confirmPasswordField");

const confirmPassword =
  document.getElementById("confirmPassword");

/* PASSWORD MESSAGES AND ACTIONS */

const passwordMessage =
  document.getElementById("passwordMessage");

const passwordError =
  document.getElementById("passwordError");

const cancelPasswordButton =
  document.getElementById("cancelPasswordButton");

const submitPasswordButton =
  document.getElementById("submitPasswordButton");

/* PREVENT DEFAULT FORM SUBMISSION */

loginForm.addEventListener("submit", event => {
  event.preventDefault();
});

passwordForm.addEventListener("submit", event => {
  event.preventDefault();
});

/* ========================================
   PASSWORD VISIBILITY
   ======================================== */

function setLoginPasswordVisibility(visible) {

  loginPassword.type = visible
    ? "text"
    : "password";

  toggleLoginPassword.setAttribute(
    "aria-pressed",
    String(visible)
  );

  toggleLoginPassword.setAttribute(
    "aria-label",
    visible ? "Hide password" : "Show password"
  );

  toggleLoginPassword.innerHTML = visible
    ? `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 3l18 18"/>
        <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8"/>
        <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a16 16 0 0 1-3 3.9"/>
        <path d="M6.2 6.2C3.5 8.2 2 12 2 12s3.5 7 10 7a10 10 0 0 0 4.1-.9"/>
      </svg>
    `
    : `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/>
        <circle cx="12" cy="12" r="3"/>
      </svg>
    `;
}

toggleLoginPassword.addEventListener("click", () => {

  const visible = loginPassword.type === "password";

  setLoginPasswordVisibility(visible);

});

/* ========================================
   ACCOUNT MENU FUNCTIONALITY
   ======================================== */

function openAccountMenu() {

  accountMenu.hidden = false;

  accountButton.setAttribute(
    "aria-expanded",
    "true"
  );

}

function closeAccountMenu() {

  accountMenu.hidden = true;

  accountButton.setAttribute(
    "aria-expanded",
    "false"
  );

}

/* TOGGLE ACCOUNT MENU */

accountButton.addEventListener("click", () => {

  if (accountMenu.hidden) {
    openAccountMenu();
  } else {
    closeAccountMenu();
  }

});

/* CLOSE WHEN CLICKING OUTSIDE */

document.addEventListener("pointerdown", event => {

  if (!accountControls.contains(event.target)) {
    closeAccountMenu();
  }

});

/* CLOSE WITH ESCAPE */

document.addEventListener("keydown", event => {

  if (
    event.key === "Escape" &&
    !accountMenu.hidden
  ) {

    closeAccountMenu();
    accountButton.focus();

  }

});

/* CLOSE WHEN RESIZING */

window.addEventListener(
  "resize",
  closeAccountMenu
);

/* ========================================
   GUEST MODE
   ======================================== */

/* AUTHENTICATED ACCOUNT INTERFACE */

/* SIGN OUT REQUEST */

accountSignOut.addEventListener("click", async () => {

  if (authBusy || !supabase) return;

  if (authState !== AUTH_STATES.AUTHENTICATED) return;

  authBusy = true;

  let signedOut = false;

  try {

    const ready = await prepareLibraryTransition();

    if (!ready) {
      throw new Error("Please save your library first.");
    }

    const { error } = await supabase.auth.signOut({
      scope: "local"
    });

    if (error) throw error;

    signedOut = true;

app.hidden = true;

if (!sessionChangePending) {
  window.location.reload();
}

  } catch (error) {

    showToast(
      "Sign out failed",
      "Unable to close your session safely.",
      "error"
    );

  } finally {

    if (!signedOut) {
      cancelLibraryTransition();
      authBusy = false;
    }

  }

});

function enterAuthenticatedMode() {

  if (!currentUser || !currentSession) {
    return;
  }

  authState = AUTH_STATES.AUTHENTICATED;

  clearAuthenticationFields();

  accountName.textContent = "Member";
  accountEmail.textContent = currentUser.email || "";
  accountStatus.textContent = "Signed in";

  accountSignIn.hidden = true;
  accountChangePassword.hidden = true;
  accountSignOut.hidden = false;

  authScreen.hidden = true;
  app.hidden = false;
  accountControls.hidden = false;

}

function enterGuestMode() {

  if (
    currentUser !== null ||
    currentSession !== null
  ) {
    return;
  }

  authState = AUTH_STATES.GUEST;

  loginForm.reset();
  setLoginPasswordVisibility(false);

  authError.textContent = "";
  authError.hidden = true;

  closeAccountMenu();

  accountName.textContent = "Guest";
  accountEmail.textContent = "";
  accountStatus.textContent = "Local mode";

  accountSignIn.hidden = false;
  accountChangePassword.hidden = true;
  accountSignOut.hidden = true;

 accountSignIn.disabled =
  !CLOUD_AUTH_ENABLED ||
  cloudStartupUnavailable ||
  !supabase;

  authScreen.hidden = true;
  app.hidden = false;
  accountControls.hidden = false;

}

/* CONTINUE WITHOUT AN ACCOUNT */

guestButton.addEventListener("click", () => {

  if (authBusy) return;

  enterGuestMode();

});

/* ========================================
   LOGIN SCREEN
   ======================================== */

function showLoginScreen() {

  if (!CLOUD_AUTH_ENABLED || authBusy) return;

  if (currentUser || currentSession) return;

  if (activeJournal) return;

  closeAccountMenu();

  loginForm.reset();

  setLoginPasswordVisibility(false);

  authError.textContent = "";
  authError.hidden = true;

  authState = AUTH_STATES.SIGNED_OUT;

  accountControls.hidden = true;
  app.hidden = true;
  authScreen.hidden = false;

  loginEmail.focus();

}

/* OPEN LOGIN FROM ACCOUNT MENU */

accountSignIn.addEventListener("click", () => {

  showLoginScreen();

});

/* ========================================
   SIGN IN FORM
   ======================================== */

function showAuthError(message) {

  authError.textContent = message;
  authError.hidden = false;

}

function clearAuthError() {

  authError.textContent = "";
  authError.hidden = true;

}

/* LOGIN LOADING STATE */

function setAuthBusy(busy) {

  authBusy = busy;

  loginEmail.disabled = busy;
  loginPassword.disabled = busy;
  toggleLoginPassword.disabled = busy;
  forgotPasswordButton.disabled = busy;
  guestButton.disabled = busy;

  loginButton.disabled =
  busy ||
  !CLOUD_AUTH_ENABLED ||
  cloudStartupUnavailable ||
  !supabase;

forgotPasswordButton.disabled =
  busy ||
  cloudStartupUnavailable ||
  !supabase;

  loginButton.textContent = busy
    ? "Entering the Archives…"
    : "Enter the Archives";

  loginForm.setAttribute(
    "aria-busy",
    String(busy)
  );

}

/* SIGN IN REQUEST */

loginForm.addEventListener("submit", async event => {

  event.preventDefault();

  if (!CLOUD_AUTH_ENABLED || authBusy) return;

  if (authState !== AUTH_STATES.SIGNED_OUT) return;

  clearAuthError();

  if (!supabase) {

    showAuthError(
      "Cloud access is currently unavailable."
    );

    return;

  }

  if (!navigator.onLine) {

    showAuthError(
      "An internet connection is required to sign in."
    );

    return;

  }

  const email = loginEmail.value.trim();
  const password = loginPassword.value;

  if (!email || !password) {

    showAuthError(
      "Please enter your email and password."
    );

    return;

  }

 
setAuthBusy(true);

let signingIn = false;

try {

  const ready = await prepareLibraryTransition();

  if (!ready) {
    throw new Error("Please wait until your library is saved.");
  }

  const { data, error } =
    await supabase.auth.signInWithPassword({
      email,
      password
    });

  if (error || !data?.session || !data?.user) {
    throw new Error("Unable to sign in. Check your credentials.");
  }

  signingIn = true;

loginForm.reset();

if (!sessionChangePending) {
  window.location.reload();
}

} catch (error) {

  showAuthError(error.message);

} finally {

  if (!signingIn) {
    cancelLibraryTransition();
    setAuthBusy(false);
  }

}


});

/* ========================================
   SIGN OUT PREPARATION
   ======================================== */

function clearAuthenticationFields() {

  loginForm.reset();
  passwordForm.reset();

  setLoginPasswordVisibility(false);

  clearAuthError();

  passwordError.textContent = "";
  passwordError.hidden = true;

  passwordMessage.textContent = "";
  passwordMessage.hidden = true;

  passwordMode = null;

  if (passwordDialog.open) {
    passwordDialog.close();
  }

  closeAccountMenu();

}

/* ========================================
   AUTHENTICATION FORM EVENTS
   ======================================== */

/* CLEAR ERRORS WHEN EDITING */

loginEmail.addEventListener("input", clearAuthError);

loginPassword.addEventListener("input", clearAuthError);

passwordForm.addEventListener("input", () => {

  passwordError.textContent = "";
  passwordError.hidden = true;

});

/* CANCEL PASSWORD MANAGEMENT */

cancelPasswordButton.addEventListener("click", () => {

  if (authBusy) return;

  passwordDialog.close();

});

/* RESET PASSWORD DIALOG */

passwordDialog.addEventListener("close", () => {

  passwordForm.reset();

  passwordMode = null;

  passwordError.textContent = "";
  passwordError.hidden = true;

  passwordMessage.textContent = "";
  passwordMessage.hidden = true;

});

/* PREVENT CLOSING WHILE PROCESSING */

passwordDialog.addEventListener("cancel", event => {

  if (authBusy) {
    event.preventDefault();
  }

});


/* LIBRARY ELEMENTS */

const journalList = document.getElementById("journalList");
const newJournalButton = document.getElementById("newJournalButton");
const journalDialog = document.getElementById("journalDialog");
const journalForm = document.getElementById("journalForm");
const journalDialogTitle = document.getElementById("journalDialogTitle");

const coverInput = document.getElementById("coverInput");
const coverPreview = document.getElementById("coverPreview");
const uploadText = document.getElementById("uploadText");

const journalName = document.getElementById("journalName");
const paperColor = document.getElementById("paperColor");
const paperStyle = document.getElementById("paperStyle");
const defaultInkColor =
  document.getElementById("defaultInkColor");
const patternColor =
  document.getElementById("patternColor");

const patternOpacity =
  document.getElementById("patternOpacity");
const cancelButton = document.getElementById("cancelButton");
const createButton = document.getElementById("createButton");

/* JOURNAL EDITOR ELEMENTS */

const library = document.getElementById("library");
const journalEditor = document.getElementById("journalEditor");
const activeJournalName = document.getElementById("activeJournalName");
const journalPaper = document.getElementById("journalPaper");

const backToLibrary = document.getElementById("backToLibrary");

const pageDate = document.getElementById("pageDate");
const pageTitle = document.getElementById("pageTitle");
const pageContent = document.getElementById("pageContent");

const paperPageNumber = document.getElementById("paperPageNumber");
const pageIndicator = document.getElementById("pageIndicator");

const previousPage = document.getElementById("previousPage");
const nextPage = document.getElementById("nextPage");
const newPageButton = document.getElementById("newPageButton");
const duplicatePageButton =
  document.getElementById("duplicatePageButton");

const deletePageButton =
  document.getElementById("deletePageButton");

/* WRITING TOOLBAR ELEMENTS */

const writingToolbar = document.getElementById("writingToolbar");
const fontFamily = document.getElementById("fontFamily");
const fontSize = document.getElementById("fontSize");
const inkColor = document.getElementById("inkColor");

const insertImageButton = document.getElementById("insertImageButton");
const pageImageInput = document.getElementById("pageImageInput");

/* MANAGEMENT MENU */

const journalMenu = document.getElementById("journalMenu");

/* ========================================
   AUTHENTICATION STATE
   ======================================== */

const AUTH_STATES = Object.freeze({
  INITIALIZING: "initializing",
  GUEST: "guest",
  SIGNED_OUT: "signed_out",
  AUTHENTICATED: "authenticated"
});

let authState = AUTH_STATES.INITIALIZING;

let currentUser = null;
let currentSession = null;
let cloudStartupUnavailable = false;

let authBusy = false;
let passwordMode = null;

/* CLOUD AUTHENTICATION SAFETY GATE */

const CLOUD_AUTH_ENABLED = false;

/* ACCOUNT STORAGE NAMESPACE — fixed for this document lifetime.
   Future authenticated startup must verify the user before selecting a scope.
   Never switch scopes in a running editor. */
function createStorageScope(userId = null) {
  if (userId === null) return Object.freeze({
    databaseName: "MidnightArchives",
    suffix: "",
    channelName: "midnightArchives_tabs"
  });
  if (typeof userId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)) {
    throw new Error("Invalid account storage identifier.");
  }
  const id = userId.toLowerCase();
  return Object.freeze({
    databaseName: `MidnightArchives_account_${id}`,
    suffix: `_account_${id}`,
    channelName: `midnightArchives_tabs_account_${id}`
  });
}

// Resolve the scope before any account-specific storage is opened.
// No browser-stored account identifier is accepted as proof of identity.

/* RESTORE EXISTING SESSION */

async function restoreExistingSession() {

  if (!CLOUD_AUTH_ENABLED || !supabase) {
    return null;
  }

  const { data, error } =
    await supabase.auth.getSession();

  if (error) {
    throw new Error("Session could not be restored.");
  }

  return data.session || null;

}

async function resolveVerifiedStorageScope() {

  if (!CLOUD_AUTH_ENABLED) {
    return createStorageScope();
  }

  if (!supabase) {
    throw new Error("Cloud access unavailable.");
  }

  const { data, error } = await supabase.auth.getUser();

  if (error || !data?.user?.id) {
    throw new Error("Account identity could not be verified.");
  }

  const scope = createStorageScope(data.user.id);

  currentUser = data.user;

  return scope;

}

/* AUTHENTICATED STARTUP */

async function initializeAccountStorage() {

  if (!CLOUD_AUTH_ENABLED) {
    return createStorageScope();
  }

  const connected = await initializeSupabase();

 if (!connected) {
  cloudStartupUnavailable = true;
  return createStorageScope();
}

 
let session;

try {

  session = await restoreExistingSession();

} catch (error) {

  cloudStartupUnavailable = true;

  currentUser = null;
  currentSession = null;

  return createStorageScope();

}


  if (!session) {
    return createStorageScope();
  }

 
let scope;

try {

  scope = await resolveVerifiedStorageScope();

} catch (error) {

  cloudStartupUnavailable = true;

  currentUser = null;
  currentSession = null;

  return createStorageScope();

}


  if (currentUser.id !== session.user.id) {
    currentUser = null;
    throw new Error("Session identity mismatch.");
  }

  currentSession = session;

  return scope;

}


app.hidden = true;

const storageScope = await initializeAccountStorage()
  .catch(error => {

    app.hidden = true;
    authScreen.hidden = false;

    loginButton.disabled = true;
    guestButton.disabled = true;

    showAuthError(
      "Unable to verify your session. Please reload and try again."
    );

    throw error;

  });

function scopedStorageKey(key) {
  return key + storageScope.suffix;
}



/* APPLICATION STATE */

let selectedCover = "";
let editingJournal = null;
let activeJournal = null;
let currentPageIndex = 0;


let selectedJournalId = null;
let coverLoadVersion = 0;


/* ========================================
   CREATE AND EDIT JOURNALS
   ======================================== */

/* OPEN CREATION WINDOW */

newJournalButton.addEventListener("click", () => {

  coverLoadVersion++;

  journalForm.reset();

  editingJournal = null;
  selectedCover = "";

  journalDialogTitle.textContent = "Create a journal";

  createButton.textContent = "Create journal";
  createButton.disabled = false;

  coverPreview.removeAttribute("src");
  coverPreview.hidden = true;
  uploadText.hidden = false;

  journalDialog.showModal();
});


/* CLOSE WINDOW */

cancelButton.addEventListener("click", () => {
  journalDialog.close();
});

journalDialog.addEventListener("close", () => {
  coverLoadVersion++;
  editingJournal = null;
  createButton.disabled = false;
});


/* UPLOAD CUSTOM COVER */

coverInput.addEventListener("change", () => {

  const file = coverInput.files[0];

  if (!file) return;

 if (!/^image\/(png|jpeg|jpg|gif|webp|avif|bmp|x-icon|vnd.microsoft.icon)$/i.test(file.type)) {
   showToast(
  "Unsupported image",
  "Please choose a PNG, JPG, GIF, WEBP, AVIF, BMP or ICO image.",
  "error"
);
    return;
  }

  const version = ++coverLoadVersion;
  const reader = new FileReader();

  createButton.disabled = true;

  reader.onload = () => {

    if (version !== coverLoadVersion) return;

    selectedCover = reader.result;

    coverPreview.src = selectedCover;
    coverPreview.hidden = false;
    uploadText.hidden = true;

    createButton.disabled = false;
  };

  reader.onerror = () => {

    if (version !== coverLoadVersion) return;

   showToast(
  "Image unavailable",
  "The image could not be loaded. Please try again.",
  "error"
);

    createButton.disabled = false;
  };

  reader.readAsDataURL(file);
});


/* CREATE OR UPDATE JOURNAL */

journalForm.addEventListener("submit", event => {

  event.preventDefault();

  if (createButton.disabled) return;

  const name = journalName.value.trim();

  if (!name) return;

  if (!selectedCover) {
    showToast(
  "Missing cover",
  "Please choose a cover for your journal.",
  "error"
);
    return;
  }

  /* UPDATE EXISTING JOURNAL */

  if (editingJournal !== null) {

    editingJournal.name = name;
    editingJournal.cover = selectedCover;


    editingJournal = null;

    renderJournals();
  persistJournals();

    journalDialog.close();

    return;
  }

  /* CREATE NEW JOURNAL */

  const journal = {
    id: crypto.randomUUID(),
    name: name,
    cover: selectedCover,
    ...THEMES["Antique parchment"],
    defaultFont: "Cormorant Garamond",
    defaultSize: 20,
    createdAt: new Date().toISOString(),
    pages: []
  };

  journals.push(journal);

  renderJournals();
  persistJournals();

  journalDialog.close();
});


/* EDIT EXISTING JOURNAL */

function editJournal(journal) {

  coverLoadVersion++;

  journalForm.reset();

  editingJournal = journal;

  journalDialogTitle.textContent = "Edit journal";

  createButton.textContent = "Save changes";
  createButton.disabled = false;

  journalName.value = journal.name;


  selectedCover = journal.cover;

  coverPreview.src = journal.cover;
  coverPreview.hidden = false;
  uploadText.hidden = true;

  journalDialog.showModal();
}


/* ========================================
   LIBRARY
   ======================================== */

function renderJournals() {

  document.querySelectorAll(".journal-card").forEach(card => {
    card.remove();
  });

  journals.forEach(journal => {

    const card = document.createElement("div");

    card.className = "journal-card";

    card.addEventListener("click", () => {
      closeJournalMenu();
      openJournal(journal.id);
    });

    /* COVER */

    const cover = document.createElement("img");

    cover.className = "journal-cover";
    cover.src = journal.cover;
    cover.alt = journal.name;

    /* TITLE */

    const title = document.createElement("div");

    title.className = "journal-title";
    title.textContent = journal.name;

    /* OPTIONS BUTTON */

    const optionsButton = document.createElement("button");

    optionsButton.type = "button";
    optionsButton.className = "journal-options";
    optionsButton.textContent = "⋯";
    optionsButton.title = "Journal options";

    optionsButton.addEventListener("click", event => {

      event.stopPropagation();

      openJournalMenu(journal.id, optionsButton);
    });

    card.appendChild(cover);
    card.appendChild(title);
    card.appendChild(optionsButton);
/* SEALED JOURNAL BADGE */

if (journal.pin) {

  const lockBadge = document.createElement("span");

  lockBadge.className = "journal-lock-badge";
  lockBadge.title = "Sealed journal";

  lockBadge.innerHTML = `
    <svg viewBox="0 0 24 24"
         fill="none"
         stroke="currentColor"
         stroke-width="1.5"
         stroke-linecap="round"
         stroke-linejoin="round">

      <rect x="5" y="10"
            width="14" height="11"
            rx="2"/>

      <path d="M8 10V7a4 4 0 0 1 8 0v3"/>

      <path d="M12 14v3"/>

    </svg>
  `;

  title.prepend(lockBadge);

}
    journalList.insertBefore(card, newJournalButton);
  });
}


/* ========================================
   JOURNAL MANAGEMENT MENU
   ======================================== */

function openJournalMenu(journalId, button) {

  if (
    !journalMenu.hidden &&
    selectedJournalId === journalId
  ) {
    closeJournalMenu();
    return;
  }

  selectedJournalId = journalId;

/* UPDATE JOURNAL LOCK OPTIONS */

const journal = journals.find(
  item => item.id === journalId
);

if (!journal) {
  closeJournalMenu();
  return;
}

const isSealed = Boolean(journal.pin);

document.getElementById("sealJournalButton").hidden =
  isSealed;

document.getElementById("changeJournalPinButton").hidden =
  !isSealed;

document.getElementById("unsealJournalButton").hidden =
  !isSealed;

journalMenu.hidden = false;

  const rect = button.getBoundingClientRect();

  const left = Math.max(
    8,
    Math.min(
      rect.left,
      window.innerWidth - journalMenu.offsetWidth - 8
    )
  );

  let top = rect.bottom + 6;

  if (
    top + journalMenu.offsetHeight >
    window.innerHeight
  ) {
    top = Math.max(
      8,
      rect.top - journalMenu.offsetHeight - 6
    );
  }

  journalMenu.style.left = `${left}px`;
  journalMenu.style.top = `${top}px`;
}


function closeJournalMenu() {

  journalMenu.hidden = true;

  selectedJournalId = null;
}


/* CLOSE MENU WHEN CLICKING OUTSIDE */

document.addEventListener("click", event => {

  if (
    !journalMenu.contains(event.target) &&
    !event.target.closest(".journal-options")
  ) {
    closeJournalMenu();
  }
});


/* CLOSE MENU WITH ESCAPE */

document.addEventListener("keydown", event => {

  if (event.key === "Escape") {
    closeJournalMenu();
  }
});


window.addEventListener("resize", closeJournalMenu);


/* JOURNAL MENU ACTIONS */

journalMenu.addEventListener("click", event => {

  const button = event.target.closest("[data-action]");

  if (!button) return;

  const journal = journals.find(
    item => item.id === selectedJournalId
  );

  if (!journal) return;

  const action = button.dataset.action;

  closeJournalMenu();

  
  if (action === "export") {
    downloadBackup([journal], "journal");
  }

  if (action === "edit") {
    editJournal(journal);
  }

  if (action === "duplicate") {
    duplicateJournal(journal);
  }

  if (action === "delete") {
    deleteJournal(journal);
  }
  if (action === "seal") {
  openJournalPinDialog(journal, "create");
}

if (action === "change-pin") {
  openJournalPinDialog(journal, "change");
}

if (action === "unseal") {
  openJournalPinDialog(journal, "remove");
}
});



/* ========================================
   JOURNAL EDITOR
   ======================================== */

/* LOCAL DATE */

function getToday() {

  const date = new Date();

  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}


/* CREATE EMPTY PAGE */


function createEmptyPage() {
  return {
    id: crypto.randomUUID(),
    date: getToday(),
    title: "",
    content: "",
    images: []
  };
}



/* OPEN JOURNAL */

function openJournal(journalId) {

  const journal = journals.find(
    item => item.id === journalId
  );

  if (!journal) return;

  if (journal.pin) {

    openJournalPinDialog(journal, "unlock");

    return;

  }

  loadJournal(journalId);

}


function loadJournal(journalId) {

  activeJournal = journals.find(
    journal => journal.id === journalId
  );

  if (!activeJournal) return;

  if (activeJournal.pages.length === 0) {
    activeJournal.pages.push(createEmptyPage());
  }

  currentPageIndex = 0;

  activeJournalName.textContent = activeJournal.name;

  syncAppearance();
  applyAppearance();
  setAppearanceOpen(false);



  library.hidden = true;
  journalEditor.hidden = false;

  renderPage();
}


/* DISPLAY CURRENT PAGE */

function renderPage() {

  if (!activeJournal) return;



  const page = activeJournal.pages[currentPageIndex];

  pageDate.value = page.date;
  pageTitle.value = page.title;
  textEditor.commands.setContent(page.content || "", false);
  textEditor.commands.setTextSelection(1);

  setImageEditMode(false);

renderFloatingImages();

  const pageNumber = currentPageIndex + 1;
  const totalPages = activeJournal.pages.length;

  paperPageNumber.textContent =
    `— ${String(pageNumber).padStart(2, "0")} —`;

 
pageIndicator.innerHTML = "";

activeJournal.pages.forEach((page, index) => {

  const option = document.createElement("option");

  option.value = index;

  option.textContent =
  `— ${String(index + 1).padStart(2, "0")} / ${String(totalPages).padStart(2, "0")} —`;

  pageIndicator.appendChild(option);
});

pageIndicator.value = currentPageIndex;

deletePageButton.disabled = totalPages === 1;


  previousPage.disabled =
    currentPageIndex === 0;

  nextPage.disabled =
    currentPageIndex === totalPages - 1;

  updateToolbar();
  persistJournals();
}


/* SAVE CURRENT PAGE IN MEMORY */

function saveCurrentPage() {

  if (!activeJournal) return;

  const page = activeJournal.pages[currentPageIndex];

  page.date = pageDate.value;
  page.title = pageTitle.value;
  page.content = textEditor.getHTML();
  persistJournals();
}


/* SAVE WHILE WRITING */

pageDate.addEventListener("change", saveCurrentPage);
pageTitle.addEventListener("input", saveCurrentPage);



/* PREVIOUS PAGE */

previousPage.addEventListener("click", () => {

  if (!activeJournal || currentPageIndex === 0) {
    return;
  }

  saveCurrentPage();

  currentPageIndex--;

  renderPage();
});


/* NEXT PAGE */

nextPage.addEventListener("click", () => {

  if (!activeJournal) return;

  if (
    currentPageIndex >= activeJournal.pages.length - 1
  ) {
    return;
  }

  saveCurrentPage();

  currentPageIndex++;

  renderPage();
});


/* ADD NEW PAGE */

newPageButton.addEventListener("click", () => {

  if (!activeJournal) return;

  saveCurrentPage();

  activeJournal.pages.push(createEmptyPage());

  currentPageIndex = activeJournal.pages.length - 1;

  renderPage();

  pageTitle.focus();
});


/* RETURN TO LIBRARY */

backToLibrary.addEventListener("click", () => {

  saveCurrentPage();

  setAppearanceOpen(false);
  activeJournal = null;
  setImageEditMode(false);
  selectFloatingImage(null);


  journalEditor.hidden = true;
  library.hidden = false;
});


/* ========================================
   WRITING TOOLBAR
   ======================================== */

/* TIPTAP TEXT EDITOR */
const SizedTextStyle = TextStyle.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      fontSize: {
        default: null,
        parseHTML: element => element.style.fontSize || null,
        renderHTML: attributes => attributes.fontSize
          ? { style: `font-size: ${attributes.fontSize}` }
          : {}
      }
    };
  }
});

pageContent.removeAttribute("contenteditable");
const textEditor = new Editor({
  element: pageContent,
  extensions: [
    StarterKit,
    Underline,
    SizedTextStyle,
    Color,
    FontFamily,
    TextAlign.configure({ types: ["heading", "paragraph"] }),
    Placeholder.configure({ placeholder: "Let your thoughts flow..." })
  ],
  content: "",
  onUpdate: () => { saveCurrentPage(); updateToolbar(); },
  onSelectionUpdate: () => updateToolbar(),
  onTransaction: () => updateToolbar()
});

const formatCommands = {
  bold: "toggleBold", italic: "toggleItalic",
  underline: "toggleUnderline", strikeThrough: "toggleStrike",
  insertUnorderedList: "toggleBulletList",
  insertOrderedList: "toggleOrderedList"
};
const alignments = { justifyLeft: "left", justifyCenter: "center", justifyRight: "right" };

writingToolbar.querySelectorAll("[data-command]").forEach(button => {
  button.addEventListener("mousedown", event => event.preventDefault());
  button.addEventListener("click", () => {
    if (!activeJournal) return;
    const command = button.dataset.command;
    const chain = textEditor.chain().focus();
    if (formatCommands[command]) chain[formatCommands[command]]().run();
    else if (alignments[command]) chain.setTextAlign(alignments[command]).run();
    else if (command === "removeFormat") chain.unsetAllMarks().run();
    updateToolbar();
  });
});
fontFamily.addEventListener("change", () => {
  if (activeJournal) textEditor.chain().focus().setFontFamily(fontFamily.value).run();
});
fontSize.addEventListener("change", () => {
  if (activeJournal) textEditor.chain().focus().setMark("textStyle", { fontSize: `${fontSize.value}px` }).run();
});
let pickingInk = false;
inkColor.addEventListener("pointerdown", () => { pickingInk = true; });
inkColor.addEventListener("input", () => {
  if (!activeJournal) return;
  pickingInk = true;
  const color = inkColor.value;
  textEditor.chain().setColor(color).run();
});
inkColor.addEventListener("change", () => {
  const color = inkColor.value;
  if (activeJournal) textEditor.chain().setColor(color).focus().run();
  pickingInk = false;
  updateToolbar();
});
inkColor.addEventListener("blur", () => { pickingInk = false; });
document.getElementById("resetInk").addEventListener("mousedown", e => e.preventDefault());
document.getElementById("resetInk").addEventListener("click", () => {
  if (activeJournal) textEditor.chain().focus().unsetColor().run();
});

function updateToolbar() {
  if (!activeJournal) return;
  const marks = { bold: "bold", italic: "italic", underline: "underline", strikeThrough: "strike", insertUnorderedList: "bulletList", insertOrderedList: "orderedList" };
  writingToolbar.querySelectorAll("[data-command]").forEach(button => {
    const command = button.dataset.command;
    const active = marks[command] ? textEditor.isActive(marks[command]) : alignments[command] ? textEditor.isActive({ textAlign: alignments[command] }) : false;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  const style = textEditor.getAttributes("textStyle");
  fontFamily.value = style.fontFamily || activeJournal.defaultFont || "Cormorant Garamond";
  fontSize.value = String(parseFloat(style.fontSize) || activeJournal.defaultSize || 20);
  if (!pickingInk) {
    const color = style.color || activeJournal.inkColor || "#4A2920";
    const rgb = color.match(/^rgb\(\s*(\d+),\s*(\d+),\s*(\d+)\s*\)$/i);
    inkColor.value = rgb ? "#" + rgb.slice(1).map(n => Number(n).toString(16).padStart(2,"0")).join("") : /^#[0-9a-f]{6}$/i.test(color) ? color : activeJournal.inkColor || "#4A2920";
  }
}

/* ========================================
   INSERT CUSTOM IMAGES
   ======================================== */

insertImageButton.addEventListener("mousedown", event => {
  event.preventDefault();
});


insertImageButton.addEventListener("click", () => {

  pageImageInput.click();
});



pageImageInput.addEventListener("change", () => {

  const file = pageImageInput.files[0];

  if (!file || !activeJournal) return;

  if (!/^image\/(png|jpeg|jpg|gif|webp|avif|bmp|x-icon|vnd.microsoft.icon)$/i.test(file.type)) {
    showToast(
  "Unsupported image",
  "Please choose a PNG, JPG, GIF, WEBP, AVIF, BMP or ICO image.",
  "error"
);
    pageImageInput.value = "";
    return;
  }

  const targetJournal = activeJournal;
  const targetPage = activeJournal.pages[currentPageIndex];

  const reader = new FileReader();

  reader.onload = () => {

    if (
      activeJournal !== targetJournal ||
      activeJournal.pages[currentPageIndex] !== targetPage
    ) return;

    if (!targetPage.images) {
      targetPage.images = [];
    }

    const image = {
      id: crypto.randomUUID(),
      src: reader.result,
      x: 35,
      y: 150,
      width: 30,
      rotation: 0
    };

    targetPage.images.push(image);

    renderFloatingImages();

    selectFloatingImage(image.id);
    persistJournals();
  };

  reader.onerror = () => {
   showToast(
  "Image unavailable",
  "The image could not be loaded. Please try again.",
  "error"
);
  };

  reader.readAsDataURL(file);

  pageImageInput.value = "";
});



/* ========================================
   INITIALIZE APPLICATION
   ======================================== */

// Library initialized after storage loads.

/* DUPLICATE JOURNAL */

function duplicateJournal(journal) {

  const copy = structuredClone(journal);

  copy.id = crypto.randomUUID();
  copy.name = `${journal.name} (Copy)`;
  copy.createdAt = new Date().toISOString();

  copy.pages.forEach(page => {
    page.id = crypto.randomUUID();
  });

  journals.push(copy);

  renderJournals();
  persistJournals();
}


/* DELETE JOURNAL */

function deleteJournal(journal) {

  const dialog =
    document.getElementById("deleteJournalDialog");

  const cover =
    document.getElementById("deleteJournalCover");

  const name =
    document.getElementById("deleteJournalName");

  const cancelButton =
    document.getElementById("cancelDeleteJournal");

  const confirmButton =
    document.getElementById("confirmDeleteJournal");

  name.textContent = journal.name;

  cover.style.backgroundImage = journal.cover
    ? `url("${journal.cover}")`
    : "none";

  cover.textContent = journal.cover ? "" : "☾";

  cancelButton.onclick = () => {
    dialog.close();
  };

  confirmButton.onclick = () => {

    const index = journals.findIndex(
      item => item.id === journal.id
    );

    if (index === -1) {
      dialog.close();
      return;
    }

    journals.splice(index, 1);

    renderJournals();
    persistJournals();

    dialog.close();

  };

  dialog.showModal();

  cancelButton.focus();

}

/* ========================================
   PAGE MANAGEMENT
   ======================================== */

/* GO DIRECTLY TO A PAGE */

pageIndicator.addEventListener("change", () => {

  if (!activeJournal) return;

  const targetIndex = Number(pageIndicator.value);

  if (
    !Number.isInteger(targetIndex) ||
    targetIndex < 0 ||
    targetIndex >= activeJournal.pages.length
  ) return;

  saveCurrentPage();

  currentPageIndex = targetIndex;

  renderPage();
});


/* DUPLICATE CURRENT PAGE */

duplicatePageButton.addEventListener("click", () => {

  if (!activeJournal) return;

  saveCurrentPage();

  const originalPage =
    activeJournal.pages[currentPageIndex];

  const copy = structuredClone(originalPage);

  copy.id = crypto.randomUUID();

  activeJournal.pages.splice(
    currentPageIndex + 1,
    0,
    copy
  );

  currentPageIndex++;

  renderPage();
});


/* DELETE CURRENT PAGE */

deletePageButton.addEventListener("click", () => {

  if (!activeJournal) return;
  if (activeJournal.pages.length === 1) return;

  saveCurrentPage();

  const journal = activeJournal;
  const page = journal.pages[currentPageIndex];

  const dialog =
    document.getElementById("deletePageDialog");

  const preview =
    document.getElementById("deletePagePreview");

  const number =
    document.getElementById("deletePageNumber");

  const title =
    document.getElementById("deletePageTitle");

  const cancel =
    document.getElementById("cancelDeletePage");

  const confirm =
    document.getElementById("confirmDeletePage");

  number.textContent =
    `— ${String(currentPageIndex + 1).padStart(2, "0")} —`;

  title.textContent =
    page.title.trim() || "Untitled";

  preview.style.backgroundColor = journal.paperColor;
  preview.style.color = journal.inkColor;

  cancel.onclick = () => dialog.close();

  confirm.onclick = () => {

    if (activeJournal !== journal) {
      dialog.close();
      return;
    }

    const index = journal.pages.findIndex(
      item => item.id === page.id
    );

    if (index === -1 || journal.pages.length <= 1) {
      dialog.close();
      return;
    }

    journal.pages.splice(index, 1);

    currentPageIndex = Math.min(
      index,
      journal.pages.length - 1
    );

    renderPage();

    dialog.close();

    showToast(
      "Page deleted",
      "The page has been removed from your journal."
    );

  };

  dialog.showModal();
  cancel.focus();

});

/* ========================================
   FREE FLOATING IMAGES
   ======================================== */

const imageLayer =
  document.getElementById("imageLayer");

let selectedFloatingImage = null;


/* RENDER IMAGES */

function renderFloatingImages() {

  imageLayer.innerHTML = "";
backgroundImageLayer.innerHTML = "";

selectedFloatingImage = null;

updateFloatingToolbar();

  if (!activeJournal) return;

  const page = activeJournal.pages[currentPageIndex];

  if (!page.images) {
    page.images = [];
  }

  page.images.forEach(image => {

    const element = document.createElement("div");

    element.className = "floating-image";
    element.dataset.id = image.id;

    const img = document.createElement("img");

    img.src = image.src;
    img.draggable = false;

    element.appendChild(img);

    updateFloatingImage(element, image);

    const corners = [
      "top-left",
      "top-right",
      "bottom-left",
      "bottom-right"
    ];

    corners.forEach(corner => {

      const handle = document.createElement("span");

      handle.className = `resize-handle ${corner}`;

      handle.addEventListener("pointerdown", event => {

        event.stopPropagation();

        startImageResize(
          event,
          element,
          image,
          corner
        );
      });

      element.appendChild(handle);
    });

    element.addEventListener("pointerdown", event => {

      selectFloatingImage(image.id);

      startImageDrag(event, element, image);
    });

    if (image.behindText) {
  backgroundImageLayer.appendChild(element);
} else {
  imageLayer.appendChild(element);
}
  });
}


/* UPDATE POSITION AND SIZE */

function updateFloatingImage(element, image) {

  element.style.left = `${image.x}%`;
  element.style.top = `${image.y}px`;
  element.style.width = `${image.width}%`;

  element.style.transform =
    `rotate(${image.rotation || 0}deg)`;
}


/* SELECT IMAGE */



function selectFloatingImage(id) {

  selectedFloatingImage = id;

  journalPaper
    .querySelectorAll(".floating-image")
    .forEach(element => {

      element.classList.toggle(
        "selected",
        element.dataset.id === id
      );

    });

  updateFloatingToolbar();
}





/* DESELECT IMAGE */

document.addEventListener("pointerdown", event => {

  if (
    !event.target.closest(".floating-image") &&
    !event.target.closest("#floatingImageToolbar")
  ) {

    selectFloatingImage(null);

  }
});



/* DRAG IMAGE */

function startImageDrag(event, element, image) {

  event.preventDefault();

  const startX = event.clientX;
  const startY = event.clientY;

  const originalX = image.x;
  const originalY = image.y;

  const layerWidth = imageLayer.clientWidth;

  element.setPointerCapture(event.pointerId);

  function move(event) {

    const deltaX = event.clientX - startX;
    const deltaY = event.clientY - startY;

    const maxX = Math.max(0, 100 - image.width);

    const maxY = Math.max(
      0,
      imageLayer.clientHeight - element.offsetHeight
    );

    image.x = Math.max(
      0,
      Math.min(
        maxX,
        originalX + deltaX / layerWidth * 100
      )
    );

    image.y = Math.max(
      0,
      Math.min(maxY, originalY + deltaY)
    );

    updateFloatingImage(element, image);
  }

  function end() {

    element.removeEventListener("pointermove", move);
    element.removeEventListener("pointerup", end);
    element.removeEventListener("pointercancel", end);

    saveCurrentPage();
  }

  element.addEventListener("pointermove", move);
  element.addEventListener("pointerup", end);
  element.addEventListener("pointercancel", end);
}


/* RESIZE IMAGE */

function startImageResize(
  event,
  element,
  image,
  corner
) {

  event.preventDefault();

  const startX = event.clientX;

  const originalWidth = image.width;
  const originalX = image.x;
  const originalY = image.y;

  const layerWidth = imageLayer.clientWidth;

  const aspectRatio =
    element.offsetHeight / element.offsetWidth;

  const fromLeft = corner.includes("left");
  const fromTop = corner.includes("top");

  element.setPointerCapture(event.pointerId);

  function move(event) {

    const deltaX = event.clientX - startX;

    const change = deltaX / layerWidth * 100;

    let newWidth = originalWidth +
      (fromLeft ? -change : change);

    const maxWidth = fromLeft
      ? originalX + originalWidth
      : 100 - originalX;

    newWidth = Math.max(
      3,
      Math.min(maxWidth, newWidth)
    );

    const widthDifference =
      originalWidth - newWidth;

    image.width = newWidth;

    if (fromLeft) {
      image.x = originalX + widthDifference;
    }

    if (fromTop) {
      image.y = originalY +
        widthDifference / 100 *
        layerWidth * aspectRatio;
    }

    updateFloatingImage(element, image);
  }

  function end() {

    element.removeEventListener("pointermove", move);
    element.removeEventListener("pointerup", end);
    element.removeEventListener("pointercancel", end);

    saveCurrentPage();
  }

  element.addEventListener("pointermove", move);
  element.addEventListener("pointerup", end);
  element.addEventListener("pointercancel", end);
}

/* ========================================
   FLOATING IMAGE CONTROLS
   ======================================== */

const floatingImageToolbar =
  document.getElementById("floatingImageToolbar");

const imageRotation =
  document.getElementById("imageRotation");

const rotationValue =
  document.getElementById("rotationValue");

const resetRotation =
  document.getElementById("resetRotation");

const bringForward =
  document.getElementById("bringForward");

const sendBackward =
  document.getElementById("sendBackward");

const deleteFloatingImage =
  document.getElementById("deleteFloatingImage");


/* GET SELECTED IMAGE */

function getSelectedImage() {

  if (!activeJournal) return null;

  const page = activeJournal.pages[currentPageIndex];

  return (page.images || []).find(
    image => image.id === selectedFloatingImage
  ) || null;
}


/* UPDATE TOOLBAR */

function updateFloatingToolbar() {

  const image = getSelectedImage();

  floatingImageToolbar.hidden = !image;

  if (!image) return;

  imageRotation.value = image.rotation || 0;

  rotationValue.textContent =
    `${imageRotation.value}°`;
}


/* ROTATE IMAGE */

function rotateSelectedImage(angle) {

  const image = getSelectedImage();

  if (!image) return;

  image.rotation = Number(angle);

  const element = journalPaper.querySelector(
  `[data-id="${image.id}"]`
);

  if (element) {
    updateFloatingImage(element, image);
  }

  updateFloatingToolbar();

  saveCurrentPage();
}

imageRotation.addEventListener("input", () => {

  rotateSelectedImage(imageRotation.value);
});

resetRotation.addEventListener("click", () => {

  rotateSelectedImage(0);
});


/* BRING TO FRONT */

bringForward.addEventListener("click", () => {

  const image = getSelectedImage();

  if (!image) return;

  const images =
    activeJournal.pages[currentPageIndex].images;

  const index = images.indexOf(image);

  images.splice(index, 1);
  images.push(image);

  setImageEditMode(false);

renderFloatingImages();
  selectFloatingImage(image.id);

  saveCurrentPage();
});


/* SEND TO BACK */

sendBackward.addEventListener("click", () => {

  const image = getSelectedImage();

  if (!image) return;

  const images =
    activeJournal.pages[currentPageIndex].images;

  const index = images.indexOf(image);

  images.splice(index, 1);
  images.unshift(image);

  renderFloatingImages();
  selectFloatingImage(image.id);

  saveCurrentPage();
});


/* DELETE IMAGE */

deleteFloatingImage.addEventListener("click", () => {

  const image = getSelectedImage();

  if (!image) return;

  const page = activeJournal.pages[currentPageIndex];

  page.images = page.images.filter(
    item => item.id !== image.id
  );

  renderFloatingImages();

  selectFloatingImage(null);

  saveCurrentPage();
});

/* ========================================
   TEXT LAYER CONTROLS
   ======================================== */

const backgroundImageLayer =
  document.getElementById("backgroundImageLayer");

const behindText =
  document.getElementById("behindText");

const aboveText =
  document.getElementById("aboveText");

const imageEditMode =
  document.getElementById("imageEditMode");


function setImageEditMode(enabled) {

  journalPaper.classList.toggle(
    "editing-images",
    enabled
  );

  imageEditMode.classList.toggle(
    "active",
    enabled
  );

  imageEditMode.textContent = enabled
    ? "✓ Finish editing images"
    : "✧ Edit images";
}


imageEditMode.addEventListener("click", () => {

  const enabled =
    !journalPaper.classList.contains("editing-images");

  setImageEditMode(enabled);

  selectFloatingImage(null);
});


behindText.addEventListener("click", () => {

  const image = getSelectedImage();

  if (!image) return;

  image.behindText = true;

  setImageEditMode(false);

  renderFloatingImages();

  saveCurrentPage();
});


aboveText.addEventListener("click", () => {

  const image = getSelectedImage();

  if (!image) return;

  image.behindText = false;

  setImageEditMode(false);

  renderFloatingImages();

  selectFloatingImage(image.id);

  saveCurrentPage();
});

const THEMES = {
  "Antique parchment": {
    "paperColor": "#D1BFA5",
    "inkColor": "#4A2920",
    "patternColor": "#947566",
    "patternOpacity": 35,
    "paperStyle": "blank"
  },
  "Midnight": {
    "paperColor": "#232323",
    "inkColor": "#D1BFA5",
    "patternColor": "#947566",
    "patternOpacity": 45,
    "paperStyle": "blank"
  },
  "Crimson velvet": {
    "paperColor": "#3B0B10",
    "inkColor": "#E8D2B8",
    "patternColor": "#C59B87",
    "patternOpacity": 30,
    "paperStyle": "blank"
  },
  "Dark academia": {
    "paperColor": "#382824",
    "inkColor": "#D1BFA5",
    "patternColor": "#B89A7A",
    "patternOpacity": 35,
    "paperStyle": "blank"
  },
  "Withered rose": {
    "paperColor": "#C4A3A0",
    "inkColor": "#562C35",
    "patternColor": "#86535B",
    "patternOpacity": 30,
    "paperStyle": "blank"
  },
  "Forgotten forest": {
    "paperColor": "#29332B",
    "inkColor": "#D5D0B6",
    "patternColor": "#9AA184",
    "patternOpacity": 35,
    "paperStyle": "blank"
  },
  "Ivory lace": {
    "paperColor": "#EEE5D5",
    "inkColor": "#665044",
    "patternColor": "#B89A7A",
    "patternOpacity": 40,
    "paperStyle": "blank"
  },
  "Black ink": {
    "paperColor": "#151515",
    "inkColor": "#DADADA",
    "patternColor": "#909090",
    "patternOpacity": 30,
    "paperStyle": "blank"
  }
};
/* CUSTOM THEMES */

const CUSTOM_THEMES_KEY = scopedStorageKey("midnightArchives_customThemes_v1");

let customThemes = Object.create(null);

try {
  Object.assign(
    customThemes,
    JSON.parse(localStorage.getItem(CUSTOM_THEMES_KEY) || "{}")
  );
} catch (error) {
  console.error("Could not load custom themes", error);
}

function persistCustomThemes() {
  try {
    localStorage.setItem(
      CUSTOM_THEMES_KEY,
      JSON.stringify(customThemes)
    );
    return true;
  } catch (error) {
    showToast(
  "Theme not saved",
  "Your custom themes could not be saved.",
  "error"
);
    return false;
  }
}

function getAllThemes() {
  return { ...THEMES, ...customThemes };
}
const appearancePanel = document.getElementById("appearancePanel");
const appearanceToggle = document.getElementById("appearanceToggle");
const themeSelect = document.getElementById("themeSelect");
const defaultFont = document.getElementById("defaultFont");
const defaultSize = document.getElementById("defaultSize");
const appearanceFields = {paperColor, paperStyle, inkColor: defaultInkColor, patternColor, patternOpacity, defaultFont, defaultSize};
const saveCustomThemeButton =
  document.getElementById("saveCustomTheme");

function refreshThemeOptions(selected = "Custom") {

  themeSelect.innerHTML = "";

  themeSelect.add(new Option("Custom", "Custom"));

  const presets = document.createElement("optgroup");
  presets.label = "Preset themes";

  for (const name of Object.keys(THEMES)) {
    presets.appendChild(new Option(name, name));
  }

  themeSelect.appendChild(presets);

  if (Object.keys(customThemes).length > 0) {

    const personal = document.createElement("optgroup");
    personal.label = "My themes";

    for (const name of Object.keys(customThemes)) {
      personal.appendChild(new Option(name, name));
    }

    themeSelect.appendChild(personal);
  }

  themeSelect.value = selected;

  if (themeSelect.selectedIndex === -1) {
    themeSelect.value = "Custom";
  }

}

refreshThemeOptions();
/* CUSTOM THEME PICKER */

const themePicker = document.getElementById("themePicker");
const themePickerButton = document.getElementById("themePickerButton");
const themePickerMenu = document.getElementById("themePickerMenu");
const themePickerName = document.getElementById("themePickerName");
const themePickerSwatches = document.getElementById("themePickerSwatches");

function renderThemeSwatches(container, theme) {

  container.innerHTML = "";

  if (!theme) return;

  for (const color of [
    theme.paperColor,
    theme.inkColor,
    theme.patternColor
  ]) {

    const swatch = document.createElement("span");

    swatch.className = "theme-swatch";
    swatch.style.backgroundColor = color;

    container.appendChild(swatch);
  }
}

function syncThemePicker() {

  const name = themeSelect.value || "Custom";

  themePickerName.textContent = name;
  themePickerButton.title = name;

  renderThemeSwatches(
    themePickerSwatches,
    getAllThemes()[name]
  );

}

function createThemeOption(name, theme) {

  const button = document.createElement("button");

  button.type = "button";
  button.className = "theme-option";

  if (themeSelect.value === name) {
    button.classList.add("selected");
  }

  const swatches = document.createElement("span");

  swatches.className = "theme-swatches";

  renderThemeSwatches(swatches, theme);

  const label = document.createElement("span");

  label.className = "theme-option-name";
  label.textContent = name;

  button.append(swatches, label);

  if (themeSelect.value === name) {
    const check = document.createElement("span");
    check.textContent = "✓";
    button.appendChild(check);
  }

  button.addEventListener("click", () => {

    themeSelect.value = name;

    themeSelect.dispatchEvent(
      new Event("change", { bubbles: true })
    );

    syncThemePicker();
    closeThemePicker();
    themePickerButton.focus();
  });

  if (Object.hasOwn(customThemes, name)) {

  const row = document.createElement("div");

  row.className = "theme-option-row";

  if (themeSelect.value === name) {
    row.classList.add("selected");
  }

  const deleteButton = document.createElement("button");

  deleteButton.type = "button";
  deleteButton.className = "theme-delete-icon";
  deleteButton.title = "Delete theme";
  deleteButton.setAttribute("aria-label", `Delete ${name}`);

  deleteButton.innerHTML = `
    <svg viewBox="0 0 24 24"
         fill="none"
         stroke="currentColor"
         stroke-width="1.5"
         stroke-linecap="round"
         stroke-linejoin="round">
      <path d="M3 6h18"/>
      <path d="M8 6V4h8v2"/>
      <path d="M5 6l1 14h12l1-14"/>
      <path d="M10 10v6"/>
      <path d="M14 10v6"/>
    </svg>
  `;
deleteButton.addEventListener("click", event => {
  event.stopPropagation();
  openDeleteThemeDialog(name);
});
  row.append(button, deleteButton);

  themePickerMenu.appendChild(row);

} else {

  themePickerMenu.appendChild(button);

}
}

function createThemeGroup(title) {

  const heading = document.createElement("div");

  heading.className = "theme-group-title";
  heading.textContent = title;

  themePickerMenu.appendChild(heading);
}

function renderThemePickerMenu() {

  themePickerMenu.innerHTML = "";

  createThemeOption("Custom", null);

  createThemeGroup("✦ Preset themes");

  for (const [name, theme] of Object.entries(THEMES)) {
    createThemeOption(name, theme);
  }

  createThemeGroup("✦ My themes");

  if (Object.keys(customThemes).length === 0) {

    const empty = document.createElement("div");

    empty.className = "theme-empty";
    empty.textContent = "No custom themes yet.";

    themePickerMenu.appendChild(empty);

  } else {

    for (const [name, theme] of Object.entries(customThemes)) {
      createThemeOption(name, theme);
    }
  }
}

function openThemePicker() {

  renderThemePickerMenu();

  themePickerMenu.hidden = false;

  themePickerButton.setAttribute("aria-expanded", "true");

  const rect = themePickerButton.getBoundingClientRect();

  const spaceBelow = window.innerHeight - rect.bottom - 12;
  const spaceAbove = rect.top - 12;

  const openAbove = spaceBelow < 200 && spaceAbove > spaceBelow;

  themePickerMenu.style.maxHeight =
    Math.max(60, Math.min(340, openAbove ? spaceAbove : spaceBelow)) + "px";

  const left = Math.max(
    8,
    Math.min(
      rect.left,
      window.innerWidth - themePickerMenu.offsetWidth - 8
    )
  );

  const top = openAbove
    ? Math.max(8, rect.top - themePickerMenu.offsetHeight - 6)
    : rect.bottom + 6;

  themePickerMenu.style.left = left + "px";
  themePickerMenu.style.top = top + "px";
}

function closeThemePicker() {

  themePickerMenu.hidden = true;

  themePickerButton.setAttribute("aria-expanded", "false");
}

themePickerButton.addEventListener("click", () => {

  if (themePickerMenu.hidden) {
    openThemePicker();
  } else {
    closeThemePicker();
  }
});

document.addEventListener("pointerdown", event => {

  if (!themePicker.contains(event.target)) {
    closeThemePicker();
  }
});

document.addEventListener("keydown", event => {

  if (event.key === "Escape" && !themePickerMenu.hidden) {
    closeThemePicker();
  }
});

window.addEventListener("resize", closeThemePicker);

appearancePanel.addEventListener("scroll", closeThemePicker);

syncThemePicker();
/* SAVE CUSTOM THEME DIALOG */

const saveThemeDialog = document.getElementById("saveThemeDialog");
const saveThemeForm = document.getElementById("saveThemeForm");
const saveThemePreview = document.getElementById("saveThemePreview");
const customThemeName = document.getElementById("customThemeName");
const themeNameError = document.getElementById("themeNameError");
const cancelSaveTheme = document.getElementById("cancelSaveTheme");

let pendingCustomTheme = null;

saveCustomThemeButton.addEventListener("click", () => {

  if (!activeJournal) return;

  pendingCustomTheme = {
    paperColor: paperColor.value,
    inkColor: defaultInkColor.value,
    patternColor: patternColor.value,
    patternOpacity: Number(patternOpacity.value)
  };

  customThemeName.value = "";
  themeNameError.hidden = true;

  renderThemeSwatches(
    saveThemePreview,
    pendingCustomTheme
  );

  closeThemePicker();

  saveThemeDialog.showModal();

  customThemeName.focus();

});

cancelSaveTheme.addEventListener("click", () => {

  saveThemeDialog.close();

});

customThemeName.addEventListener("input", () => {

  themeNameError.hidden = true;

});

saveThemeDialog.addEventListener("close", () => {

  pendingCustomTheme = null;

});

saveThemeForm.addEventListener("submit", event => {

  event.preventDefault();

  if (!pendingCustomTheme) return;

  const name = customThemeName.value.trim();

  if (!name) {

    themeNameError.textContent =
      "Please enter a theme name.";

    themeNameError.hidden = false;

    return;
  }

  const exists = ["Custom", ...Object.keys(getAllThemes())]
    .some(item => item.toLowerCase() === name.toLowerCase());

  if (exists) {

    themeNameError.textContent =
      "A theme with this name already exists.";

    themeNameError.hidden = false;

    return;
  }

  customThemes[name] = { ...pendingCustomTheme };

  if (!persistCustomThemes()) {

    delete customThemes[name];

    return;
  }

  refreshThemeOptions(name);
  syncThemePicker();

  saveThemeDialog.close();

});
function setAppearanceOpen(open) {
  appearancePanel.hidden = !open;
  appearanceToggle.setAttribute("aria-expanded", String(open));

  if (!open) {
    closeThemePicker();
  }
}
appearanceToggle.addEventListener("click", () => setAppearanceOpen(appearancePanel.hidden));
document.getElementById("appearanceClose").addEventListener("click", () => setAppearanceOpen(false));
document.addEventListener("keydown", e => { if(e.key === "Escape") setAppearanceOpen(false); });
document.addEventListener("pointerdown", e => { if (!e.target.closest(".appearance-wrap")) setAppearanceOpen(false); });
function syncAppearance() {
  const defaults = {...THEMES["Antique parchment"], defaultFont:"Cormorant Garamond", defaultSize:20};
  for (const [key, field] of Object.entries(appearanceFields)) field.value = activeJournal[key] ?? defaults[key];
themeSelect.value = Object.keys(getAllThemes()).find(name =>
  ["paperColor", "inkColor", "patternColor", "patternOpacity"].every(key =>
    String(activeJournal[key] ?? defaults[key]) ===
    String(getAllThemes()[name][key])
  )
) || "Custom";
  syncThemePicker();

}
function applyAppearance() {
  if (!activeJournal) return;
  journalPaper.style.backgroundColor = paperColor.value;
  journalPaper.dataset.style = paperStyle.value;
  journalPaper.style.color = defaultInkColor.value;
  for (const element of [pageContent,pageTitle,pageDate,paperPageNumber]) element.style.color = defaultInkColor.value;
  pageContent.style.fontFamily = defaultFont.value;
  pageContent.style.fontSize = defaultSize.value + "px";
  const hex = patternColor.value;
  const rgb = [1,3,5].map(i => parseInt(hex.slice(i,i+2),16));
  journalPaper.style.setProperty("--pattern-color", `rgba(${rgb.join(",")},${Number(patternOpacity.value)/100})`);
  journalPaper.style.setProperty("--line-height", `${Number(defaultSize.value)*1.8}px`);
  
  updateToolbar();
}
for (const [key,field] of Object.entries(appearanceFields)) {
  field.addEventListener("input", () => {
    if (!activeJournal) return;
    activeJournal[key] = ["patternOpacity","defaultSize"].includes(key) ? Number(field.value) : field.value;
   if (["paperColor","inkColor","patternColor","patternOpacity"].includes(key)) {
  themeSelect.value = "Custom";
  syncThemePicker();
}
    applyAppearance();
    persistJournals();
  });
}
themeSelect.addEventListener("change", () => {
  const theme = getAllThemes()[themeSelect.value];

  if (!activeJournal || !theme) return;

  const {paperStyle: ignored, ...colors} = theme;

  Object.assign(activeJournal, colors);

  syncAppearance();
  applyAppearance();
  persistJournals();
});


/* INDEXEDDB — LOCAL AUTOSAVE */
/* MULTIPLE TAB WARNING */

if ("BroadcastChannel" in window) {

  const archiveChannel =
    new BroadcastChannel(storageScope.channelName);

  archiveChannel.onmessage = event => {

    if (event.data === "archive-opened") {
      archiveChannel.postMessage("archive-active");
    }

    if (event.data === "archive-active") {
      showToast(
        "Another archive is open",
        "Avoid editing your journals in multiple tabs at the same time.",
        "error"
      );
    }

  };

  archiveChannel.postMessage("archive-opened");

}
let database = null;
let pendingWrites = 0;
let libraryTransitionPending = false;
let sessionChangePending = false;
let backupImportPending = false;
let saveFailed = false;
const storageStatus = document.createElement("p");
storageStatus.setAttribute("role", "status");
storageStatus.style.cssText = `
  text-align: center;
  font-size: 14px;
  color: var(--ui-muted);
  margin: 12px 0;
`;
document.getElementById("app").append(storageStatus);
function persistJournals() {
  if (!database) {
    saveFailed = true;
    storageStatus.textContent =
      "Storage unavailable — your changes are not saved.";
    return;
  }
  pendingWrites++;
  storageStatus.textContent = "Saving…";
  try {
    const tx = database.transaction("library", "readwrite");
    tx.objectStore("library").put(journals, "journals");
    tx.oncomplete = () => {
      pendingWrites--;
      if (!pendingWrites) {
        saveFailed = false;
        storageStatus.textContent = "Saved locally ✦";
      }
    };
    tx.onabort = () => {
      pendingWrites--;
      saveFailed = true;
      storageStatus.textContent = "Save failed — keep this page open.";
    };
  } catch (error) {
    pendingWrites--;
    saveFailed = true;
    storageStatus.textContent = "Save failed — keep this page open.";
    console.error(error);
  }
}

/* ========================================
   SAFE LIBRARY TRANSITION
   ======================================== */

async function waitForPendingWrites(timeout = 10000) {

  const startedAt = Date.now();

  while (pendingWrites > 0) {

    if (Date.now() - startedAt >= timeout) {
      return false;
    }

    await new Promise(resolve =>
      setTimeout(resolve, 100)
    );

  }

  return Boolean(database) && !saveFailed;

}

async function prepareLibraryTransition() {

  if (!libraryReady || !database || activeJournal || backupImportPending || libraryTransitionPending) {
    return false;
  }

  if (document.querySelector("dialog[open]")) {
    return false;
  }

  libraryTransitionPending = true;
  app.inert = true;

  const saved = await waitForPendingWrites();

  if (!saved) {

    cancelLibraryTransition();

    showToast(
      "Library not saved",
      "Please save your changes before switching accounts.",
      "error"
    );

    return false;

  }

  return true;

}


function cancelLibraryTransition() {

  if (sessionChangePending) return;

  libraryTransitionPending = false;
  app.inert = false;

}


window.addEventListener("beforeunload", event => {
  if (pendingWrites || saveFailed || backupImportPending) { event.preventDefault(); event.returnValue = ""; }
});
newJournalButton.disabled = true;
let libraryReady = false;
storageStatus.textContent = "Loading library…";
try {
  const request = indexedDB.open(storageScope.databaseName, 1);
  request.onupgradeneeded = () => request.result.createObjectStore("library");
  request.onerror = request.onblocked = () => {
    storageStatus.textContent = "Local storage unavailable. Try reopening this page.";
  };
  request.onsuccess = () => {
    const db = request.result;
    const tx = db.transaction("library", "readonly");
    const read = tx.objectStore("library").get("journals");
    tx.oncomplete = () => {
      if (read.result !== undefined && !Array.isArray(read.result)) {
        storageStatus.textContent = "Library could not be read.";
        db.close(); return;
      }
      journals.push(...(read.result || []));
      database = db;
      libraryReady = true;
      renderJournals();
      newJournalButton.disabled = false;
      storageStatus.textContent = "Local storage ready ✦";
    };
    tx.onabort = () => { db.close(); storageStatus.textContent = "Library could not be loaded."; };
    db.onversionchange = () => { db.close(); database = null; saveFailed = true; storageStatus.textContent = "Storage disconnected — reload after closing other tabs."; };
  };
} catch (error) {
  storageStatus.textContent = "Local storage unavailable in this browser.";
}

/* BACKUP & RESTORE — version 1 */
const backupBar = document.createElement('div');
backupBar.style.cssText = 'display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin:16px 0';
const exportLibraryButton = document.createElement('button');
const importBackupButton = document.createElement('button');
for (const [button,label] of [[exportLibraryButton,'↓ Export library'],[importBackupButton,'↑ Import backup']]) {
  button.type='button'; button.textContent=label;
  button.style.cssText = `
  background: var(--ui-surface);
  color: var(--ui-text);
  border: 1px solid var(--ui-border);
  border-radius: 5px;
  padding: 8px 14px;
  font: inherit;
  cursor: pointer;
`;
  backupBar.append(button);
}
library.insertBefore(backupBar,journalList);
const backupInput=document.createElement('input');
backupInput.type='file'; backupInput.accept='.json,application/json'; backupInput.hidden=true;
backupBar.append(backupInput);
function downloadBackup(items,kind) {
  if (!database) {
  showToast(
    "Library unavailable",
    "Wait until the library is loaded.",
    "error"
  );
  return;
}
  const backupData = {
  format: "MidnightArchives",
  version: 1,
  kind,
  exportedAt: new Date().toISOString(),
  journals: items
};

if (kind === "library") {
  backupData.customThemes = customThemes;
}

const blob = new Blob(
  [JSON.stringify(backupData)],
  { type: "application/json" }
);
  const url=URL.createObjectURL(blob), a=document.createElement('a');
  a.href=url; a.download=`MidnightArchives-${kind}-${getToday()}.json`;
  document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),60000);
  showToast(
  "Backup prepared",
  kind === "library"
    ? "Your library backup is ready. Download started."
    : "Your journal backup is ready. Download started."
);
}
exportLibraryButton.onclick=()=>downloadBackup(journals,'library');
importBackupButton.onclick=()=>{if(database&&!activeJournal) backupInput.click();};
/* IMPORT CONFLICT DIALOG */

const conflictDialog =
  document.getElementById("importConflictDialog");

function askConflict(existing, incoming) {

  return new Promise(resolve => {

    document.getElementById("existingConflictCover").src =
      existing.cover;

    document.getElementById("incomingConflictCover").src =
      incoming.cover;

    document.getElementById("existingConflictName").textContent =
      existing.name;

    document.getElementById("incomingConflictName").textContent =
      incoming.name;

    function pageCount(journal) {

      const count = journal.pages.length;

      return `${count} ${count === 1 ? "page" : "pages"}`;

    }

    document.getElementById("existingConflictPages").textContent =
      pageCount(existing);

    document.getElementById("incomingConflictPages").textContent =
      pageCount(incoming);

    conflictDialog.querySelectorAll("[data-conflict]")
      .forEach(button => {

        button.onclick = () => {

          conflictDialog.close(button.dataset.conflict);

        };

      });

    conflictDialog.returnValue = "skip";

    conflictDialog.addEventListener("close", () => {

      resolve(conflictDialog.returnValue);

    }, { once: true });

    conflictDialog.showModal();

    conflictDialog
      .querySelector('[data-conflict="skip"]')
      .focus();

  });

}
const isText=v=>typeof v==='string';
const isImage=v=>isText(v)&&/^data:image\/(png|jpeg|jpg|gif|webp|avif|bmp|x-icon|vnd.microsoft.icon);base64,[a-z0-9+/=\s]+$/i.test(v);
function validateBackup(data){
 if(data?.format!=='MidnightArchives'||data.version!==1||!Array.isArray(data.journals)) throw Error('Unsupported backup format.');
 const ids=new Set();
 return data.journals.map(j=>{
  if(!j||!isText(j.id)||!j.id||ids.has(j.id)||!isText(j.name)||!isImage(j.cover)||!Array.isArray(j.pages)) throw Error('Invalid journal or unsupported image format.');
  ids.add(j.id);
  const clean={id:j.id,name:j.name,cover:j.cover,createdAt:isText(j.createdAt)?j.createdAt:new Date().toISOString(),...THEMES['Antique parchment'],defaultFont:'Cormorant Garamond',defaultSize:20,pages:[]};
  for(const k of ['paperColor','inkColor','patternColor']) if(/^#[0-9a-f]{6}$/i.test(j[k])) clean[k]=j[k];
  if(['blank','lined','grid','dotted'].includes(j.paperStyle)) clean.paperStyle=j.paperStyle;
  if(Number.isFinite(j.patternOpacity)) clean.patternOpacity=Math.max(0,Math.min(100,j.patternOpacity));
  if([...defaultFont.options].some(o=>o.value===j.defaultFont)) clean.defaultFont=j.defaultFont;
  if([...defaultSize.options].some(o=>Number(o.value)===j.defaultSize)) clean.defaultSize=j.defaultSize;
   /* RESTORE JOURNAL PIN */

if (typeof j.pin === "string" && /^[0-9]{4}$/.test(j.pin)) {
  clean.pin = j.pin;
}
  clean.pages=j.pages.map(p=>{
   if(!p||!isText(p.title)||!isText(p.date)||!isText(p.content)||!Array.isArray(p.images||[])) throw Error('Invalid page.');
   // Parse inertly, then retain only the editor's supported markup and styles.
   const template=document.createElement('template'); template.innerHTML=p.content;
   const tags=new Set(['P','BR','STRONG','B','EM','I','U','S','STRIKE','DEL','SPAN','UL','OL','LI','BLOCKQUOTE','H1','H2','H3','H4','H5','H6','PRE','CODE','HR','DIV']);
   for(const el of [...template.content.querySelectorAll('*')]){
    if(!tags.has(el.tagName)){el.remove();continue;}
    const style=el.style, safe={};
    for(const key of ['color','fontFamily','fontSize','textAlign','fontWeight','fontStyle','textDecoration']) if(style[key]&&!/url\s*\(|var\s*\(|expression\s*\(/i.test(style[key])) safe[key]=style[key];
    const start=el.tagName==='OL'?el.getAttribute('start'):null;
    for(const attr of [...el.attributes]) el.removeAttribute(attr.name);
    Object.assign(el.style,safe); if(start&&/^\d+$/.test(start)) el.setAttribute('start',start);
   }
   return {id:crypto.randomUUID(),title:p.title,date:p.date,content:template.innerHTML,images:(p.images||[]).map(im=>{
    if(!im||!isImage(im.src)||![im.x,im.y,im.width,im.rotation??0].every(Number.isFinite)) throw Error('Invalid floating image.');
    return {id:crypto.randomUUID(),src:im.src,x:im.x,y:im.y,width:im.width,rotation:im.rotation??0,behindText:im.behindText===true};
   })};
  }); return clean;
 });
}
/* RESTORE CUSTOM THEMES */

function restoreCustomThemes(incomingThemes) {

  if (!incomingThemes ||
      typeof incomingThemes !== "object" ||
      Array.isArray(incomingThemes)) {
    return 0;
  }

  const previousThemes = Object.assign(
    Object.create(null),
    customThemes
  );

  let imported = 0;

  const keys = [
    "paperColor",
    "inkColor",
    "patternColor",
    "patternOpacity"
  ];

  for (const [rawName, theme] of Object.entries(incomingThemes)) {

    const name = rawName.trim();

    if (!name || name.length > 40) continue;

    if (!theme || typeof theme !== "object") continue;

    const validColors = [
      theme.paperColor,
      theme.inkColor,
      theme.patternColor
    ].every(color =>
      typeof color === "string" &&
      /^#[0-9a-f]{6}$/i.test(color)
    );

    const opacity = Number(theme.patternOpacity);

    if (!validColors ||
        !Number.isFinite(opacity) ||
        opacity < 0 ||
        opacity > 100) continue;

    const cleanTheme = {
      paperColor: theme.paperColor,
      inkColor: theme.inkColor,
      patternColor: theme.patternColor,
      patternOpacity: opacity
    };

    const allThemes = getAllThemes();

    const existingName = Object.keys(allThemes).find(
      item => item.toLowerCase() === name.toLowerCase()
    );

    if (existingName &&
        keys.every(key =>
          String(allThemes[existingName][key]).toLowerCase() ===
          String(cleanTheme[key]).toLowerCase()
        )) {
      continue;
    }

    let finalName = name;
    let counter = 2;

    const usedNames = ["Custom", ...Object.keys(allThemes)]
      .map(item => item.toLowerCase());

    if (usedNames.includes(finalName.toLowerCase())) {

      finalName = `${name} (Copy)`;

      while (usedNames.includes(finalName.toLowerCase())) {
        finalName = `${name} (Copy ${counter++})`;
      }

    }

    customThemes[finalName] = cleanTheme;

    imported++;

  }

  if (imported > 0) {

    if (!persistCustomThemes()) {
      customThemes = previousThemes;
      throw Error("Could not restore custom themes.");
    }

    refreshThemeOptions();
    syncThemePicker();

  }

  return imported;

}
backupInput.onchange=async()=>{
 const file=backupInput.files[0]; backupInput.value=''; if(!file||!database||activeJournal||libraryTransitionPending||backupImportPending)return;
 backupImportPending=true;
 importBackupButton.disabled=true;
 try{
  const backupData = JSON.parse(await file.text());

const incoming = validateBackup(backupData);
  if(activeJournal||!database) throw Error('Return to the library before importing.');
  const next=structuredClone(journals); let imported=0;
  for(const j of incoming){
   const index=next.findIndex(old=>old.id===j.id);
   if(index<0){next.push(j);imported++;continue;}
  const decision = await askConflict(next[index], j);
   if(decision==='replace'){next[index]=j;imported++;}
   else if(decision==='copy'){j.id=crypto.randomUUID();j.name+=' (Copy)';next.push(j);imported++;}
  }
  if(!database||activeJournal)throw Error('Library unavailable.');
  if(imported){
   await new Promise((resolve,reject)=>{const tx=database.transaction('library','readwrite');tx.objectStore('library').put(next,'journals');tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error||Error('Save failed'));});
   journals.splice(0,journals.length,...next);renderJournals();storageStatus.textContent='Saved locally ✦';
  }
  const importedThemes = restoreCustomThemes(
  backupData.customThemes
);

showToast(
  "Import successful",
  `${imported} journal(s) imported.\n` +
  `${importedThemes} custom theme(s) imported.`
);
} catch (error) {

  showToast(
    "Import failed",
    error.message,
    "error"
  );

}
 finally{backupImportPending=false;importBackupButton.disabled=false;}
};
/* DELETE CUSTOM THEME DIALOG */

const deleteThemeDialog =
  document.getElementById("deleteThemeDialog");

const deleteThemePreview =
  document.getElementById("deleteThemePreview");

const deleteThemeName =
  document.getElementById("deleteThemeName");

const deleteThemeError =
  document.getElementById("deleteThemeError");

const cancelDeleteTheme =
  document.getElementById("cancelDeleteTheme");

const confirmDeleteTheme =
  document.getElementById("confirmDeleteTheme");

let pendingDeleteTheme = null;

function openDeleteThemeDialog(name) {

  if (!Object.hasOwn(customThemes, name)) return;

  pendingDeleteTheme = name;

  deleteThemeName.textContent = name;
  deleteThemeError.hidden = true;

  renderThemeSwatches(
    deleteThemePreview,
    customThemes[name]
  );

  closeThemePicker();

  deleteThemeDialog.showModal();

  cancelDeleteTheme.focus();

}

cancelDeleteTheme.addEventListener("click", () => {

  deleteThemeDialog.close();

});

deleteThemeDialog.addEventListener("close", () => {

  pendingDeleteTheme = null;

});

confirmDeleteTheme.addEventListener("click", () => {

  const name = pendingDeleteTheme;

  if (!name || !Object.hasOwn(customThemes, name)) return;

  const previousTheme = customThemes[name];
  const selectedTheme = themeSelect.value;

  delete customThemes[name];

  if (!persistCustomThemes()) {

    customThemes[name] = previousTheme;

    deleteThemeError.textContent =
      "Could not delete this theme.";

    deleteThemeError.hidden = false;

    return;
  }

  refreshThemeOptions(
    selectedTheme === name ? "Custom" : selectedTheme
  );

  syncThemePicker();

  deleteThemeDialog.close();

  themePickerButton.focus();

});
/* MIDNIGHT NOTIFICATION SYSTEM */

function showToast(title, message, type = "success") {

  const container = document.getElementById("toastContainer");

  const openDialog = document.querySelector("dialog:modal");

  if (openDialog) {
    openDialog.appendChild(container);
  } else {
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");

  toast.className = `midnight-toast ${type}`;

  toast.innerHTML = `
    <div class="toast-header">

      <span class="toast-symbol"></span>

      <span class="toast-title"></span>

      <button type="button"
              class="toast-close"
              aria-label="Close notification">
        ×
      </button>

    </div>

    <p class="toast-message"></p>

    <div class="toast-progress"></div>
  `;

  toast.querySelector(".toast-symbol").textContent =
    type === "error" ? "!" : "✧";

  toast.querySelector(".toast-title").textContent = title;

  toast.querySelector(".toast-message").textContent = message;

  container.appendChild(toast);

  const timer = setTimeout(() => {
    toast.remove();
  }, 5000);

  toast.querySelector(".toast-close").onclick = () => {

    clearTimeout(timer);
    toast.remove();

  };

}
/* SEALED MEMORIES — PIN SYSTEM */

const journalPinDialog =
  document.getElementById("journalPinDialog");

const journalPinForm =
  document.getElementById("journalPinForm");

const journalPinTitle =
  document.getElementById("journalPinTitle");

const journalPinSubtitle =
  document.getElementById("journalPinSubtitle");

const journalPinError =
  document.getElementById("journalPinError");

const confirmJournalPin =
  document.getElementById("confirmJournalPin");

const cancelJournalPin =
  document.getElementById("cancelJournalPin");

const pinKeypad =
  document.getElementById("pinKeypad");

const pinDots =
  document.querySelectorAll("#pinDisplay .pin-dot");

let enteredPin = "";
let pinMode = "unlock";
let pendingPinJournal = null;
let newJournalPin = "";


/* UPDATE PIN DISPLAY */

function updatePinDisplay() {

  pinDots.forEach((dot, index) => {

    dot.classList.toggle(
      "filled",
      index < enteredPin.length
    );

    dot.classList.toggle(
      "current",
      index === enteredPin.length
    );

  });

  confirmJournalPin.disabled =
    enteredPin.length !== 4;

}


/* HANDLE PIN INPUT */

function handlePinInput(value) {

  journalPinError.hidden = true;

  if (value === "clear") {

    enteredPin = "";

  } else if (value === "backspace") {

    enteredPin = enteredPin.slice(0, -1);

  } else if (
    /^[0-9]$/.test(value) &&
    enteredPin.length < 4
  ) {

    enteredPin += value;

  }

  updatePinDisplay();

}


/* ON-SCREEN KEYPAD */

pinKeypad.addEventListener("click", event => {

  const button = event.target.closest("[data-pin]");

  if (!button) return;

  handlePinInput(button.dataset.pin);

});


/* PHYSICAL KEYBOARD */

journalPinDialog.addEventListener("keydown", event => {

  if (event.ctrlKey || event.altKey || event.metaKey) {
    return;
  }

  if (/^[0-9]$/.test(event.key)) {

    event.preventDefault();
    handlePinInput(event.key);

  } else if (event.key === "Backspace") {

    event.preventDefault();
    handlePinInput("backspace");

  } else if (event.key === "Delete") {

    event.preventDefault();
    handlePinInput("clear");

  } else if (
    event.key === "Enter" &&
    enteredPin.length === 4
  ) {

    event.preventDefault();
    journalPinForm.requestSubmit();

  }

});


/* CANCEL AND RESET */

cancelJournalPin.addEventListener("click", () => {

  journalPinDialog.close();

});

journalPinDialog.addEventListener("close", () => {

  enteredPin = "";
  newJournalPin = "";
  pendingPinJournal = null;
  journalPinError.hidden = true;

  updatePinDisplay();

});


/* JOURNAL PIN SUBMIT HANDLER */

journalPinForm.addEventListener("submit", event => {

  event.preventDefault();

  if (enteredPin.length !== 4) return;
  if (!pendingPinJournal) return;
/* UNLOCK JOURNAL */

if (pinMode === "unlock") {

  if (enteredPin !== pendingPinJournal.pin) {

    enteredPin = "";

    journalPinError.textContent =
      "Incorrect PIN. Please try again.";

    journalPinError.hidden = false;

    updatePinDisplay();

    return;

  }

  const journalId = pendingPinJournal.id;

  journalPinDialog.close();

  loadJournal(journalId);

  return;

}
/* CHANGE PIN — VERIFY CURRENT PIN */

if (pinMode === "change") {

  if (enteredPin !== pendingPinJournal.pin) {

    enteredPin = "";

    journalPinError.textContent =
      "Incorrect PIN. Please try again.";

    journalPinError.hidden = false;

    updatePinDisplay();

    return;

  }

  enteredPin = "";
  pinMode = "create";

  journalPinTitle.textContent =
    "Choose a new PIN";

  journalPinSubtitle.textContent =
    "Enter your new four-digit PIN.";

  confirmJournalPin.textContent =
    "Continue";

  journalPinError.hidden = true;

  updatePinDisplay();

  return;

}
  /* REMOVE JOURNAL PIN */

if (pinMode === "remove") {

  if (enteredPin !== pendingPinJournal.pin) {

    enteredPin = "";

    journalPinError.textContent =
      "Incorrect PIN. Please try again.";

    journalPinError.hidden = false;

    updatePinDisplay();

    return;

  }

  delete pendingPinJournal.pin;

  persistJournals();
  renderJournals();

  journalPinDialog.close();

  showToast(
    "Memories unsealed",
    "Your journal PIN has been removed."
  );

  return;

}
  /* STEP 1 — CHOOSE PIN */

  if (pinMode === "create") {

    newJournalPin = enteredPin;
    enteredPin = "";

    pinMode = "confirm-create";

    journalPinTitle.textContent =
      "Confirm your PIN";

    journalPinSubtitle.textContent =
      "Enter your four-digit PIN again.";

    confirmJournalPin.textContent =
      "Seal journal";

    journalPinError.hidden = true;

    updatePinDisplay();

    return;

  }


  /* STEP 2 — CONFIRM PIN */

  if (pinMode === "confirm-create") {

    if (enteredPin !== newJournalPin) {

      enteredPin = "";

      journalPinError.textContent =
        "The PINs do not match. Try again.";

      journalPinError.hidden = false;

      updatePinDisplay();

      return;

    }

    pendingPinJournal.pin = newJournalPin;

    persistJournals();
    renderJournals();

    journalPinDialog.close();

    showToast(
      "Memories sealed",
      "Your journal PIN has been set."
    );

  }

});

updatePinDisplay();
/* OPEN JOURNAL PIN DIALOG */

function openJournalPinDialog(journal, mode) {

  pendingPinJournal = journal;
  pinMode = mode;
  enteredPin = "";
  newJournalPin = "";

  journalPinError.hidden = true;

  const settings = {

    create: {
      title: "Seal your memories",
      subtitle: "Choose a four-digit PIN for this journal.",
      button: "Continue"
    },

    unlock: {
      title: "Sealed memories",
      subtitle: "Enter your PIN to open this journal.",
      button: "Unlock"
    },

    change: {
      title: "Change your PIN",
      subtitle: "Enter your current PIN.",
      button: "Continue"
    },

    remove: {
      title: "Unseal your memories",
      subtitle: "Enter your current PIN to remove the lock.",
      button: "Remove PIN"
    }

  };

  const config = settings[mode];

  journalPinTitle.textContent = config.title;
  journalPinSubtitle.textContent = config.subtitle;
  confirmJournalPin.textContent = config.button;

  updatePinDisplay();

  journalPinDialog.showModal();

}
/* ========================================
   APPLICATION APPEARANCE
   ======================================== */

const UI_THEME_KEY = scopedStorageKey("midnightArchives_uiTheme_v1");

const uiThemeButtons =
  document.querySelectorAll("[data-ui-mode]");

const uiSystemPreference =
  window.matchMedia("(prefers-color-scheme: dark)");

let uiMode = "dark";

/* RESTORE SAVED PREFERENCE */

try {
  const savedMode = localStorage.getItem(UI_THEME_KEY);

  if (["light", "dark", "system"].includes(savedMode)) {
    uiMode = savedMode;
  }
} catch (error) {
  console.warn("Theme preference unavailable.", error);
}

/* APPLY APPLICATION THEME */

function applyUITheme() {

  const resolvedTheme =
    uiMode === "system"
      ? (uiSystemPreference.matches ? "dark" : "light")
      : uiMode;

  document.documentElement.dataset.uiTheme =
    resolvedTheme;

  uiThemeButtons.forEach(button => {

    button.setAttribute(
      "aria-pressed",
      String(button.dataset.uiMode === uiMode)
    );

  });

}

/* CHANGE APPLICATION THEME */

uiThemeButtons.forEach(button => {

  button.addEventListener("click", () => {

    uiMode = button.dataset.uiMode;

    applyUITheme();

    try {
      localStorage.setItem(UI_THEME_KEY, uiMode);
    } catch (error) {
      console.warn("Theme preference could not be saved.", error);
    }

  });

});

/* FOLLOW SYSTEM APPEARANCE */

uiSystemPreference.addEventListener("change", () => {

  if (uiMode === "system") {
    applyUITheme();
  }

});

/* INITIALIZE APPLICATION THEME */

applyUITheme();

/* PROGRESSIVE WEB APP — REGISTRATION */

if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      const registration =
        await navigator.serviceWorker.register("./sw.js");

      console.log(
        "✧ Midnight Archives — Service Worker registered",
        registration.scope
      );

    } catch (error) {
      console.warn(
        "Service Worker registration failed:",
        error
      );
    }
  });
}

/* ========================================
   INITIALIZE AUTHENTICATION
   ======================================== */


/* AUTH SESSION MONITOR */

function monitorAuthenticationChanges() {

  if (!CLOUD_AUTH_ENABLED || !supabase) return;

  const expectedUserId = currentUser?.id || null;
  supabase.auth.onAuthStateChange((event, session) => {

    const sessionUserId = session?.user?.id || null;

    if (sessionUserId === expectedUserId) return;
if (sessionChangePending) return;

sessionChangePending = true;
libraryTransitionPending = true;
    app.inert = true;
    app.hidden = true;
authScreen.hidden = true;

document.querySelectorAll("dialog[open]").forEach(dialog => {
  dialog.hidden = true;
});
    setTimeout(async () => {

      const saved = await waitForPendingWrites();

      if (saved && !backupImportPending) {

        window.location.reload();

      } else {

        authScreen.hidden = false;

        loginButton.disabled = true;
        guestButton.disabled = true;

        showAuthError(
          "Session changed. Your library has been locked."
        );

      }

    }, 0);

  });

}

function initializeAuthentication() {

  if (!CLOUD_AUTH_ENABLED) {
    enterGuestMode();
    return;
  }

  if (currentUser && currentSession) {
    enterAuthenticatedMode();
    return;
  }

  authState = AUTH_STATES.SIGNED_OUT;

  app.hidden = true;
  authScreen.hidden = false;

  loginForm.reset();
  clearAuthError();
  setAuthBusy(false);

if (cloudStartupUnavailable) {

  showAuthError(
    "Cloud access is unavailable. You can continue as a guest or reload to try again."
  );

}

}


initializeAuthentication();

if (!cloudStartupUnavailable) {
  monitorAuthenticationChanges();
}
