import Link from 'next/link';
import { Button } from '@eduvanta/ui';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 md:p-24">
      <div className="max-w-5xl w-full text-center">
        <h1 className="text-4xl md:text-6xl font-bold text-primary mb-6">
          Welcome to EduVanta
        </h1>
        <p className="text-xl md:text-2xl mb-12">
          A modern learning platform with gamification and interactive courses
        </p>
        
        <div className="flex flex-col md:flex-row gap-4 justify-center">
          <Link href="/auth/login">
            <Button size="lg">Login</Button>
          </Link>
          <Link href="/auth/register">
            <Button variant="outline" size="lg">Register</Button>
          </Link>
        </div>
        
        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8">
          <FeatureCard 
            title="Interactive Courses" 
            description="Engage with our interactive courses designed to make learning fun and effective."
            icon="📚"
          />
          <FeatureCard 
            title="Gamification" 
            description="Earn XP, badges, and climb the leaderboard as you progress through courses."
            icon="🏆"
          />
          <FeatureCard 
            title="Track Progress" 
            description="Monitor your learning journey with detailed progress tracking and analytics."
            icon="📊"
          />
        </div>
      </div>
    </main>
  );
}

function FeatureCard({ title, description, icon }: { title: string; description: string; icon: string }) {
  return (
    <div className="bg-white p-6 rounded-lg shadow-md border border-border hover:shadow-lg transition-shadow">
      <div className="text-4xl mb-4">{icon}</div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );
}