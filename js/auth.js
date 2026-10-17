const SESSION_KEY = "vhccount.session_id";
const LOGIN_RETRY_DELAY_MS = 1000;

export class AuthenticationError extends Error {
  constructor(message) {
    super(message);
    this.name = "AuthenticationError";
  }
}

function getErrorMessage(value, fallback = "Neznámá chyba API") {
  if (typeof value === "string" && value.trim()) {
    return value;
  }

  if (value instanceof Error && value.message) {
    return value.message;
  }

  if (value && typeof value === "object") {
    for (const key of ["message", "detail", "description", "cls", "name"]) {
      const message = getErrorMessage(value[key], "");
      if (message) {
        return message;
      }
    }
  }

  return fallback;
}

async function request(method, params) {
  const response = await fetch("/rpc", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ method, params }),
  });

  if (!response.ok) {
    throw new Error(`Chyba při komunikaci s přihlašovacím API (HTTP ${response.status}).`);
  }

  const result = await response.json();
  if (result.error) {
    const errorClass = getErrorMessage(result.error.cls, "");
    const message = getErrorMessage(
      result.error.dict?.message,
      errorClass || "Neznámá chyba API",
    );

    if (
      errorClass === "AuthenticationError" ||
      errorClass === "PermissionError"
    ) {
      throw new AuthenticationError(message);
    }

    throw new Error(`API vrací chybu: ${message}`);
  }

  return result;
}

function formatError(error, context) {
  if (error instanceof AuthenticationError) {
    return error;
  }

  if (error instanceof TypeError && error.message.includes("fetch")) {
    return new Error("Chyba sítě: Zkontroluj připojení k internetu");
  }

  if (error instanceof Error) {
    return error;
  }

  return new Error(`${context}: ${getErrorMessage(error, "Neznámá chyba")}`);
}

async function login(userName, password) {
  const requestLogin = async () => {
    const result = await request("edms.login", {
      user_name: userName,
      user_password: password,
    });

    if (typeof result.result !== "string" || !result.result) {
      throw new Error("Přihlašovací API nevrátilo platnou session.");
    }

    return result;
  };

  try {
    let result;
    try {
      result = await requestLogin();
    } catch (error) {
      console.warn(
        "První pokus o přihlášení k API selhal, opakuji požadavek:",
        error,
      );
      await new Promise((resolve) => setTimeout(resolve, LOGIN_RETRY_DELAY_MS));
      result = await requestLogin();
    }

    sessionStorage.setItem(SESSION_KEY, result.result);
  } catch (error) {
    console.error("Chyba při přihlášení:", error);
    throw formatError(error, "Přihlášení k API");
  }
}

async function loadSession(sessionId) {
  await request("edms.load_session", { session_id: sessionId });
}

export async function requireLogin(onLogin) {
  const appContent = document.getElementById("appContent");
  const overlay = document.getElementById("loginOverlay");
  const form = document.getElementById("loginForm");
  const userNameInput = document.getElementById("loginUserName");
  const passwordInput = document.getElementById("loginPassword");
  const submitButton = document.getElementById("loginSubmit");
  const errorElement = document.getElementById("loginError");
  const statusElement = document.getElementById("loginStatus");

  const setError = (message = "") => {
    errorElement.textContent = message;
    errorElement.hidden = !message;
    userNameInput.classList.toggle("is-invalid", Boolean(message));
    passwordInput.classList.toggle("is-invalid", Boolean(message));
  };

  const setLoading = (loading, message = "") => {
    submitButton.disabled = loading || !userNameInput.value.trim();
    userNameInput.disabled = loading;
    passwordInput.disabled = loading;
    submitButton.textContent = loading ? "Ověřuji..." : "Přihlásit";
    statusElement.textContent = message;
    statusElement.hidden = !message;
  };

  const showApp = () => {
    overlay.hidden = true;
    appContent.hidden = false;
  };

  userNameInput.addEventListener("input", () => {
    setError();
    setLoading(false);
  });
  passwordInput.addEventListener("input", () => setError());

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    setError();
    setLoading(true);

    try {
      await login(userNameInput.value.trim(), passwordInput.value);
      passwordInput.value = "";
      showApp();
      onLogin();
    } catch (error) {
      setError(
        error instanceof AuthenticationError
          ? "Neplatné jméno nebo heslo"
          : error instanceof Error
            ? error.message
            : "Neznámá chyba",
      );
    } finally {
      setLoading(false);
    }
  });

  const storedSession = sessionStorage.getItem(SESSION_KEY);
  if (storedSession) {
    setLoading(true, "Ověřuji uložené přihlášení...");
    try {
      await loadSession(storedSession);
      showApp();
      onLogin();
      return;
    } catch (error) {
      if (!(error instanceof AuthenticationError)) {
        setError(
          error instanceof Error
            ? error.message
            : "Uložené přihlášení se nepodařilo ověřit.",
        );
      }
      sessionStorage.removeItem(SESSION_KEY);
    } finally {
      setLoading(false);
    }
  }

  setLoading(false);
  overlay.hidden = false;
  userNameInput.focus();
}
