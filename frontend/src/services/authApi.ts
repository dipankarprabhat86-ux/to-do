
const API_URL = `${import.meta.env.VITE_API_URL}/api/auth`

export interface AuthUser {
  id: string
  name: string
  email: string
}

export interface AuthResponse {
  message: string
  token: string
  user: AuthUser
}

// Register a new account
export async function registerUser(
  name: string,
  email: string,
  password: string
): Promise<AuthResponse> {
  const response = await fetch(`${API_URL}/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name,
      email,
      password,
    }),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Registration failed')
  }

  return data
}

// Login an existing account
export async function loginUser(
  email: string,
  password: string
): Promise<AuthResponse> {
  const response = await fetch(`${API_URL}/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email,
      password,
    }),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Login failed')
  }

  return data
}

// Save the JWT token in browser storage
export function saveToken(token: string): void {
  localStorage.setItem('taskflow_token', token)
}

// Get the saved JWT token
export function getToken(): string | null {
  return localStorage.getItem('taskflow_token')
}

// Remove the JWT token during logout
export function removeToken(): void {
  localStorage.removeItem('taskflow_token')
}

export async function updateProfile(
  name: string
): Promise<AuthUser> {
  const token = getToken()

  const response = await fetch(`${API_URL}/profile`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ name }),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Failed to update profile')
  }

  return data.user
}
export async function changePassword(
  currentPassword: string,
  newPassword: string
): Promise<{ message: string }> {
  const token = getToken()

  const response = await fetch(`${API_URL}/change-password`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      currentPassword,
      newPassword,
    }),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Failed to change password')
  }

  return data
}