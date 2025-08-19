'use client';

import { useEffect, useState } from 'react';
import { Card } from '@eduvanta/ui';
import axios from '@/lib/api/auth';
import { toast } from 'sonner';

interface LeaderboardUser {
  id: string;
  firstName: string;
  lastName: string;
  profileImage: string | null;
  xp: number;
  rank: number;
}

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [userRank, setUserRank] = useState<LeaderboardUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        // Fetch leaderboard data
        const response = await axios.get('/gamification/leaderboard');
        setLeaderboard(response.data);

        // Fetch current user's data
        const userData = JSON.parse(localStorage.getItem('user') || '{}');
        if (userData.id) {
          const userRankResponse = await axios.get(`/gamification/rank/${userData.id}`);
          const userRankData = userRankResponse.data;
          
          setUserRank({
            id: userData.id,
            firstName: userData.firstName,
            lastName: userData.lastName,
            profileImage: userData.profileImage,
            xp: userRankData.xp,
            rank: userRankData.rank
          });
        }
      } catch (error) {
        console.error('Failed to fetch leaderboard:', error);
        toast.error('Failed to load leaderboard. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="mt-2">Loading leaderboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Leaderboard</h1>
        <p className="text-gray-600">See how you rank against other learners</p>
      </div>

      {/* User's Rank Card */}
      {userRank && (
        <Card className="p-6 bg-primary-50 border border-primary-100">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="relative">
                {userRank.profileImage ? (
                  <img 
                    src={userRank.profileImage} 
                    alt={`${userRank.firstName} ${userRank.lastName}`} 
                    className="h-16 w-16 rounded-full object-cover"
                  />
                ) : (
                  <div className="h-16 w-16 rounded-full bg-primary-200 flex items-center justify-center">
                    <span className="text-xl font-medium text-primary-700">
                      {userRank.firstName.charAt(0)}{userRank.lastName.charAt(0)}
                    </span>
                  </div>
                )}
                <div className="absolute -bottom-1 -right-1 flex items-center justify-center h-8 w-8 rounded-full bg-primary text-white text-sm font-bold border-2 border-white">
                  {userRank.rank}
                </div>
              </div>
            </div>
            <div className="ml-6">
              <h2 className="text-xl font-semibold">
                {userRank.firstName} {userRank.lastName}
              </h2>
              <div className="flex items-center mt-1">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-yellow-500" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                <span className="ml-1 text-lg font-bold">{userRank.xp} XP</span>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Leaderboard Table */}
      <Card className="overflow-hidden">
        <div className="bg-gray-50 px-6 py-4 border-b">
          <h3 className="font-semibold">Top Learners</h3>
        </div>
        <div className="divide-y">
          {leaderboard.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              No leaderboard data available yet.
            </div>
          ) : (
            leaderboard.map((user, index) => (
              <div 
                key={user.id} 
                className={`p-4 flex items-center ${user.id === userRank?.id ? 'bg-primary-50' : ''}`}
              >
                <div className="flex-shrink-0 w-12 text-center">
                  <div className={`inline-flex items-center justify-center h-8 w-8 rounded-full ${getRankBadgeStyle(user.rank)}`}>
                    {user.rank}
                  </div>
                </div>
                <div className="flex-shrink-0 ml-4">
                  {user.profileImage ? (
                    <img 
                      src={user.profileImage} 
                      alt={`${user.firstName} ${user.lastName}`} 
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                      <span className="text-sm font-medium text-gray-600">
                        {user.firstName.charAt(0)}{user.lastName.charAt(0)}
                      </span>
                    </div>
                  )}
                </div>
                <div className="ml-4 flex-grow">
                  <div className="font-medium">
                    {user.firstName} {user.lastName}
                  </div>
                </div>
                <div className="flex-shrink-0 flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-yellow-500" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  <span className="ml-1 font-bold">{user.xp} XP</span>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* Gamification Info */}
      <Card className="p-6">
        <h3 className="font-semibold mb-4">How to Earn XP</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="text-2xl mb-2">📚</div>
            <h4 className="font-medium mb-1">Complete Lessons</h4>
            <p className="text-sm text-gray-600">Earn XP for each lesson you complete in a course.</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="text-2xl mb-2">✅</div>
            <h4 className="font-medium mb-1">Pass Quizzes</h4>
            <p className="text-sm text-gray-600">Earn bonus XP when you successfully pass course quizzes.</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="text-2xl mb-2">🎓</div>
            <h4 className="font-medium mb-1">Complete Courses</h4>
            <p className="text-sm text-gray-600">Earn a large XP bonus when you complete an entire course.</p>
          </div>
        </div>
      </Card>
    </div>
  );
}

function getRankBadgeStyle(rank: number): string {
  if (rank === 1) {
    return 'bg-yellow-100 text-yellow-800 border border-yellow-300';
  } else if (rank === 2) {
    return 'bg-gray-100 text-gray-800 border border-gray-300';
  } else if (rank === 3) {
    return 'bg-amber-100 text-amber-800 border border-amber-300';
  } else {
    return 'bg-white text-gray-600 border border-gray-200';
  }
}