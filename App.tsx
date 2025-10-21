import React, { useState, useMemo, useCallback } from 'react';
import type { User, Activity, Reward } from './types';
import { Role, KycStatus, ActivityStatus } from './types';
import Header from './components/Header';
import TeenDashboard from './components/TeenDashboard';
import NgoDashboard from './components/NgoDashboard';
import { StarIcon, CameraIcon, ShieldCheckIcon, GiftIcon, HandHeartIcon, AwardIcon, UsersIcon } from './components/Icons';
import Card from './components/shared/Card';

// --- MOCK DATA ---
const INITIAL_USERS: User[] = [
  { id: 1, name: 'Alex Johnson', age: 16, email: 'alex@teen.com', role: Role.TEEN, points: 88, badges: ['Community Helper'], parent_email: 'parent@email.com', profile_photo_url: 'https://picsum.photos/seed/people_1/200', govt_id_url: 'https://picsum.photos/seed/id_1/400/250', kyc_status: KycStatus.VERIFIED },
  { id: 2, name: 'Maria Garcia', age: 17, email: 'maria@teen.com', role: Role.TEEN, points: 0, badges: [], parent_email: 'parent2@email.com', profile_photo_url: 'https://picsum.photos/seed/people_2/200', govt_id_url: 'https://picsum.photos/seed/id_2/400/250', kyc_status: KycStatus.PENDING },
  { id: 3, name: 'Sam Chen', age: 15, email: 'sam@teen.com', role: Role.TEEN, points: 115, badges: ['Top Contributor'], parent_email: 'parent3@email.com', profile_photo_url: 'https://picsum.photos/seed/people_3/200', govt_id_url: 'https://picsum.photos/seed/id_3/400/250', kyc_status: KycStatus.VERIFIED },
  { id: 4, name: 'Jane Doe (NGO)', age: 34, email: 'jane@ngo.com', role: Role.NGO, points: 0, badges: [], parent_email: '', profile_photo_url: 'https://picsum.photos/seed/people_4/200', govt_id_url: '', kyc_status: KycStatus.VERIFIED },
];

