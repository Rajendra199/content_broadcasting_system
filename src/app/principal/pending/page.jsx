'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { contentService } from '@/services/content.service';
import { approvalService } from '@/services/approval.service';
import { USER_ROLES, formatDate } from '@/utils/validation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { CheckCircle, XCircle, Clock, Eye } from 'lucide-react';

const PendingApproval = () => {
  const [pendingContent, setPendingContent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedContent, setSelectedContent] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const fetchPendingContent = async () => {
      try {
        const result = await contentService.getPendingContent();
        if (result.success) {
          setPendingContent(result.data);
        } else {
          setError(result.error);
        }
      } catch {
        setError('Failed to fetch pending content');
      } finally {
        setLoading(false);
      }
    };

    fetchPendingContent();
  }, []);

  const handleApprove = async (contentId) => {
    setActionLoading(true);
    try {
      const result = await approvalService.approveContent(contentId);
      if (result.success) {
        setPendingContent(pendingContent.filter(item => item.id !== contentId));
      } else {
        setError(result.error);
      }
    } catch {
      setError('Failed to approve content');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      setError('Rejection reason is required');
      return;
    }

    setActionLoading(true);
    try {
      const result = await approvalService.rejectContent(selectedContent.id, rejectionReason);
      if (result.success) {
        setPendingContent(pendingContent.filter(item => item.id !== selectedContent.id));
        setIsRejectDialogOpen(false);
        setRejectionReason('');
        setSelectedContent(null);
      } else {
        setError(result.error);
      }
    } catch {
      setError('Failed to reject content');
    } finally {
      setActionLoading(false);
    }
  };

  const openRejectDialog = (content) => {
    setSelectedContent(content);
    setRejectionReason('');
    setIsRejectDialogOpen(true);
  };

  if (loading) {
    return (
      <ProtectedRoute requiredRole={USER_ROLES.PRINCIPAL}>
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute requiredRole={USER_ROLES.PRINCIPAL}>
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Pending Approvals</h1>
                <p className="text-sm text-gray-600">Review content awaiting approval</p>
              </div>
              <Button variant="outline" onClick={() => window.location.href = '/principal/dashboard'}>
                Back to Dashboard
              </Button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
              {error}
            </div>
          )}

          {pendingContent.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-16">
                <CheckCircle className="w-16 h-16 text-green-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">All caught up!</h3>
                <p className="text-gray-600 mb-4">No content pending approval</p>
                <Button variant="outline" onClick={() => window.location.href = '/principal/all-content'}>
                  View All Content
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {pendingContent.map((item) => (
                <Card key={item.id} className="overflow-hidden">
                  <div className="aspect-video bg-gray-100 relative">
                    {item.fileUrl ? (
                      <img
                        src={item.fileUrl}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Eye className="w-8 h-8 text-gray-400" />
                      </div>
                    )}
                    <div className="absolute top-2 right-2">
                      <Badge className="bg-yellow-100 text-yellow-800">
                        <Clock className="w-3 h-3 mr-1" />
                        Pending
                      </Badge>
                    </div>
                  </div>
                  <CardHeader>
                    <CardTitle className="text-lg">{item.title}</CardTitle>
                    <CardDescription>
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{item.subject}</span>
                        <span className="text-sm text-gray-500">
                          by {item.teacherName}
                        </span>
                      </div>
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {item.description && (
                        <p className="text-sm text-gray-600 line-clamp-2">
                          {item.description}
                        </p>
                      )}
                      <div className="text-xs text-gray-500 space-y-1">
                        <div className="flex items-center">
                          <Clock className="w-3 h-3 mr-1" />
                          Start: {formatDate(item.startTime)}
                        </div>
                        <div className="flex items-center">
                          <Clock className="w-3 h-3 mr-1" />
                          End: {formatDate(item.endTime)}
                        </div>
                        {item.rotationDuration && (
                          <div>
                            Duration: {item.rotationDuration}s
                          </div>
                        )}
                      </div>
                      <div className="flex space-x-2 pt-3">
                        <Button
                          size="sm"
                          onClick={() => handleApprove(item.id)}
                          disabled={actionLoading}
                          className="flex-1"
                        >
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => openRejectDialog(item)}
                          disabled={actionLoading}
                          className="flex-1"
                        >
                          <XCircle className="w-4 h-4 mr-1" />
                          Reject
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Reject Content</DialogTitle>
              <DialogDescription>
                Please provide a reason for rejecting &ldquo;{selectedContent?.title}&rdquo;
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="reason">Rejection Reason *</Label>
                <textarea
                  id="reason"
                  rows={4}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  placeholder="Enter rejection reason..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsRejectDialogOpen(false)}
                disabled={actionLoading}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleReject}
                disabled={actionLoading || !rejectionReason.trim()}
              >
                {actionLoading ? 'Rejecting...' : 'Reject Content'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </ProtectedRoute>
  );
};

export default PendingApproval;
