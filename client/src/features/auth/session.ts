
const storageKey = 'cuberio-access-token';
export const getAccessToken = () => sessionStorage.getItem(storageKey);
export const setAccessToken = (token: string) => sessionStorage.setItem(storageKey, token);
export const clearAccessToken = () => sessionStorage.removeItem(storageKey);

export async function authenticatedFetch(input: RequestInfo | URL, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  const token = getAccessToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const response = await fetch(input, { ...init, headers });
  if (response.status === 401 && token) {
    clearAccessToken();
    window.dispatchEvent(new Event('cuberio:auth-expired'));
  }
  return response;
}

export type AuthUser = { id: string; email: string };
