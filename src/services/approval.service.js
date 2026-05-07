import api from './auth.service.js';

export const approvalService = {
  // Approve content
  approveContent: async (contentId) => {
    // Mock approval for demonstration
    console.log(`Mock approving content: ${contentId}`);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Return mock success response
    return { success: true, data: { message: 'Content approved successfully' } };

    try {
      const response = await api.post(`/approval/approve/${contentId}`);
      return { success: true, data: response.data };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to approve content';
      return { success: false, error: message };
    }
  },

  // Reject content
  rejectContent: async (contentId, reason) => {
    // Mock rejection for demonstration
    console.log(`Mock rejecting content: ${contentId}, reason: ${reason}`);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Return mock success response
    return { success: true, data: { message: 'Content rejected successfully' } };

    try {
      const response = await api.post(`/approval/reject/${contentId}`, { reason });
      return { success: true, data: response.data };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to reject content';
      return { success: false, error: message };
    }
  },

  // Get approval history
  getApprovalHistory: async (contentId) => {
    try {
      const response = await api.get(`/approval/history/${contentId}`);
      return { success: true, data: response.data };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch approval history';
      return { success: false, error: message };
    }
  },
};
