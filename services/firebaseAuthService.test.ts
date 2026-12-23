import { describe, it, expect, afterEach, beforeEach, vi, Mock } from 'vitest';

const authTestState = vi.hoisted(() => ({ user: null as any }));

// Mock Firebase modules before importing the service
vi.mock('firebase/app', () => ({
  getApps: vi.fn(() => []),
  getApp: vi.fn(),
  initializeApp: vi.fn(() => ({})),
}));

vi.mock('firebase/auth', () => ({
  getAuth: vi.fn(() => ({
    onAuthStateChanged: vi.fn((callback) => {
      // Simulate async behavior and return unsubscribe function
      setTimeout(() => callback(authTestState.user), 0);
      return vi.fn(); // unsubscribe function
    }),
    get currentUser() {
      return authTestState.user;
    },
  })),
  createUserWithEmailAndPassword: vi.fn(),
  signInWithEmailAndPassword: vi.fn(),
  signInWithCustomToken: vi.fn(),
  signOut: vi.fn(),
  sendEmailVerification: vi.fn(() => Promise.resolve()),
  sendPasswordResetEmail: vi.fn(() => Promise.resolve()),
  applyActionCode: vi.fn(() => Promise.resolve()),
  confirmPasswordReset: vi.fn(() => Promise.resolve()),
  verifyPasswordResetCode: vi.fn(() => Promise.resolve('test@example.com')),
  setPersistence: vi.fn(() => Promise.resolve()),
  browserLocalPersistence: {},
}));

vi.mock('firebase/firestore', () => ({
  getFirestore: vi.fn(() => ({})),
  collection: vi.fn(),
  doc: vi.fn(),
  setDoc: vi.fn(() => Promise.resolve()),
  getDoc: vi.fn(),
  updateDoc: vi.fn(() => Promise.resolve()),
  query: vi.fn(),
  where: vi.fn(),
  getDocs: vi.fn(),
  Timestamp: {
    now: vi.fn(() => ({ seconds: Date.now() / 1000 })),
  },
}));

import { firebaseAuthService } from './firebaseAuthService';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, sendEmailVerification, sendPasswordResetEmail } from 'firebase/auth';
import { getDoc, setDoc } from 'firebase/firestore';