const INITIAL_ACTIVITIES: Activity[] = [
  { id: 1, user_id: 1, title: 'Golden Gate Park Cleanup', description: 'Cleaned up the local park with friends.', category: 'Community Cleaning', proof_photo_url: 'https://picsum.photos/seed/nature_1/400', selfie_photo_url: 'https://picsum.photos/seed/group_1/400', status: ActivityStatus.APPROVED, points: 20, lat: 37.7699, lng: -122.4661 },
  { id: 2, user_id: 1, title: 'Tree Planting Drive', description: 'Planted 10 saplings in the community garden.', category: 'Tree Plantation', proof_photo_url: 'https://picsum.photos/seed/nature_2/400', selfie_photo_url: 'https://picsum.photos/seed/group_2/400', status: ActivityStatus.PENDING, points: 15, lat: 37.798, lng: -122.47 },
  { id: 3, user_id: 3, title: 'Helped at Senior Center', description: 'Read books to residents at the local senior center.', category: 'Helping the Elderly', proof_photo_url: 'https://picsum.photos/seed/community_1/400', selfie_photo_url: 'https://picsum.photos/seed/group_3/400', status: ActivityStatus.PENDING, points: 25, lat: 37.7598, lng: -122.4149 },
  { id: 4, user_id: 3, title: 'Beach Cleanup at Ocean Beach', description: 'Collected trash along the shoreline.', category: 'Community Cleaning', proof_photo_url: 'https://picsum.photos/seed/nature_3/400', selfie_photo_url: 'https://picsum.photos/seed/group_4/400', status: ActivityStatus.APPROVED, points: 30, lat: 37.7597, lng: -122.5106 },
  { id: 5, user_id: 1, title: 'Food Bank Volunteering', description: 'Sorted and packed food for distribution.', category: 'Community Services', proof_photo_url: 'https://picsum.photos/seed/community_2/400', selfie_photo_url: 'https://picsum.photos/seed/group_5/400', status: ActivityStatus.APPROVED, points: 22, lat: 37.778, lng: -122.39 },
  { id: 6, user_id: 2, title: 'Community Garden Tending', description: 'Watered plants and pulled weeds.', category: 'Environmental', proof_photo_url: 'https://picsum.photos/seed/nature_4/400', selfie_photo_url: 'https://picsum.photos/seed/group_6/400', status: ActivityStatus.PENDING, points: 18, lat: 37.785, lng: -122.420 },
  { id: 7, user_id: 3, title: 'Animal Shelter Support', description: 'Walked dogs at the local shelter.', category: 'Animal Welfare', proof_photo_url: 'https://picsum.photos/seed/animal_1/400', selfie_photo_url: 'https://picsum.photos/seed/group_7/400', status: ActivityStatus.APPROVED, points: 28, lat: 37.74, lng: -122.43 },
  { id: 8, user_id: 1, title: 'Library Book Sorting', description: 'Helped organize books at the public library.', category: 'Education', proof_photo_url: 'https://picsum.photos/seed/community_3/400', selfie_photo_url: 'https://picsum.photos/seed/group_8/400', status: ActivityStatus.APPROVED, points: 12, lat: 37.77, lng: -122.44 },
  { id: 9, user_id: 3, title: 'Presidio Restoration', description: 'Removed invasive plants from a park area.', category: 'Environmental', proof_photo_url: 'https://picsum.photos/seed/nature_5/400', selfie_photo_url: 'https://picsum.photos/seed/group_9/400', status: ActivityStatus.APPROVED, points: 35, lat: 37.79, lng: -122.475 },
  { id: 10, user_id: 2, title: 'Painted a Mural', description: 'Helped paint a community mural downtown.', category: 'Arts & Culture', proof_photo_url: 'https://picsum.photos/seed/art_1/400', selfie_photo_url: 'https://picsum.photos/seed/group_10/400', status: ActivityStatus.PENDING, points: 25, lat: 37.78, lng: -122.41 },
  { id: 11, user_id: 1, title: 'Fundraising Bake Sale', description: 'Sold baked goods for a local charity.', category: 'Fundraising', proof_photo_url: 'https://picsum.photos/seed/food_1/400', selfie_photo_url: 'https://picsum.photos/seed/group_11/400', status: ActivityStatus.APPROVED, points: 19, lat: 37.76, lng: -122.425 },
  { id: 12, user_id: 3, title: 'Tutored Younger Students', description: 'Helped elementary students with their homework.', category: 'Education', proof_photo_url: 'https://picsum.photos/seed/community_4/400', selfie_photo_url: 'https://picsum.photos/seed/group_12/400', status: ActivityStatus.APPROVED, points: 22, lat: 37.75, lng: -122.48 },
  { id: 13, user_id: 2, title: 'Charity Run', description: 'Participated in a 5k run for charity.', category: 'Fundraising', proof_photo_url: 'https://picsum.photos/seed/sport_1/400', selfie_photo_url: 'https://picsum.photos/seed/group_13/400', status: ActivityStatus.PENDING, points: 20, lat: 37.77, lng: -122.455 },
  { id: 14, user_id: 1, title: 'Neighborhood Watch Patrol', description: 'Joined a patrol in the evening.', category: 'Community Safety', proof_photo_url: 'https://picsum.photos/seed/community_5/400', selfie_photo_url: 'https://picsum.photos/seed/group_14/400', status: ActivityStatus.APPROVED, points: 15, lat: 37.789, lng: -122.434 },
  { id: 15, user_id: 3, title: 'Co-op Grocery Bagging', description: 'Helped bag groceries at the local co-op.', category: 'Community Service', proof_photo_url: 'https://picsum.photos/seed/community_6/400', selfie_photo_url: 'https://picsum.photos/seed/group_15/400', status: ActivityStatus.PENDING, points: 15, lat: 37.765, lng: -122.415 },
];

