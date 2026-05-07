'use client';

import { useState, useEffect, useMemo } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { contentService } from '@/services/content.service';
import { USER_ROLES, CONTENT_STATUS, formatDate, getContentStatus } from '@/utils/validation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Filter, Clock, CheckCircle, XCircle, Calendar, Eye } from 'lucide-react';

const AllContent = () => {
  const [content, setContent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const result = await contentService.getAllContent();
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

    fetchContent();
  }, []);

  const filteredContent = useMemo(() => {
    let filtered = content;

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(item => {
        const currentStatus = getContentStatus(item.startTime, item.endTime, item.status);
        return currentStatus === statusFilter;
      });
    }

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.teacherName?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    return filtered;
  }, [content, searchTerm, statusFilter]);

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
                <h1 className="text-2xl font-bold text-gray-900">All Content</h1>
                <p className="text-sm text-gray-600">View and filter all content</p>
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

          {/* Filters */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      placeholder="Search by title, subject, or teacher..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="w-full sm:w-48">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger>
                      <Filter className="w-4 h-4 mr-2" />
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value={CONTENT_STATUS.PENDING}>Pending</SelectItem>
                      <SelectItem value={CONTENT_STATUS.APPROVED}>Approved</SelectItem>
                      <SelectItem value={CONTENT_STATUS.REJECTED}>Rejected</SelectItem>
                      <SelectItem value="scheduled">Scheduled</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="expired">Expired</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {filteredContent.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-16">
                <Filter className="w-16 h-16 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No content found</h3>
                <p className="text-gray-600 mb-4">
                  {content.length === 0 
                    ? 'No content has been uploaded yet' 
                    : 'Try adjusting your filters'
                  }
                </p>
                {searchTerm || statusFilter !== 'all' ? (
                  <Button variant="outline" onClick={() => {
                    setSearchTerm('');
                    setStatusFilter('all');
                  }}>
                    Clear Filters
                  </Button>
                ) : null}
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredContent.map((item) => (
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
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{item.subject}</span>
                        <span className="text-sm text-gray-500">
                          {item.teacherName}
                        </span>
                      </div>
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

          {/* Results count */}
          <div className="mt-6 text-center text-sm text-gray-600">
            Showing {filteredContent.length} of {content.length} items
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default AllContent;
