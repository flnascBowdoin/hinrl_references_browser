const PASSWORD_HASH_KEY = 'hrl_auth';

async function sha256(message) {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function authenticate(password) {
  const hash = await sha256(password);
  const envHash = import.meta.env.VITE_EDIT_PASSWORD_HASH;

  if (!envHash) {
    // Fallback: hash the env password at runtime for comparison
    const envPassword = import.meta.env.VITE_EDIT_PASSWORD;
    if (!envPassword) return false;
    const expectedHash = await sha256(envPassword);
    if (hash === expectedHash) {
      sessionStorage.setItem(PASSWORD_HASH_KEY, hash);
      return true;
    }
    return false;
  }

  if (hash === envHash.toLowerCase()) {
    sessionStorage.setItem(PASSWORD_HASH_KEY, hash);
    return true;
  }
  return false;
}

export function isAuthenticated() {
  return !!sessionStorage.getItem(PASSWORD_HASH_KEY);
}

export function logout() {
  sessionStorage.removeItem(PASSWORD_HASH_KEY);
}