const INITIAL_REWARDS: Reward[] = [
    { id: 1, name: '$5 McDonald\'s Gift Card', description: 'Enjoy a meal on us at McDonald\'s.', cost: 50, imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/McDonald%27s_Golden_Arches.svg/240px-McDonald%27s_Golden_Arches.svg.png' },
    { id: 2, name: '$10 Starbucks Gift Card', description: 'Treat yourself to your favorite coffee or snack.', cost: 100, imageUrl: 'https://upload.wikimedia.org/wikipedia/en/thumb/d/d3/Starbucks_Corporation_Logo_2011.svg/240px-Starbucks_Corporation_Logo_2011.svg.png' },
    { id: 3, name: 'One Month Spotify Premium', description: 'Enjoy ad-free music for a whole month (~$10 value).', cost: 100, imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/84/Spotify_icon.svg/240px-Spotify_icon.svg.png' },
    { id: 4, name: 'Movie Ticket Voucher', description: 'One free movie ticket at any partner cinema (up to $12 value).', cost: 120, imageUrl: 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?q=80&w=400&auto=format&fit=crop' },
    { id: 5, name: '$15 Zara Gift Card', description: 'Upgrade your style with a gift card for Zara.', cost: 150, imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fd/Zara_Logo.svg/512px-Zara_Logo.svg.png' },
    { id: 6, name: '$15 Bookstore Gift Card', description: 'A $15 gift card for your favorite bookstore.', cost: 150, imageUrl: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?q=80&w=400&auto=format&fit=crop' },
];

const LandingPage: React.FC = () => {
  const FloatingCard: React.FC<{imgSrc: string, text: string, delay: string, className?: string}> = ({imgSrc, text, delay, className}) => (
    <div 
      className={`animate-float absolute p-3 bg-white/60 backdrop-blur-lg rounded-xl shadow-lg border border-white/30 flex items-center space-x-3 ${className}`}
      style={{ animationDelay: delay }}
    >
      <img src={imgSrc} className="w-10 h-10 rounded-full object-cover border-2 border-white" />
      <p className="text-sm font-semibold text-gray-700">{text}</p>
    </div>
  );

  // FIX: The `icon` prop type was too generic. Made it more specific to `React.ReactElement<{ className?: string }>`
  // to inform TypeScript that the cloned element accepts a `className` prop, resolving the type error.
  const StepCard: React.FC<{icon: React.ReactElement<{ className?: string }>, title: string, description: string}> = ({icon, title, description}) => (
    <div className="bg-white/50 backdrop-blur-sm p-8 rounded-2xl text-center border border-white/20 shadow-sm transition-all hover:shadow-lg hover:-translate-y-1">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-emerald-100 to-green-200 mb-4">
        {React.cloneElement(icon, { className: 'w-8 h-8 text-[var(--primary-accent)]' })}
      </div>
      <h3 className="text-xl font-bold mb-2">{title}</h3>
      <p className="text-[var(--text-secondary)] text-sm">{description}</p>
    </div>
  );

  return (
    <div className="animate-fadeIn">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 grid md:grid-cols-2 gap-12 items-center">
          <div className="text-center md:text-left">
            <h1 className="text-5xl md:text-6xl font-extrabold tracking-tighter text-gray-900">
              Where Your Good Deeds <br/>
              <span className="text-[var(--primary-accent)]">Get Rewarded.</span>
            </h1>
            <p className="mt-6 max-w-xl mx-auto md:mx-0 text-lg text-[var(--text-secondary)]">
              We believe every act of kindness matters. Teens for Good is a platform that connects you with meaningful volunteer opportunities, verifies your hard work with real NGOs, and rewards you with points you can actually use.
            </p>
             <p className="mt-8 font-semibold text-gray-600">
              Ready to see your impact? Select a profile to begin.
            </p>
          </div>
          <div className="relative h-96 hidden md:block">
             <FloatingCard imgSrc="https://picsum.photos/seed/people_1/200" text="Alex just planted 10 trees!" delay="0s" className="top-8 left-1/4" />
             <FloatingCard imgSrc="https://picsum.photos/seed/people_3/200" text="Sam earned 25 points!" delay="-2s" className="top-1/3 right-0" />
             <FloatingCard imgSrc="https://picsum.photos/seed/people_2/200" text="Maria is cleaning the beach!" delay="-4s" className="bottom-1/4 left-0" />
          </div>
        </div>
      </section>
      
      {/* How it works */}
      <section className="py-20 bg-gray-500/5">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold tracking-tight">It's as easy as...</h2>
            <p className="mt-3 text-lg text-[var(--text-secondary)]">A simple path from action to reward.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <StepCard icon={<HandHeartIcon/>} title="1. Do Good" description="Find a cause you're passionate about, complete an activity, and make a real difference in your community." />
            <StepCard icon={<CameraIcon/>} title="2. Get Verified" description="Snap a few photos as proof of your work and submit them through the app for verification by our partner NGOs." />
            <StepCard icon={<GiftIcon/>} title="3. Earn Rewards" description="Once approved, you'll get points for your efforts. Redeem them for awesome gift cards, vouchers, and more!" />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-10 text-center">
            <div>
              <AwardIcon className="w-12 h-12 text-[var(--primary-accent)] mx-auto mb-4"/>
              <h3 className="text-xl font-bold">Tangible Rewards</h3>
              <p className="mt-2 text-[var(--text-secondary)]">Your hard work deserves recognition. Choose from a curated list of rewards you'll actually want.</p>
            </div>
            <div>
              <ShieldCheckIcon className="w-12 h-12 text-[var(--primary-accent)] mx-auto mb-4"/>
              <h3 className="text-xl font-bold">Verified Impact</h3>
              <p className="mt-2 text-[var(--text-secondary)]">Every activity is verified by registered NGOs, ensuring your contributions are genuine and meaningful.</p>
            </div>
            <div>
              <UsersIcon className="w-12 h-12 text-[var(--primary-accent)] mx-auto mb-4"/>
              <h3 className="text-xl font-bold">Thriving Community</h3>
              <p className="mt-2 text-[var(--text-secondary)]">Connect with other teens who are passionate about making a difference. Share stories and inspire each other.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
       <section className="py-20 bg-gray-500/5">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold tracking-tight">Hear from our community</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <Card className="p-8">
              <p className="text-lg text-[var(--text-secondary)]">"I love seeing my points add up! It's so motivating to see my volunteer hours turn into a Starbucks card. It feels like a real thank you for the work I'm doing."</p>
              <div className="flex items-center mt-6">
                <img src="https://picsum.photos/seed/people_1/200" className="w-12 h-12 rounded-full object-cover"/>
                <div className="ml-4">
                  <p className="font-bold">Alex J.</p>
                  <p className="text-sm text-[var(--text-secondary)]">Verified Teen Volunteer</p>
                </div>
              </div>
            </Card>
            <Card className="p-8">
              <p className="text-lg text-[var(--text-secondary)]">"As an NGO, verifying activities on this platform is incredibly straightforward. It helps us connect with a new generation of volunteers and see the amazing work they're accomplishing."</p>
              <div className="flex items-center mt-6">
                <img src="https://picsum.photos/seed/people_4/200" className="w-12 h-12 rounded-full object-cover"/>
                <div className="ml-4">
                  <p className="font-bold">Jane Doe</p>
                  <p className="text-sm text-[var(--text-secondary)]">NGO Partner</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
};


const App: React.FC = () => {
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [activities, setActivities] = useState<Activity[]>(INITIAL_ACTIVITIES);
  const [rewards] = useState<Reward[]>(INITIAL_REWARDS);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const handleLogin = useCallback((userId: number) => {
    const user = users.find(u => u.id === userId);
    setCurrentUser(user || null);
  }, [users]);

  const handleLogout = useCallback(() => {
    setCurrentUser(null);
  }, []);
  
  const findUserById = useCallback((id: number): User | undefined => users.find(u => u.id === id), [users]);

  const handleApproveKyc = useCallback((userId: number) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, kyc_status: KycStatus.VERIFIED } : u));
  }, []);
  
  const handleRejectKyc = useCallback((userId: number) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, kyc_status: KycStatus.REJECTED } : u));
  }, []);
  
  const handleApproveActivity = useCallback((activityId: number) => {
    let activityToApprove: Activity | undefined;
    
    setActivities(prev => prev.map(a => {
      if (a.id === activityId) {
        activityToApprove = a;
        return { ...a, status: ActivityStatus.APPROVED };
      }
      return a;
    }));

    if (activityToApprove) {
        const { user_id, points } = activityToApprove;
        setUsers(prevUsers => prevUsers.map(u => 
            u.id === user_id ? { ...u, points: u.points + points } : u
        ));
    }
  }, []);

  const handleRejectActivity = useCallback((activityId: number) => {
    setActivities(prev => prev.map(a => a.id === activityId ? { ...a, status: ActivityStatus.REJECTED } : a));
  }, []);

  const handleSubmitActivity = useCallback((activityData: Omit<Activity, 'id' | 'user_id' | 'status'>) => {
      if (!currentUser || currentUser.role !== Role.TEEN) return;
      const newActivity: Activity = {
          ...activityData,
          id: Date.now(),
          user_id: currentUser.id,
          status: ActivityStatus.PENDING,
          lat: 37.7749 + (Math.random() - 0.5) * 0.1, // Randomize around SF
          lng: -122.4194 + (Math.random() - 0.5) * 0.2,
      };
      setActivities(prev => [...prev, newActivity]);
  }, [currentUser]);
  
  const memoizedDashboard = useMemo(() => {
    if (!currentUser) {
      return <LandingPage />;
    }

    if (currentUser.role === Role.TEEN) {
      const userActivities = activities.filter(a => a.user_id === currentUser.id);
      return <TeenDashboard 
                user={currentUser} 
                allUsers={users} 
                userActivities={userActivities} 
                allActivities={activities}
                rewards={rewards} 
                onSubmitActivity={handleSubmitActivity} 
             />;
    }

    if (currentUser.role === Role.NGO) {
      const pendingKycUsers = users.filter(u => u.kyc_status === KycStatus.PENDING);
      const pendingActivities = activities.filter(a => a.status === ActivityStatus.PENDING);
      return <NgoDashboard 
                pendingKycUsers={pendingKycUsers} 
                pendingActivities={pendingActivities} 
                findUserById={findUserById}
                onApproveKyc={handleApproveKyc}
                onRejectKyc={handleRejectKyc}
                onApproveActivity={handleApproveActivity}
                onRejectActivity={handleRejectActivity}
             />;
    }

    return null;
  }, [currentUser, users, activities, rewards, findUserById, handleApproveKyc, handleRejectKyc, handleApproveActivity, handleRejectActivity, handleSubmitActivity]);


  return (
    <div className="min-h-screen">
      <Header currentUser={currentUser} users={users} onLogin={handleLogin} onLogout={handleLogout} />
      <main>
        {memoizedDashboard}
      </main>
    </div>
  );
};

export default App;
