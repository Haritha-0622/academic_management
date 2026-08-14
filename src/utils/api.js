// API Client with Mock Fallback System
// Allows full interactive testing on the frontend without running the backend.

const BASE_URL = 'http://localhost:8080/api';

// Initialize mock database in localStorage if empty
const initMockDB = () => {
  if (!localStorage.getItem('users')) {
    const initialUsers = [
      {
        id: 1,
        email: 'superadmin@academic.com',
        fullName: 'Super Admin User',
        role: 'SUPER_ADMIN',
        status: 'ACTIVE',
        deleted: false,
        createdAt: new Date().toISOString()
      },
      {
        id: 2,
        email: 'admin@academic.com',
        fullName: 'Project Coordinator',
        role: 'ADMIN',
        status: 'ACTIVE',
        deleted: false,
        createdAt: new Date().toISOString()
      },
      {
        id: 3,
        email: 'user@academic.com',
        fullName: 'Academic Researcher',
        role: 'USER',
        status: 'ACTIVE',
        deleted: false,
        createdAt: new Date().toISOString()
      }
    ];
    localStorage.setItem('users', JSON.stringify(initialUsers));
  }

  if (!localStorage.getItem('audit_logs')) {
    const initialLogs = [
      {
        id: 1,
        actorEmail: 'system',
        action: 'SYSTEM_INIT',
        details: 'Database bootstrapped with default roles and accounts.',
        timestamp: new Date().toISOString()
      }
    ];
    localStorage.setItem('audit_logs', JSON.stringify(initialLogs));
  }
};

initMockDB();

// Mock API setting helper (default: true)
export const isMockMode = () => {
  const mode = localStorage.getItem('MOCK_API_MODE');
  return mode !== 'false'; // defaults to true if not set
};

export const setMockMode = (value) => {
  localStorage.setItem('MOCK_API_MODE', value ? 'true' : 'false');
  window.location.reload();
};

// Artificial network delay for realistic UI loading states
const delay = (ms = 600) => new Promise(resolve => setTimeout(resolve, ms));

// Mock Database Helper Actions
const getMockUsers = () => JSON.parse(localStorage.getItem('users')) || [];
const saveMockUsers = (users) => localStorage.setItem('users', JSON.stringify(users));

const getMockLogs = () => JSON.parse(localStorage.getItem('audit_logs')) || [];
const saveMockLogs = (logs) => localStorage.setItem('audit_logs', JSON.stringify(logs));

const addMockAuditLog = (actorEmail, action, details) => {
  const logs = getMockLogs();
  const newLog = {
    id: logs.length ? Math.max(...logs.map(l => l.id)) + 1 : 1,
    actorEmail,
    action,
    details,
    timestamp: new Date().toISOString()
  };
  saveMockLogs([newLog, ...logs]); // prepend so newest shows first
};

// Authentication Headers Helper for Live Mode
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
};

// Fetch wrapper that handles offline/unreachable backend by automatically falling back to Mock Mode
const fetchWithFallback = async (input, init) => {
  try {
    const response = await fetch(input, init);
    return response;
  } catch (err) {
    if (err.name === 'TypeError' || err.message.toLowerCase().includes('failed to fetch')) {
      console.warn("Spring Boot backend is unreachable. Reverting to Mock Mode.");
      localStorage.setItem('MOCK_API_MODE', 'true');
      // Trigger a reload so the app immediately returns to a working mock database state
      window.location.reload();
      throw new Error("Backend connection failed. Automatically reverted to Mock Database Mode. Please try again.");
    }
    throw err;
  }
};

