import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type UserRole = 'student' | 'admin';
export type UserStatus = 'pending' | 'approved' | 'rejected';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  isActive: boolean;
  enrollmentNumber?: string;
  course?: string;
  graduationYear?: string;
  password?: string; // In a real app, never store plain text passwords
}

export interface Alumni {
  id: string;
  name: string;
  batch: string;
  city: string;
  company: string;
  role: string;
  linkedinUrl?: string;
  contactEmail?: string;
  contactNumber?: string;
  avatar?: string;
}

interface AppState {
  currentUser: User | null;
  users: User[];
  alumni: Alumni[];
  
  // Actions
  login: (email: string) => { success: boolean; message?: string };
  logout: () => void;
  register: (user: Omit<User, 'id' | 'status' | 'role' | 'isActive'>) => void;
  approveUser: (id: string) => void;
  rejectUser: (id: string) => void;
  toggleUserAccess: (id: string) => void;
  addAlumni: (alumni: Omit<Alumni, 'id'>) => void;
  updateAlumni: (id: string, data: Partial<Alumni>) => void;
  deleteAlumni: (id: string) => void;
}

// Mock Data
const MOCK_ALUMNI: Alumni[] = [
  {
    id: '1',
    name: 'Sarah Chen',
    batch: '2018',
    city: 'San Francisco',
    company: 'Google',
    role: 'Senior Software Engineer',
    linkedinUrl: 'https://linkedin.com',
    contactEmail: 'sarah.chen@example.com',
    contactNumber: '+1 555-0101',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah'
  },
  {
    id: '2',
    name: 'Michael Ross',
    batch: '2015',
    city: 'New York',
    company: 'Goldman Sachs',
    role: 'Investment Banker',
    linkedinUrl: 'https://linkedin.com',
    contactEmail: 'm.ross@example.com',
    contactNumber: '+1 555-0102',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Michael'
  },
  {
    id: '3',
    name: 'Priya Patel',
    batch: '2020',
    city: 'London',
    company: 'DeepMind',
    role: 'AI Researcher',
    linkedinUrl: 'https://linkedin.com',
    contactEmail: 'priya.p@example.com',
    contactNumber: '+44 20 7946 0000',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Priya'
  },
  {
    id: '4',
    name: 'David Kim',
    batch: '2019',
    city: 'Seattle',
    company: 'Amazon',
    role: 'Product Manager',
    linkedinUrl: 'https://linkedin.com',
    contactEmail: 'david.kim@example.com',
    contactNumber: '+1 555-0103',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=David'
  },
  {
    id: '5',
    name: 'Elena Rodriguez',
    batch: '2016',
    city: 'Berlin',
    company: 'Zalando',
    role: 'UX Lead',
    linkedinUrl: 'https://linkedin.com',
    contactEmail: 'elena.r@example.com',
    contactNumber: '+49 30 123456',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Elena'
  }
];

const MOCK_USERS: User[] = [
  {
    id: 'admin',
    name: 'Admin User',
    email: 'admin@college.edu',
    role: 'admin',
    status: 'approved',
    isActive: true,
    password: 'admin'
  },
  {
    id: 'student1',
    name: 'John Doe',
    email: 'student@college.edu',
    role: 'student',
    status: 'approved',
    isActive: true,
    enrollmentNumber: 'CSE2021001',
    course: 'Computer Science',
    graduationYear: '2025',
    password: 'student'
  },
  {
    id: 'student2',
    name: 'Jane Smith',
    email: 'jane@college.edu',
    role: 'student',
    status: 'pending',
    isActive: true,
    enrollmentNumber: 'ECE2021045',
    course: 'Electronics',
    graduationYear: '2025',
    password: 'jane'
  }
];

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      users: MOCK_USERS,
      alumni: MOCK_ALUMNI,

      login: (email) => {
        const user = get().users.find(u => u.email === email);
        if (!user) return { success: false, message: "User not found." };
        
        if (user.status !== 'approved') {
          return { success: false, message: "Account not approved yet." };
        }
        
        if (!user.isActive) {
          return { success: false, message: "Your access has been revoked by admin." };
        }

        set({ currentUser: user });
        return { success: true };
      },

      logout: () => set({ currentUser: null }),

      register: (userData) => {
        const newUser: User = {
          ...userData,
          id: Math.random().toString(36).substr(2, 9),
          role: 'student',
          status: 'pending',
          isActive: true
        };
        set(state => ({ users: [...state.users, newUser] }));
      },

      approveUser: (id) => {
        set(state => ({
          users: state.users.map(u => u.id === id ? { ...u, status: 'approved' } : u)
        }));
      },

      rejectUser: (id) => {
        set(state => ({
          users: state.users.filter(u => u.id !== id)
        }));
      },

      toggleUserAccess: (id) => {
        set(state => ({
          users: state.users.map(u => u.id === id ? { ...u, isActive: !u.isActive } : u)
        }));
      },

      addAlumni: (alumniData) => {
        const newAlumni: Alumni = {
          ...alumniData,
          id: Math.random().toString(36).substr(2, 9),
          avatar: alumniData.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${alumniData.name}`
        };
        set(state => ({ alumni: [newAlumni, ...state.alumni] }));
      },

      updateAlumni: (id, data) => {
        set(state => ({
          alumni: state.alumni.map(a => a.id === id ? { ...a, ...data } : a)
        }));
      },

      deleteAlumni: (id) => {
        set(state => ({
          alumni: state.alumni.filter(a => a.id !== id)
        }));
      }
    }),
    {
      name: 'alumni-portal-storage',
    }
  )
);
