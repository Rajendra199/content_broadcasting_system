'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { contentService } from '@/services/content.service';
import { USER_ROLES, CONTENT_STATUS, formatDate, getContentStatus } from '@/utils/validation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Upload, Eye, Clock, CheckCircle, XCircle, Calendar } from 'lucide-react';

const MyContent = () => {
  const { user } = useAuth();
  const router = useRouter();
  const [content, setContent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const result = await contentService.getMyContent(user.id);
        if (result.success) {
          setContent(result.data);
        } else {
          setError(result.error);
        }
      } catch {
        setError('Failed to fetch content');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchContent();
    }
  }, [user]);

  const getStatusBadge = (status, startTime, endTime) => {
    const currentStatus = getContentStatus(startTime, endTime, status);
    
    const statusConfig = {
      [CONTENT_STATUS.PENDING]: {
        variant: 'secondary',
        icon: Clock,
        text: 'Pending',
        className: 'bg-yellow-100 text-yellow-800',
      },
      [CONTENT_STATUS.APPROVED]: {
        variant: 'default',
        icon: CheckCircle,
        text: 'Approved',
        className: 'bg-green-100 text-green-800',
      },
      [CONTENT_STATUS.REJECTED]: {
        variant: 'destructive',
        icon: XCircle,
        text: 'Rejected',
        className: 'bg-red-100 text-red-800',
      },
      scheduled: {
        variant: 'outline',
        icon: Calendar,
        text: 'Scheduled',
        className: 'bg-blue-100 text-blue-800',
      },
      active: {
        variant: 'default',
        icon: Eye,
        text: 'Active',
        className: 'bg-green-100 text-green-800',
      },
      expired: {
        variant: 'secondary',
        icon: Clock,
        text: 'Expired',
        className: 'bg-gray-100 text-gray-800',
      },
    };

    const config = statusConfig[currentStatus] || statusConfig[CONTENT_STATUS.PENDING];
    const Icon = config.icon;

    return (
      <Badge className={config.className}>
        <Icon className="w-3 h-3 mr-1" />
        {config.text}
      </Badge>
    );
  };

  if (loading) {
    return (
      <ProtectedRoute requiredRole={USER_ROLES.TEACHER}>
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute requiredRole={USER_ROLES.TEACHER}>
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">My Content</h1>
                <p className="text-sm text-gray-600">Manage your uploaded content</p>
              </div>
              <Button onClick={() => router.push('/teacher/upload')}>
                <Upload className="w-4 h-4 mr-2" />
                Upload New Content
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

          {content.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-16">
                <Upload className="w-16 h-16 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No content yet</h3>
                <p className="text-gray-600 mb-4">Upload your first content to get started</p>
                <Button onClick={() => router.push('/teacher/upload')}>
                  Upload Content
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {content.map((item) => (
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
                      {getStatusBadge(item.status, item.startTime, item.endTime)}
                    </div>
                  </div>
                  <CardHeader>
                    <CardTitle className="text-lg">{item.title}</CardTitle>
                    <CardDescription>
                      <span className="font-medium">{item.subject}</span>
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {item.description && (
                        <p className="text-sm text-gray-600 line-clamp-2">
                          {item.description}
                        </p>
                      )}
                      <div className="text-xs text-gray-500 space-y-1">
                        <div className="flex items-center">
                          <Calendar className="w-3 h-3 mr-1" />
                          Start: {formatDate(item.startTime)}
                        </div>
                        <div className="flex items-center">
                          <Calendar className="w-3 h-3 mr-1" />
                          End: {formatDate(item.endTime)}
                        </div>
                        {item.rotationDuration && (
                          <div>
                            Duration: {item.rotationDuration}s
                          </div>
                        )}
                      </div>
                      {item.status === CONTENT_STATUS.REJECTED && item.rejectionReason && (
                        <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700">
                          <strong>Rejection Reason:</strong> {item.rejectionReason}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default MyContent;
