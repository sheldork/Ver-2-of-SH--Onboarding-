import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { toast } from 'sonner';
import { serverUrl, supabase } from '../../supabaseClient';
import AdminLayout from './AdminLayout';
import { Search, CheckCircle2, XCircle, Eye, X } from 'lucide-react';

export default function OnboardingRecords() {
  const [loading, setLoading] = useState(true);
  const [workmates, setWorkmates] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedWorkmate, setSelectedWorkmate] = useState<any>(null);
  const [quizAttempts, setQuizAttempts] = useState<any[]>([]);
  const [loadingAttempts, setLoadingAttempts] = useState(false);

  useEffect(() => {
    fetchWorkmates();
  }, []);

  const fetchWorkmates = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const response = await fetch(`${serverUrl}/admin/workmates`, {
        headers: { 'Authorization': `Bearer ${session.access_token}` }
      });

      const data = await response.json();

      if (response.ok) {
        setWorkmates(data.workmates || []);
      } else {
        toast.error('Failed to load records');
      }
    } catch (error) {
      console.error('Error fetching workmates:', error);
      toast.error('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const filteredWorkmates = workmates.filter(wm =>
    (wm.full_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (wm.department || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (wm.position || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const fetchQuizAttempts = async (workmateId: string) => {
    setLoadingAttempts(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const response = await fetch(`${serverUrl}/quiz/attempts/${workmateId}`, {
        headers: { 'Authorization': `Bearer ${session.access_token}` }
      });

      const data = await response.json();

      if (response.ok) {
        setQuizAttempts(data.attempts || []);
      } else {
        toast.error('Failed to load quiz attempts');
      }
    } catch (error) {
      console.error('Error fetching quiz attempts:', error);
      toast.error('An error occurred');
    } finally {
      setLoadingAttempts(false);
    }
  };

  const handleViewAttempts = (workmate: any) => {
    setSelectedWorkmate(workmate);
    fetchQuizAttempts(workmate.id);
  };

  const handleExport = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const response = await fetch(`${serverUrl}/admin/export`, {
        headers: { 'Authorization': `Bearer ${session.access_token}` }
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'onboarding-data.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        toast.success('Data exported successfully');
      } else {
        toast.error('Failed to export data');
      }
    } catch (error) {
      console.error('Error exporting data:', error);
      toast.error('An error occurred');
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Onboarding Records</h1>
            <p className="text-gray-600">View all workmate onboarding progress</p>
          </div>
          <Button
            onClick={handleExport}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Export Data
          </Button>
        </div>

        {selectedWorkmate && (
          <Card className="mb-6 border-2 border-yellow-400">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-2xl">Quiz Attempts - {selectedWorkmate.full_name}</CardTitle>
                <p className="text-sm text-gray-600 mt-1">{selectedWorkmate.position} • {selectedWorkmate.department}</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedWorkmate(null)}
              >
                <X className="w-5 h-5" />
              </Button>
            </CardHeader>
            <CardContent>
              {loadingAttempts ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
                  <p className="mt-4 text-gray-600">Loading attempts...</p>
                </div>
              ) : quizAttempts.length > 0 ? (
                <div className="space-y-4">
                  {quizAttempts.map((attempt, index) => (
                    <Card key={attempt.id} className={`${attempt.passed ? 'border-green-200' : 'border-red-200'}`}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <span className="text-lg font-bold">Attempt #{quizAttempts.length - index}</span>
                            {attempt.passed ? (
                              <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium flex items-center">
                                <CheckCircle2 className="w-4 h-4 mr-1" /> Passed
                              </span>
                            ) : (
                              <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-medium flex items-center">
                                <XCircle className="w-4 h-4 mr-1" /> Failed
                              </span>
                            )}
                          </div>
                          <div className="text-right">
                            <div className="text-2xl font-bold">{attempt.percentage}%</div>
                            <div className="text-sm text-gray-600">{attempt.score} correct</div>
                          </div>
                        </div>
                        <p className="text-sm text-gray-500 mb-3">
                          Taken on {new Date(attempt.created_at).toLocaleString()}
                        </p>
                        {attempt.quiz_answers && attempt.quiz_answers.length > 0 && (
                          <div className="mt-4 space-y-2">
                            <p className="font-semibold text-sm mb-2">Answers:</p>
                            {attempt.quiz_answers.map((answer: any, idx: number) => (
                              <div
                                key={idx}
                                className={`p-3 rounded-lg border ${
                                  answer.is_correct
                                    ? 'bg-green-50 border-green-200'
                                    : 'bg-red-50 border-red-200'
                                }`}
                              >
                                <div className="flex items-start justify-between">
                                  <div className="flex-1">
                                    <p className="font-medium text-sm mb-1">
                                      Q{idx + 1}: {answer.question?.question_text || 'Question'}
                                    </p>
                                    <p className="text-sm text-gray-700">
                                      Selected: {answer.selected_option?.option_text || 'N/A'}
                                    </p>
                                  </div>
                                  {answer.is_correct ? (
                                    <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 ml-2" />
                                  ) : (
                                    <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 ml-2" />
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  No quiz attempts found for this workmate
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder="Search by name, position, or department..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>All Records ({filteredWorkmates.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
                <p className="mt-4 text-gray-600">Loading records...</p>
              </div>
            ) : filteredWorkmates.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b bg-gray-50">
                      <th className="text-left py-3 px-4">Name</th>
                      <th className="text-left py-3 px-4">Position</th>
                      <th className="text-left py-3 px-4">Department</th>
                      <th className="text-left py-3 px-4">Step</th>
                      <th className="text-left py-3 px-4">Quiz</th>
                      <th className="text-left py-3 px-4">Status</th>
                      <th className="text-left py-3 px-4">Registered</th>
                      <th className="text-left py-3 px-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredWorkmates.map((workmate) => {
                      const progress = Array.isArray(workmate.onboarding_progress)
                        ? workmate.onboarding_progress[0]
                        : workmate.onboarding_progress;
                      const isCompleted = progress?.completed_at != null;

                      return (
                        <tr key={workmate.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4 font-medium">{workmate.full_name}</td>
                          <td className="py-3 px-4">{workmate.position}</td>
                          <td className="py-3 px-4">{workmate.department}</td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-sm">
                              {progress?.step_completed || 1} / 5
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            {progress?.quiz_passed ? (
                              <div className="flex items-center text-green-600">
                                <CheckCircle2 className="w-4 h-4 mr-1" />
                                <span className="text-sm">{progress.quiz_score || 0}</span>
                              </div>
                            ) : (
                              <div className="flex items-center text-gray-400">
                                <XCircle className="w-4 h-4 mr-1" />
                                <span className="text-sm">Not taken</span>
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            {isCompleted ? (
                              <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-sm font-medium">
                                Completed
                              </span>
                            ) : (
                              <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm font-medium">
                                In Progress
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-gray-600 text-sm">
                            {new Date(workmate.created_at).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-4">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleViewAttempts(workmate)}
                              className="flex items-center gap-1"
                            >
                              <Eye className="w-4 h-4" />
                              View Quiz
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                {searchTerm ? 'No records match your search' : 'No records found'}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}