'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { contentService } from '@/services/content.service';
import { formatDate, getContentStatus, CONTENT_STATUS } from '@/utils/validation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Eye, Clock, Calendar, RefreshCw, Tv } from 'lucide-react';

const LivePage = () => {
  const params = useParams();
  const teacherId = params.teacherId;
  const [liveContent, setLiveContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastRefresh, setLastRefresh] = useState(new Date());

  useEffect(() => {
    const fetchLiveContent = async () => {
      try {
        const result = await contentService.getLiveContent(teacherId);
        if (result.success) {
          setLiveContent(result.data);
        } else {
          setError(result.error);
        }
      } catch {
        setError('Failed to fetch live content');
      } finally {
        setLoading(false);
        setLastRefresh(new Date());
      }
    };

    fetchLiveContent();

    // Set up auto-refresh every 30 seconds
    const interval = setInterval(fetchLiveContent, 30000);

    return () => clearInterval(interval);
  }, [teacherId]);

  const handleRefresh = () => {
    setLoading(true);
    const fetchLiveContent = async () => {
      try {
        const result = await contentService.getLiveContent(teacherId);
        if (result.success) {
          setLiveContent(result.data);
          setError('');
        } else {
          setError(result.error);
        }
      } catch {
        setError('Failed to fetch live content');
      } finally {
        setLoading(false);
        setLastRefresh(new Date());
      }
    };

    fetchLiveContent();
  };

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
        icon: Eye,
        text: 'Active',
        className: 'bg-green-100 text-green-800',
      },
      [CONTENT_STATUS.REJECTED]: {
        variant: 'destructive',
        icon: Clock,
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
        text: 'Live Now',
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

  if (loading && !liveContent) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <Tv className="w-8 h-8 text-blue-600 mr-3" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Live Content</h1>
                <p className="text-sm text-gray-600">
                  Teacher ID: {teacherId} • Auto-refresh every 30 seconds
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-xs text-gray-500">
                Last updated: {lastRefresh.toLocaleTimeString()}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                disabled={loading}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        {!liveContent || liveContent.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Tv className="w-16 h-16 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No content available</h3>
              <p className="text-gray-600 mb-4">
                There is currently no active content for this teacher
              </p>
              <Button variant="outline" onClick={handleRefresh} disabled={loading}>
                <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Check Again
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {liveContent.map((item) => (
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
                      <Eye className="w-16 h-16 text-gray-400" />
                    </div>
                  )}
                  <div className="absolute top-4 right-4">
                    {getStatusBadge(item.status, item.startTime, item.endTime)}
                  </div>
                  {getContentStatus(item.startTime, item.endTime, item.status) === 'active' && (
                    <div className="absolute top-4 left-4">
                      <Badge className="bg-red-600 text-white animate-pulse">
                        <Eye className="w-3 h-3 mr-1" />
                        LIVE
                      </Badge>
                    </div>
                  )}
                </div>
                <CardHeader>
                  <CardTitle className="text-xl">{item.title}</CardTitle>
                  <CardDescription>
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-lg">{item.subject}</span>
                      <span className="text-sm text-gray-500">
                        by {item.teacherName}
                      </span>
                    </div>
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {item.description && (
                      <p className="text-gray-700">{item.description}</p>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center text-gray-600">
                        <Calendar className="w-4 h-4 mr-2" />
                        <span>Start: {formatDate(item.startTime)}</span>
                      </div>
                      <div className="flex items-center text-gray-600">
                        <Calendar className="w-4 h-4 mr-2" />
                        <span>End: {formatDate(item.endTime)}</span>
                      </div>
                      {item.rotationDuration && (
                        <div className="flex items-center text-gray-600">
                          <Clock className="w-4 h-4 mr-2" />
                          <span>Duration: {item.rotationDuration}s</span>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Auto-refresh indicator */}
        <div className="mt-8 text-center">
          <div className="inline-flex items-center text-sm text-gray-500">
            <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
            Auto-refreshing every 30 seconds
          </div>
        </div>
      </div>
    </div>
  );
};

export default LivePage;