export const api = {
  // ----------------------------------------------------
  // Authentication
  // ----------------------------------------------------
  login: async (email, password) => {
    if (isMockMode()) {
      await delay();
      const users = getMockUsers();
      const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && !u.deleted);
      
      if (!user) {
        throw new Error('Invalid email or password');
      }
      
      if (user.status !== 'ACTIVE') {
        throw new Error('Your account is currently inactive. Contact your administrator.');
      }
      
      // Simple password validation helper for mock mode
      let isValidPassword = false;
      if (user.role === 'SUPER_ADMIN' && password === 'Superadmin123!') isValidPassword = true;
      else if (user.role === 'ADMIN' && password === 'Admin123!') isValidPassword = true;
      else if (user.role === 'USER' && password === 'User123!') isValidPassword = true;
      // Allow custom created mock users to log in with any password for ease of testing
      else if (user.id > 3 && password) isValidPassword = true;
      
      if (!isValidPassword) {
        throw new Error('Invalid email or password');
      }

      // Generate a mock JWT
      const mockToken = `mock-jwt-token-for-${user.email}-${user.role}`;
      localStorage.setItem('token', mockToken);
      localStorage.setItem('currentUser', JSON.stringify(user));
      
      addMockAuditLog(user.email, 'LOGIN', `User successfully authenticated as ${user.role}.`);
      return { token: mockToken, user };
    } else {
      const response = await fetchWithFallback(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Login failed' }));
        throw new Error(errorData.message || 'Login failed');
      }
      const data = await response.json();
      localStorage.setItem('token', data.token);
      localStorage.setItem('currentUser', JSON.stringify(data.user));
      return data;
    }
  },

  logout: async () => {
    const userJson = localStorage.getItem('currentUser');
    const user = userJson ? JSON.parse(userJson) : null;
    
    if (isMockMode()) {
      await delay(200);
      if (user) {
        addMockAuditLog(user.email, 'LOGOUT', 'User logged out.');
      }
      localStorage.removeItem('token');
      localStorage.removeItem('currentUser');
      return { message: 'Logged out successfully' };
    } else {
      try {
        await fetchWithFallback(`${BASE_URL}/auth/logout`, {
          method: 'POST',
          headers: getAuthHeaders()
        });
      } catch (e) {
        console.warn('Backend logout failed or was unreachable. Clearing local cache.', e);
      }
      localStorage.removeItem('token');
      localStorage.removeItem('currentUser');
      return { message: 'Logged out successfully' };
    }
  },

  getCurrentUser: async () => {
    if (isMockMode()) {
      await delay(100);
      const userJson = localStorage.getItem('currentUser');
      if (!userJson) throw new Error('Unauthenticated');
      return JSON.parse(userJson);
    } else {
      const response = await fetchWithFallback(`${BASE_URL}/auth/me`, {
        headers: getAuthHeaders()
      });
      if (!response.ok) {
        localStorage.removeItem('token');
        localStorage.removeItem('currentUser');
        throw new Error('Session expired');
      }
      const user = await response.json();
      localStorage.setItem('currentUser', JSON.stringify(user));
      return user;
    }
  },

  // ----------------------------------------------------
  // User Management
  // ----------------------------------------------------
  getUsers: async (search = '', status = '') => {
    if (isMockMode()) {
      await delay();
      let users = getMockUsers().filter(u => !u.deleted && u.role !== 'SUPER_ADMIN'); // Super Admin is filtered in standard lists
      
      if (search) {
        const q = search.toLowerCase();
        users = users.filter(u => u.fullName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
      }
      
      if (status) {
        users = users.filter(u => u.status === status);
      }
      
      return users;
    } else {
      const url = new URL(`${BASE_URL}/users`);
      if (search) url.searchParams.append('search', search);
      if (status) url.searchParams.append('status', status);
      
      const response = await fetchWithFallback(url.toString(), { headers: getAuthHeaders() });
      if (!response.ok) throw new Error('Failed to retrieve users');
      return response.json();
    }
  },

  createUser: async (userData) => {
    const actor = JSON.parse(localStorage.getItem('currentUser'));
    if (isMockMode()) {
      await delay();
      const users = getMockUsers();
      
      if (users.some(u => u.email.toLowerCase() === userData.email.toLowerCase() && !u.deleted)) {
        throw new Error('A user with this email address already exists.');
      }

      const newUser = {
        id: users.length ? Math.max(...users.map(u => u.id)) + 1 : 1,
        email: userData.email,
        fullName: userData.fullName,
        role: userData.role || 'USER',
        status: userData.status || 'ACTIVE',
        deleted: false,
        createdAt: new Date().toISOString()
      };

      saveMockUsers([...users, newUser]);
      addMockAuditLog(
        actor?.email || 'system',
        'CREATE_USER',
        `Created user ${newUser.fullName} (${newUser.email}) with role ${newUser.role}`
      );
      return newUser;
    } else {
      const response = await fetchWithFallback(`${BASE_URL}/users`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(userData)
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({ message: 'Failed to create user' }));
        throw new Error(err.message || 'Failed to create user');
      }
      return response.json();
    }
  },

  updateUser: async (id, userData) => {
    const actor = JSON.parse(localStorage.getItem('currentUser'));
    if (isMockMode()) {
      await delay();
      const users = getMockUsers();
      const userIndex = users.findIndex(u => u.id === Number(id));
      
      if (userIndex === -1) throw new Error('User not found');
      
      // Check email uniqueness if email is changing
      if (userData.email && users.some(u => u.id !== Number(id) && u.email.toLowerCase() === userData.email.toLowerCase() && !u.deleted)) {
        throw new Error('A user with this email address already exists.');
      }

      const updatedUser = {
        ...users[userIndex],
        ...userData,
        updatedAt: new Date().toISOString()
      };

      users[userIndex] = updatedUser;
      saveMockUsers(users);
      
      // Update self cache if modifying own profile
      if (actor && actor.id === Number(id)) {
        localStorage.setItem('currentUser', JSON.stringify(updatedUser));
      }

      addMockAuditLog(
        actor?.email || 'system',
        'UPDATE_USER',
        `Updated user ${updatedUser.fullName} (${updatedUser.email})`
      );
      return updatedUser;
    } else {
      const response = await fetchWithFallback(`${BASE_URL}/users/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(userData)
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({ message: 'Failed to update user' }));
        throw new Error(err.message || 'Failed to update user');
      }
      const data = await response.json();
      if (actor && actor.id === Number(id)) {
        localStorage.setItem('currentUser', JSON.stringify(data));
      }
      return data;
    }
  },

  deleteUser: async (id) => {
    const actor = JSON.parse(localStorage.getItem('currentUser'));
    if (isMockMode()) {
      await delay();
      const users = getMockUsers();
      const user = users.find(u => u.id === Number(id));
      
      if (!user) throw new Error('User not found');
      
      user.deleted = true;
      saveMockUsers(users);
      
      addMockAuditLog(
        actor?.email || 'system',
        'DELETE_USER',
        `Soft deleted user ${user.fullName} (${user.email})`
      );
      return { message: 'User soft deleted' };
    } else {
      const response = await fetchWithFallback(`${BASE_URL}/users/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (!response.ok) throw new Error('Failed to delete user');
      return response.json();
    }
  },

  // ----------------------------------------------------
  // Admin Management (Super Admin Exclusive)
  // ----------------------------------------------------
  getAdmins: async () => {
    if (isMockMode()) {
      await delay();
      return getMockUsers().filter(u => !u.deleted && u.role === 'ADMIN');
    } else {
      const response = await fetchWithFallback(`${BASE_URL}/admins`, { headers: getAuthHeaders() });
      if (!response.ok) throw new Error('Failed to retrieve administrators');
      return response.json();
    }
  },

  createAdmin: async (adminData) => {
    const actor = JSON.parse(localStorage.getItem('currentUser'));
    if (isMockMode()) {
      await delay();
      const users = getMockUsers();
      
      if (users.some(u => u.email.toLowerCase() === adminData.email.toLowerCase() && !u.deleted)) {
        throw new Error('An administrator with this email address already exists.');
      }

      const newAdmin = {
        id: users.length ? Math.max(...users.map(u => u.id)) + 1 : 1,
        email: adminData.email,
        fullName: adminData.fullName,
        role: 'ADMIN',
        status: adminData.status || 'ACTIVE',
        deleted: false,
        createdAt: new Date().toISOString()
      };

      saveMockUsers([...users, newAdmin]);
      addMockAuditLog(
        actor?.email || 'system',
        'CREATE_ADMIN',
        `Created administrator account for ${newAdmin.fullName} (${newAdmin.email})`
      );
      return newAdmin;
    } else {
      const response = await fetchWithFallback(`${BASE_URL}/admins`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(adminData)
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({ message: 'Failed to create admin' }));
        throw new Error(err.message || 'Failed to create admin');
      }
      return response.json();
    }
  },

  updateAdmin: async (id, adminData) => {
    const actor = JSON.parse(localStorage.getItem('currentUser'));
    if (isMockMode()) {
      await delay();
      const users = getMockUsers();
      const adminIndex = users.findIndex(u => u.id === Number(id) && u.role === 'ADMIN');
      
      if (adminIndex === -1) throw new Error('Admin not found');

      if (adminData.email && users.some(u => u.id !== Number(id) && u.email.toLowerCase() === adminData.email.toLowerCase() && !u.deleted)) {
        throw new Error('A user with this email address already exists.');
      }

      const updatedAdmin = {
        ...users[adminIndex],
        ...adminData,
        updatedAt: new Date().toISOString()
      };

      users[adminIndex] = updatedAdmin;
      saveMockUsers(users);
      
      addMockAuditLog(
        actor?.email || 'system',
        'UPDATE_ADMIN',
        `Updated administrator account details for ${updatedAdmin.fullName} (${updatedAdmin.email})`
      );
      return updatedAdmin;
    } else {
      const response = await fetchWithFallback(`${BASE_URL}/admins/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(adminData)
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({ message: 'Failed to update admin' }));
        throw new Error(err.message || 'Failed to update admin');
      }
      return response.json();
    }
  },

  // ----------------------------------------------------
  // Audit Logs
  // ----------------------------------------------------
  getAuditLogs: async () => {
    const actor = JSON.parse(localStorage.getItem('currentUser'));
    if (isMockMode()) {
      await delay();
      const allLogs = getMockLogs();
      
      // SUPER_ADMIN gets all logs.
      // ADMIN gets restricted logs (actions on normal USERs or authentication logs that don't involve admins/superadmins)
      if (actor?.role === 'SUPER_ADMIN') {
        return allLogs;
      } else if (actor?.role === 'ADMIN') {
        // Exclude system initialization and actions related to Admin/SuperAdmin accounts
        return allLogs.filter(log => {
          const detail = log.details.toLowerCase();
          return !detail.includes('role super_admin') && 
                 !detail.includes('administrator account') && 
                 !detail.includes('system_init');
        });
      }
      
      return []; // Users don't see any audit logs
    } else {
      const response = await fetchWithFallback(`${BASE_URL}/audit-logs`, { headers: getAuthHeaders() });
      if (!response.ok) throw new Error('Failed to retrieve audit logs');
      return response.json();
    }
  }
};
