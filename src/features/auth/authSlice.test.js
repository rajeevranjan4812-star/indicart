import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { configureStore } from '@reduxjs/toolkit';
import authReducer, {
  loginUserThunk,
  registerUserThunk,
  updateUserProfile,
  clearUser,
} from './authSlice.js';

const createTestStore = () =>
  configureStore({
    reducer: { auth: authReducer },
  });

describe('authSlice', () => {
  it('rejects wrong password for demo user and accepts valid demo password without exposing password', async () => {
    const store = createTestStore();

    const wrongRes = await store.dispatch(
      loginUserThunk({ email: 'rajeev@example.com', password: 'wrong-password' })
    );
    assert.equal(wrongRes.meta.requestStatus, 'rejected');

    const okRes = await store.dispatch(
      loginUserThunk({ email: 'rajeev@example.com', password: 'password123' })
    );
    assert.equal(okRes.meta.requestStatus, 'fulfilled');
    const currentUser = store.getState().auth.currentUser;
    assert.equal(currentUser.email, 'rajeev@example.com');
    assert.equal('password' in currentUser, false);
  });

  it('registers new user, prevents duplicate emails, and updates profile name', async () => {
    const store = createTestStore();

    const regRes = await store.dispatch(
      registerUserThunk({
        name: 'Asha Verma',
        email: 'asha@example.com',
        password: 'securePassword1',
      })
    );
    assert.equal(regRes.meta.requestStatus, 'fulfilled');
    assert.equal(store.getState().auth.currentUser.name, 'Asha Verma');
    assert.equal('password' in store.getState().auth.currentUser, false);

    const dupRes = await store.dispatch(
      registerUserThunk({
        name: 'Asha Duplicate',
        email: 'asha@example.com',
        password: 'securePassword2',
      })
    );
    assert.equal(dupRes.meta.requestStatus, 'rejected');

    store.dispatch(updateUserProfile({ name: 'Asha V.' }));
    assert.equal(store.getState().auth.currentUser.name, 'Asha V.');

    store.dispatch(clearUser());
    assert.equal(store.getState().auth.currentUser, null);
  });
});
