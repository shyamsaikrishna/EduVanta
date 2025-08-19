'use client';

import { useEffect, useState } from 'react';
import { Card } from '@eduvanta/ui';
import axios from '@/lib/api/auth';
import { toast } from 'sonner';

interface Badge {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  criteria: string;
  earnedAt: string | null;
}

export default function BadgesPage() {
  const [badges, setBadges] = useState<Badge[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchBadges = async () => {
      try {
        // Get user ID from local storage
        const userData = JSON.parse(localStorage.getItem('user') || '{}');
        if (!userData.id) {
          throw new Error('User ID not found');
        }

        // Fetch user's badges
        const response = await axios.get(`/gamification/badges/${userData.id}`);
        setBadges(response.data);
      } catch (error) {
        console.error('Failed to fetch badges:', error);
        toast.error('Failed to load badges. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchBadges();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="mt-2">Loading badges...</p>
        </div>
      </div>
    );
  }

  // Separate earned and unearned badges
  const earnedBadges = badges.filter(badge => badge.earnedAt);
  const unearnedBadges = badges.filter(badge => !badge.earnedAt);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">My Badges</h1>
        <p className="text-gray-600">Track your achievements and unlock new badges</p>
      </div>

      {/* Badge Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-primary">{earnedBadges.length}</div>
            <p className="text-sm text-gray-600">Badges Earned</p>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-gray-700">{unearnedBadges.length}</div>
            <p className="text-sm text-gray-600">Badges to Unlock</p>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">
              {badges.length > 0 ? Math.round((earnedBadges.length / badges.length) * 100) : 0}%
            </div>
            <p className="text-sm text-gray-600">Completion</p>
          </div>
        </Card>
      </div>

      {/* Earned Badges */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Earned Badges</h2>
        {earnedBadges.length === 0 ? (
          <Card className="p-6 text-center">
            <p className="text-gray-500">You haven't earned any badges yet. Complete courses and activities to earn badges!</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {earnedBadges.map(badge => (
              <BadgeCard key={badge.id} badge={badge} earned={true} />
            ))}
          </div>
        )}
      </div>

      {/* Badges to Unlock */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Badges to Unlock</h2>
        {unearnedBadges.length === 0 ? (
          <Card className="p-6 text-center">
            <p className="text-gray-500">Congratulations! You've earned all available badges.</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {unearnedBadges.map(badge => (
              <BadgeCard key={badge.id} badge={badge} earned={false} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function BadgeCard({ badge, earned }: { badge: Badge; earned: boolean }) {
  return (
    <Card className={`overflow-hidden ${earned ? '' : 'opacity-70'}`}>
      <div className="p-4 text-center">
        <div className="relative inline-block">
          <div className={`w-24 h-24 mx-auto mb-3 rounded-full flex items-center justify-center ${earned ? 'bg-primary-100' : 'bg-gray-100'}`}>
            {badge.imageUrl ? (
              <img 
                src={badge.imageUrl} 
                alt={badge.name} 
                className="w-16 h-16 object-contain"
              />
            ) : (
              <div className={`text-4xl ${earned ? 'text-primary-600' : 'text-gray-400'}`}>
                🏆
              </div>
            )}
          </div>
          {earned && (
            <div className="absolute -bottom-1 -right-1 bg-green-500 text-white rounded-full p-1">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
          )}
        </div>
        <h3 className="font-semibold text-lg mb-1">{badge.name}</h3>
        <p className="text-sm text-gray-600 mb-3">{badge.description}</p>
        {earned ? (
          <div className="text-xs text-green-600 font-medium">
            Earned on {new Date(badge.earnedAt!).toLocaleDateString()}
          </div>
        ) : (
          <div className="text-xs text-gray-500">
            <span className="font-medium">Criteria:</span> {badge.criteria}
          </div>
        )}
      </div>
    </Card>
  );
}