describe('FirebaseAuthService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    authTestState.user = null;
    localStorage.clear();
  });

  const mockFirebaseUser = (uid: string) => ({
    uid,
    email: 'test@example.com',
    displayName: 'Test User',
    getIdToken: vi.fn(() => Promise.resolve('test-token')),
    getIdTokenResult: vi.fn(() => Promise.resolve({ claims: {} })),
  });

  describe('register', () => {
    it('should create a new parent account with email and password', async () => {
      const mockUserCredential = {
        user: mockFirebaseUser('test-uid-123')
      };
      
      (createUserWithEmailAndPassword as Mock).mockResolvedValue(mockUserCredential);
      (setDoc as Mock).mockResolvedValue(undefined);

      const result = await firebaseAuthService.register(
        'test@example.com',
        'password123',
        'Test User',
        'parent',
        9
      );

      expect(createUserWithEmailAndPassword).toHaveBeenCalled();
      expect(setDoc).toHaveBeenCalled();
      expect(sendEmailVerification).toHaveBeenCalled();
      expect(result.id).toBe('test-uid-123');
      expect(result.name).toBe('Test User');
      expect(result.role).toBe('parent');
      expect(result.age).toBe(9);
    });

    it('keeps the new account when only the verification email fails', async () => {
      (createUserWithEmailAndPassword as Mock).mockResolvedValue({ user: mockFirebaseUser('test-uid-123') });
      (setDoc as Mock).mockResolvedValue(undefined);
      (sendEmailVerification as Mock).mockRejectedValueOnce(new Error('auth/too-many-requests'));

      await expect(
        firebaseAuthService.register('test@example.com', 'password123', 'Test User', 'parent')
      ).resolves.toMatchObject({ id: 'test-uid-123', verificationEmailSent: false });
    });

    it('rejects public registration for privileged or child roles', async () => {
      await expect(
        firebaseAuthService.register('test@example.com', 'password123', 'Test User', 'teacher')
      ).rejects.toThrow(/parent accounts only/i);
      expect(createUserWithEmailAndPassword).not.toHaveBeenCalled();
    });

    it('should create a parent user correctly', async () => {
      const mockUserCredential = {
        user: mockFirebaseUser('parent-uid-456')
      };
      
      (createUserWithEmailAndPassword as Mock).mockResolvedValue(mockUserCredential);
      (setDoc as Mock).mockResolvedValue(undefined);

      const result = await firebaseAuthService.register(
        'parent@example.com',
        'password123',
        'Parent User',
        'parent'
      );

      expect(result.role).toBe('parent');
      expect(result.parentCode).toBeDefined();
      expect(result.childrenIds).toEqual([]);
    });

    it('should throw error when registration fails', async () => {
      (createUserWithEmailAndPassword as Mock).mockRejectedValue(
        new Error('Firebase: Error (auth/email-already-in-use).')
      );

      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      try {
        await expect(
          firebaseAuthService.register('test@example.com', 'password', 'Test', 'parent')
        ).rejects.toThrow();
      } finally {
        consoleErrorSpy.mockRestore();
      }
    });
  });

  describe('login', () => {
    it('should login user and return profile', async () => {
      const mockUserCredential = {
        user: mockFirebaseUser('test-uid-123')
      };
      
      const mockUserProfile = {
        id: 'test-uid-123',
        name: 'Test User',
        role: 'student',
        age: 9,
        totalPoints: 100,
      };

      (signInWithEmailAndPassword as Mock).mockResolvedValue(mockUserCredential);
      (getDoc as Mock).mockResolvedValue({
        exists: () => true,
        data: () => mockUserProfile,
      });

      const result = await firebaseAuthService.login('test@example.com', 'password123');

      expect(signInWithEmailAndPassword).toHaveBeenCalled();
      expect(mockUserCredential.user.getIdToken).toHaveBeenCalledWith();
      expect(result.id).toBe('test-uid-123');
      expect(result.name).toBe('Test User');
    });

    it('should create a basic profile when user profile not found', async () => {
      const mockUserCredential = {
        user: mockFirebaseUser('test-uid-123')
      };

      (signInWithEmailAndPassword as Mock).mockResolvedValue(mockUserCredential);
      (getDoc as Mock).mockResolvedValue({
        exists: () => false,
      });

      (setDoc as Mock).mockResolvedValue(undefined);

      const result = await firebaseAuthService.login('test@example.com', 'password123');

      expect(setDoc).toHaveBeenCalled();
      expect(result.id).toBe('test-uid-123');
      // The only profile the database rules let someone create for themselves.
      expect((setDoc as Mock).mock.calls[0][1]).toMatchObject({
        id: 'test-uid-123', email: 'test@example.com', role: 'parent', roles: ['parent'], childrenIds: [],
      });
      expect(result.role).toBe('parent');
    });

    it('should throw error for wrong credentials', async () => {
      (signInWithEmailAndPassword as Mock).mockRejectedValue(
        new Error('Firebase: Error (auth/wrong-password).')
      );

      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      try {
        await expect(
          firebaseAuthService.login('test@example.com', 'wrongpassword')
        ).rejects.toThrow();
      } finally {
        consoleErrorSpy.mockRestore();
      }
    });

    it('uses the matching cached profile when Firestore quota is exhausted', async () => {
      const firebaseUser = mockFirebaseUser('cached-user');
      localStorage.setItem('ks2_user', JSON.stringify({
        id: 'cached-user',
        name: 'Cached Parent',
        role: 'parent',
        roles: ['parent'],
      }));
      (signInWithEmailAndPassword as Mock).mockResolvedValue({ user: firebaseUser });
      (getDoc as Mock).mockRejectedValue({ code: 'resource-exhausted', message: 'Quota exceeded.' });

      const result = await firebaseAuthService.login('test@example.com', 'password123');

      expect(result.name).toBe('Cached Parent');
      expect(signOut).not.toHaveBeenCalled();
    });

    it('does not trust an admin role placed only in local storage', async () => {
      const firebaseUser = mockFirebaseUser('cached-user');
      localStorage.setItem('ks2_user', JSON.stringify({
        id: 'cached-user',
        name: 'Edited Cache',
        role: 'admin',
        roles: ['admin'],
      }));
      (signInWithEmailAndPassword as Mock).mockResolvedValue({ user: firebaseUser });
      (getDoc as Mock).mockRejectedValue({ code: 'resource-exhausted', message: 'Quota exceeded.' });

      await expect(
        firebaseAuthService.login('test@example.com', 'password123')
      ).rejects.toThrow(/password was accepted/i);
      expect(signOut).not.toHaveBeenCalled();
    });

    it('builds an emergency profile from verified admin claims during a quota outage', async () => {
      const firebaseUser = mockFirebaseUser('admin-user');
      firebaseUser.getIdTokenResult.mockResolvedValue({ claims: { admin: true, teacher: true } });
      (signInWithEmailAndPassword as Mock).mockResolvedValue({ user: firebaseUser });
      (getDoc as Mock).mockRejectedValue({ code: 'resource-exhausted', message: 'Quota exceeded.' });

      const result = await firebaseAuthService.login('test@example.com', 'password123');

      expect(result.role).toBe('admin');
      expect(result.roles).toEqual(expect.arrayContaining(['admin', 'parent', 'teacher']));
      expect(signOut).not.toHaveBeenCalled();
    });

    it('preserves an accepted Firebase session when no quota fallback profile exists', async () => {
      const firebaseUser = mockFirebaseUser('uncached-user');
      (signInWithEmailAndPassword as Mock).mockResolvedValue({ user: firebaseUser });
      (getDoc as Mock).mockRejectedValue({ code: 'resource-exhausted', message: 'Quota exceeded.' });

      await expect(
        firebaseAuthService.login('test@example.com', 'password123')
      ).rejects.toThrow(/password was accepted/i);
      expect(signOut).not.toHaveBeenCalled();
    });
  });

  describe('logout', () => {
    it('should call signOut', async () => {
      (signOut as Mock).mockResolvedValue(undefined);

      await firebaseAuthService.logout();

      expect(signOut).toHaveBeenCalled();
    });
  });

  describe('sendPasswordReset', () => {
    it('uses the Firebase-hosted reset handler without a custom continuation URL', async () => {
      await firebaseAuthService.sendPasswordReset('  info@btltech.co.uk  ');

      expect(sendPasswordResetEmail).toHaveBeenCalledTimes(1);
      expect(sendPasswordResetEmail).toHaveBeenCalledWith(
        expect.anything(),
        'info@btltech.co.uk'
      );
    });

    it('shows a useful message when the network is unavailable', async () => {
      (sendPasswordResetEmail as Mock).mockRejectedValueOnce({
        code: 'auth/network-request-failed',
      });

      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      try {
        await expect(
          firebaseAuthService.sendPasswordReset('info@btltech.co.uk')
        ).rejects.toThrow(/check your connection/i);
      } finally {
        consoleErrorSpy.mockRestore();
      }
    });
  });

  describe('emails in our own design', () => {
    const serverSays = (status: number, body: unknown = {}) => {
      const fetchMock = vi.fn(async (_url: string, _init?: RequestInit) => new Response(JSON.stringify(body), { status }));
      vi.stubGlobal('fetch', fetchMock);
      return fetchMock;
    };
    afterEach(() => vi.unstubAllGlobals());

    it('sends the reset email through our server and leaves Firebase out of it', async () => {
      const fetchMock = serverSays(200, { sent: true });
      await firebaseAuthService.sendPasswordReset(' Parent@Example.com ');
      expect(fetchMock.mock.calls[0][0]).toBe('/api/account-email');
      expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toMatchObject({ type: 'reset' });
      expect(sendPasswordResetEmail).not.toHaveBeenCalled();
    });

    it.each([502, 503])('uses Firebase when our server answers %s', async (status) => {
      serverSays(status);
      await firebaseAuthService.sendPasswordReset('parent@example.com');
      expect(sendPasswordResetEmail).toHaveBeenCalledTimes(1);
    });

    it('does not get round the limit by asking Firebase as well', async () => {
      serverSays(429);
      await expect(firebaseAuthService.sendPasswordReset('parent@example.com')).rejects.toThrow(/too many requests/i);
      expect(sendPasswordResetEmail).not.toHaveBeenCalled();
    });

    it('does not reveal that an address has no account', async () => {
      serverSays(503);
      (sendPasswordResetEmail as Mock).mockRejectedValueOnce({ code: 'auth/user-not-found' });
      await expect(firebaseAuthService.sendPasswordReset('nobody@example.com')).resolves.toBeUndefined();
    });
  });

  describe('getCurrentUser', () => {
    it('should return null when no user is logged in', async () => {
      const result = await firebaseAuthService.getCurrentUser();
      expect(result).toBeNull();
    });

    it('restores a session without forcing a token refresh', async () => {
      const firebaseUser = mockFirebaseUser('existing-user');
      authTestState.user = firebaseUser;
      (getDoc as Mock).mockResolvedValue({
        exists: () => true,
        data: () => ({
          id: 'existing-user',
          name: 'Existing User',
          email: 'existing@example.com',
          role: 'parent',
          roles: ['parent'],
        }),
      });

      const result = await firebaseAuthService.getCurrentUser();

      expect(result?.id).toBe('existing-user');
      expect(firebaseUser.getIdToken).toHaveBeenCalledWith();
    });

    it('restores the cached user without signing out when Firestore quota is exhausted', async () => {
      const firebaseUser = mockFirebaseUser('existing-user');
      authTestState.user = firebaseUser;
      localStorage.setItem('ks2_user', JSON.stringify({
        id: 'existing-user',
        name: 'Existing Parent',
        role: 'parent',
        roles: ['parent'],
      }));
      (getDoc as Mock).mockRejectedValue({ code: 'resource-exhausted', message: 'Quota exceeded.' });

      const result = await firebaseAuthService.getCurrentUser();

      expect(result?.name).toBe('Existing Parent');
      expect(signOut).not.toHaveBeenCalled();
    });
  });
});
