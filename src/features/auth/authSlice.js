import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit';
import { validateLoginInput, validateRegistrationInput } from '../../utils/validation.js';

/**
 * ARCHITECTURE EXPLANATION (Requirement 1 & 9):
 * - Manages auth state using `createAsyncThunk` for login, register, and logout operations.
 * - Stores sanitized current user (never storing password on currentUser) with redux-persist.
 */

const DEMO_USER = {
  id: 'user-demo-1',
  name: 'Rajeev Ranjan',
  email: 'rajeev@example.com',
  createdAt: '2026-01-01T00:00:00.000Z',
};

const DEMO_ALLOWED_PASSWORDS = new Set(['password123', 'demo']);

const toSafeUser = (user) => {
  if (!user) return null;
  const { password: _omitted, ...safeUser } = user;
  return safeUser;
};

export const loginUserThunk = createAsyncThunk(
  'auth/loginUser',
  async ({ email, password }, { getState, rejectWithValue }) => {
    const validation = validateLoginInput({ email, password });
    if (!validation.valid) {
      return rejectWithValue(validation.message || 'Please enter valid login credentials.');
    }

    await new Promise((resolve) => setTimeout(resolve, 300));
    const cleanEmail = email.toLowerCase().trim();

    const { auth } = getState();
    const registeredUsers = auth?.registeredUsers || [];

    const matchedRegistered = registeredUsers.find(
      (u) => u && u.email?.toLowerCase() === cleanEmail && u.password && u.password === password
    );

    if (matchedRegistered) {
      return toSafeUser(matchedRegistered);
    }

    if (cleanEmail === DEMO_USER.email && DEMO_ALLOWED_PASSWORDS.has(password)) {
      return toSafeUser(DEMO_USER);
    }

    return rejectWithValue('Invalid email or password. Please check your credentials.');
  }
);

export const registerUserThunk = createAsyncThunk(
  'auth/registerUser',
  async ({ name, email, password }, { getState, rejectWithValue }) => {
    const validation = validateRegistrationInput({ name, email, password });
    if (!validation.valid) {
      return rejectWithValue(validation.message || 'Please complete all required fields.');
    }

    await new Promise((resolve) => setTimeout(resolve, 300));
    const cleanEmail = email.toLowerCase().trim();

    const { auth } = getState();
    const registeredUsers = auth?.registeredUsers || [];
    const existing = registeredUsers.find((u) => u && u.email?.toLowerCase() === cleanEmail);

    if (existing) {
      return rejectWithValue('An account with this email address already exists.');
    }

    const newUser = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      email: cleanEmail,
      password,
      createdAt: new Date().toISOString(),
    };

    return newUser;
  }
);

export const logoutUserThunk = createAsyncThunk(
  'auth/logoutUser',
  async () => {
    await new Promise((resolve) => setTimeout(resolve, 100));
    return null;
  }
);

const initialState = {
  currentUser: toSafeUser(DEMO_USER), // Default logged-in user for seamless demo experience
  registeredUsers: [DEMO_USER],
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
    setCurrentUserDirect: (state, action) => {
      state.currentUser = toSafeUser(action.payload);
    },
    setUser: (state, action) => {
      state.currentUser = toSafeUser(action.payload);
      state.loading = false;
      state.error = null;
    },
    updateUserProfile: (state, action) => {
      if (!state.currentUser) return;
      const { name } = action.payload || {};
      const trimmedName = typeof name === 'string' ? name.trim() : '';
      if (trimmedName.length >= 2) {
        state.currentUser = {
          ...state.currentUser,
          name: trimmedName,
        };
      }
    },
    clearUser: (state) => {
      state.currentUser = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(loginUserThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUserThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.currentUser = toSafeUser(action.payload);
        state.error = null;
      })
      .addCase(loginUserThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Login failed.';
      })

      // Register
      .addCase(registerUserThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUserThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.currentUser = toSafeUser(action.payload);
        state.registeredUsers.push(action.payload);
        state.error = null;
      })
      .addCase(registerUserThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Registration failed.';
      })

      // Logout
      .addCase(logoutUserThunk.fulfilled, (state) => {
        state.currentUser = null;
        state.loading = false;
        state.error = null;
      });
  },
});

export const {
  clearAuthError,
  setCurrentUserDirect,
  setUser,
  updateUserProfile,
  clearUser,
} = authSlice.actions;

export const selectAuthState = (state) => state.auth;
export const selectCurrentUser = createSelector(
  [selectAuthState],
  (auth) => auth?.currentUser || null
);
export const selectIsAuthenticated = createSelector(
  [selectCurrentUser],
  (currentUser) => Boolean(currentUser)
);
export const selectAuthLoading = createSelector(
  [selectAuthState],
  (auth) => auth?.loading || false
);
export const selectAuthError = createSelector(
  [selectAuthState],
  (auth) => auth?.error || null
);

export default authSlice.reducer;
