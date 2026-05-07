import api from './auth.service.js';

// Mock data for demonstration
const mockContent = [
  {
    id: 'content-1',
    title: 'Introduction to Algebra',
    subject: 'Mathematics',
    description: 'Basic algebraic concepts and equations for beginners',
    fileUrl: 'https://via.placeholder.com/800x400/4F46E5/FFFFFF?text=Algebra+Lesson',
    startTime: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
    endTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), // 2 hours from now
    rotationDuration: 30,
    status: 'approved',
    teacherId: 'teacher-123',
    teacherName: 'John Teacher',
    rejectionReason: null
  },
  {
    id: 'content-2',
    title: 'Photosynthesis Process',
    subject: 'Science',
    description: 'Understanding how plants convert light energy into chemical energy',
    fileUrl: 'https://via.placeholder.com/800x400/10B981/FFFFFF?text=Photosynthesis',
    startTime: new Date(Date.now() + 1 * 60 * 60 * 1000).toISOString(), // 1 hour from now
    endTime: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(), // 3 hours from now
    rotationDuration: 45,
    status: 'pending',
    teacherId: 'teacher-123',
    teacherName: 'John Teacher',
    rejectionReason: null
  },
  {
    id: 'content-3',
    title: 'World War II Timeline',
    subject: 'History',
    description: 'Key events and dates from World War II',
    fileUrl: 'https://via.placeholder.com/800x400/DC2626/FFFFFF?text=WWII+Timeline',
    startTime: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4 hours ago
    endTime: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // 1 hour ago
    rotationDuration: 60,
    status: 'rejected',
    teacherId: 'teacher-123',
    teacherName: 'John Teacher',
    rejectionReason: 'Content needs more historical accuracy and additional sources'
  },
  {
    id: 'content-4',
    title: 'Shakespearean Sonnets',
    subject: 'English',
    description: 'Analysis of famous Shakespearean sonnets',
    fileUrl: 'https://via.placeholder.com/800x400/7C3AED/FFFFFF?text=Shakespeare+Sonnets',
    startTime: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // 1 hour ago
    endTime: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(), // 4 hours from now
    rotationDuration: 25,
    status: 'approved',
    teacherId: 'teacher-123',
    teacherName: 'John Teacher',
    rejectionReason: null
  }
];

export const contentService = {
  // Upload content
  uploadContent: async (formData) => {
    try {
      const response = await api.post('/content/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return { success: true, data: response.data };
    } catch (error) {
      const message = error.response?.data?.message || 'Upload failed';
      return { success: false, error: message };
    }
  },

  // Get teacher's content
  getMyContent: async (teacherId) => {
    // Return mock data for demonstration
    const teacherContent = mockContent.filter(content => content.teacherId === teacherId);
    if (teacherContent.length > 0) {
      return { success: true, data: teacherContent };
    }

    try {
      const response = await api.get(`/content/teacher/${teacherId}`);
      return { success: true, data: response.data };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch content';
      return { success: false, error: message };
    }
  },

  // Get all content (for principal)
  getAllContent: async (filters = {}) => {
    // Return mock data for demonstration
    let filteredContent = [...mockContent];
    
    if (filters.status) {
      filteredContent = filteredContent.filter(content => content.status === filters.status);
    }
    
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filteredContent = filteredContent.filter(content => 
        content.title.toLowerCase().includes(searchLower) ||
        content.subject.toLowerCase().includes(searchLower) ||
        content.teacherName.toLowerCase().includes(searchLower)
      );
    }
    
    if (filteredContent.length > 0) {
      return { success: true, data: filteredContent };
    }

    try {
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.search) params.append('search', filters.search);
      if (filters.page) params.append('page', filters.page);
      if (filters.limit) params.append('limit', filters.limit);

      const response = await api.get(`/content/all?${params}`);
      return { success: true, data: response.data };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch content';
      return { success: false, error: message };
    }
  },

  // Get pending content (for principal)
  getPendingContent: async () => {
    // Return mock data for demonstration
    const pendingContent = mockContent.filter(content => content.status === 'pending');
    if (pendingContent.length > 0) {
      return { success: true, data: pendingContent };
    }

    try {
      const response = await api.get('/content/pending');
      return { success: true, data: response.data };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch pending content';
      return { success: false, error: message };
    }
  },

  // Get content statistics
  getContentStats: async (userId, role) => {
    // Return mock data for demonstration
    const userContent = mockContent.filter(content => 
      role === 'principal' ? true : content.teacherId === userId
    );
    
    const stats = {
      total: userContent.length,
      pending: userContent.filter(c => c.status === 'pending').length,
      approved: userContent.filter(c => c.status === 'approved').length,
      rejected: userContent.filter(c => c.status === 'rejected').length,
    };
    
    if (userContent.length > 0 || role === 'principal') {
      return { success: true, data: stats };
    }

    try {
      const endpoint = role === 'principal' ? '/content/stats/principal' : `/content/stats/teacher/${userId}`;
      const response = await api.get(endpoint);
      return { success: true, data: response.data };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch statistics';
      return { success: false, error: message };
    }
  },

  // Get live content for public page
  getLiveContent: async (teacherId) => {
    // Return mock data for demonstration
    const now = new Date();
    const liveContent = mockContent.filter(content => {
      const start = new Date(content.startTime);
      const end = new Date(content.endTime);
      return content.teacherId === teacherId && 
             content.status === 'approved' && 
             now >= start && now <= end;
    });
    
    if (liveContent.length > 0) {
      return { success: true, data: liveContent };
    }

    try {
      const response = await api.get(`/content/live/${teacherId}`);
      return { success: true, data: response.data };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch live content';
      return { success: false, error: message };
    }
  },

  // Get content by ID
  getContentById: async (contentId) => {
    try {
      const response = await api.get(`/content/${contentId}`);
      return { success: true, data: response.data };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch content';
      return { success: false, error: message };
    }
  },
};
