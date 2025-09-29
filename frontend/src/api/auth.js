const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'

const apiCall = async (endpoint, options = {}) => {
  try {
    // Get CSRF token from cookie
    const csrfToken = document.cookie
      .split('; ')
      .find(row => row.startsWith('csrftoken='))
      ?.split('=')[1];

    const defaultOptions = {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRFToken': csrfToken,
      },
    };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...defaultOptions,
      ...options,
      headers: {
        ...defaultOptions.headers,
        ...options.headers,
      },
    });

    // Check if response is ok
    if (!response.ok) {
      const errorText = await response.text();
      let errorMessage = `HTTP error! status: ${response.status}`;
      
      try {
        const errorData = JSON.parse(errorText);
        errorMessage = errorData.message || errorData.detail || errorMessage;
      } catch (e) {
        // If not JSON, use the text as error message or default
        errorMessage = errorText || errorMessage;
      }
      
      throw new Error(errorMessage);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    // Handle network errors
    if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
      throw new Error('Network error: Unable to connect to server. Please check if the backend is running.');
    }
    throw error;
  }
}

export const login = async (credentials) => {
  return apiCall('/auth/login/', {
    method: 'POST',
    body: JSON.stringify(credentials),
  })
}

export const register = async (userData) => {
  return apiCall('/auth/register/', {
    method: 'POST',
    body: JSON.stringify(userData),
  })
}

export const logout = async () => {
  return apiCall('/auth/logout/', {
    method: 'POST',
  })
}

export const checkAuth = async () => {
  return apiCall('/auth/check/')
}

export const getUserProfile = async () => {
  return apiCall('/auth/user/')
}