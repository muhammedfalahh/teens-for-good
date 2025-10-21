import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import type { User, Activity, Reward } from '../types';
import { ActivityStatus, KycStatus } from '../types';
import Card from './shared/Card';
import Badge from './shared/Badge';
// FIX: Added missing ClockIcon import.
import { GiftIcon, StarIcon, InformationCircleIcon, CheckCircleIcon, CalculatorIcon, ShareIcon, ArrowUpIcon, ChatBubbleLeftRightIcon, PencilSquareIcon, EnvelopeIcon, PaperAirplaneIcon, PaperClipIcon, SparklesIcon, QuestionMarkCircleIcon, LightBulbIcon, ClipboardDocumentListIcon, HandHeartIcon, ClockIcon, ShieldCheckIcon } from './Icons';
import CustomDropdown from './shared/CustomDropdown';

// To satisfy TypeScript for Leaflet global object from CDN
declare const L: any;

interface TeenDashboardProps {
  user: User;
  allUsers: User[];
  userActivities: Activity[];
  allActivities: Activity[];
  rewards: Reward[];
  onSubmitActivity: (activityData: Omit<Activity, 'id' | 'user_id' | 'status'>) => void;
}

type View = 'profile' | 'submit' | 'activities' | 'rewards' | 'leaderboard' | 'map' | 'community';

const NavButton: React.FC<{
  viewName: View;
  currentView: View;
  label: string;
  onClick: (view: View) => void;
}> = ({ viewName, currentView, label, onClick }) => (
  <button
    onClick={() => onClick(viewName)}
    className={`px-4 py-2 text-sm font-semibold rounded-full transition-all duration-300 ${
      currentView === viewName
        ? 'bg-white text-[var(--primary-accent)] shadow-md'
        : 'text-[var(--text-secondary)] hover:bg-white/50'
    }`}
  >
    {label}
  </button>
);

const UnverifiedProfileSection: React.FC<{ status: KycStatus; message: string }> = ({ status, message }) => {
    const messages = {
        [KycStatus.PENDING]: {
            title: "Verification in Progress",
        },
        [KycStatus.REJECTED]: {
            title: "Verification Required",
        },
    };
    const content = messages[status] || messages[KycStatus.PENDING];

    return (
        <div className="text-center p-6 bg-gray-500/5 rounded-xl border border-gray-500/10">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-yellow-100 mb-3">
                <ShieldCheckIcon className="h-6 w-6 text-yellow-600" aria-hidden="true" />
            </div>
            <h4 className="text-lg font-bold text-gray-800">{content.title}</h4>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">{message}</p>
            <div className="mt-3">
                <Badge status={status} />
            </div>
        </div>
    );
};

const ProfileView: React.FC<{ user: User, activities: Activity[], isVerified: boolean }> = ({ user, activities, isVerified }) => {
    
    const activityStats = useMemo(() => {
        if (!isVerified) {
            return { total: 0, approved: 0, pending: 0 };
        }
        const total = activities.length;
        const approved = activities.filter(a => a.status === ActivityStatus.APPROVED).length;
        const pending = activities.filter(a => a.status === ActivityStatus.PENDING).length;
        return { total, approved, pending };
    }, [activities, isVerified]);
    
    const recentActivities = useMemo(() => {
        return [...activities].sort((a,b) => b.id - a.id).slice(0, 3);
    }, [activities]);

    const StatCard: React.FC<{icon: React.ReactNode, label: string, value: string | number}> = ({icon, label, value}) => (
        <div className="flex items-center p-4 bg-gray-500/5 rounded-xl">
            <div className="p-3 bg-green-500/10 rounded-lg">
                {icon}
            </div>
            <div className="ml-4">
                <p className="text-2xl font-bold text-[var(--text-primary)]">{value}</p>
                <p className="text-sm font-semibold text-[var(--text-secondary)]">{label}</p>
            </div>
        </div>
    );
    
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
            {/* Left Column */}
            <div className="lg:col-span-1 space-y-8">
                <Card className="p-8 text-center">
                    <img className="h-32 w-32 rounded-full object-cover shadow-lg border-4 border-white mx-auto" src={user.profile_photo_url} alt={user.name} />
                    <h2 className="text-3xl font-bold tracking-tight mt-4">{user.name}</h2>
                    <p className="text-md text-[var(--text-secondary)] mt-1">{user.email}</p>
                    <div className="mt-4">
                      <Badge status={user.kyc_status} />
                    </div>
                    
                    <div className="mt-8 bg-yellow-400/20 rounded-xl p-4">
                        <p className="text-sm font-bold text-yellow-800">TOTAL POINTS</p>
                        <div className="flex items-center justify-center text-yellow-600 mt-1">
                            <StarIcon className="w-8 h-8"/>
                            <p className="text-5xl font-bold ml-2">{user.points}</p>
                        </div>
                    </div>
                </Card>
                 <Card className="p-6">
                    <h3 className="text-xl font-bold mb-4">My Badges</h3>
                    {user.badges.length > 0 ? (
                        <div className="flex flex-wrap gap-4">
                            {user.badges.map(badge => (
                                <div key={badge} className="flex items-center space-x-3 bg-gray-500/10 p-3 rounded-lg">
                                    <div className="p-2 bg-green-500/10 rounded-full">
                                      <HandHeartIcon className="w-5 h-5 text-[var(--primary-accent)]"/>
                                    </div>
                                    <p className="font-semibold text-sm">{badge}</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-[var(--text-secondary)] text-sm">No badges earned yet. Keep up the great work!</p>
                    )}
                </Card>
            </div>
            {/* Right Column */}
            <div className="lg:col-span-2 space-y-8">
                <Card className="p-6">
                     <h3 className="text-xl font-bold mb-4">Activity Snapshot</h3>
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <StatCard icon={<ClipboardDocumentListIcon className="w-6 h-6 text-green-700"/>} label="Total Submitted" value={activityStats.total} />
                        <StatCard icon={<CheckCircleIcon className="w-6 h-6 text-green-700"/>} label="Approved" value={activityStats.approved} />
                        <StatCard icon={<ClockIcon className="w-6 h-6 text-yellow-700"/>} label="Pending" value={activityStats.pending} />
                     </div>
                </Card>
                <Card className="p-6">
                    <h3 className="text-xl font-bold mb-4">Recent Activity</h3>
                    {!isVerified ? (
                        <UnverifiedProfileSection 
                            status={user.kyc_status} 
                            message="Your submitted activities will appear here once your account is verified." 
                        />
                    ) : recentActivities.length > 0 ? (
                        <ul className="divide-y divide-gray-500/10">
                            {recentActivities.map(activity => (
                                <li key={activity.id} className="py-4 flex justify-between items-center">
                                    <div>
                                      <h4 className="font-bold text-lg">{activity.title}</h4>
                                      <p className="text-sm text-[var(--text-secondary)]">{activity.category}</p>
                                    </div>
                                    <Badge status={activity.status} />
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-[var(--text-secondary)]">You haven't submitted any activities yet.</p>
                    )}
                </Card>
            </div>
        </div>
    );
};

const UnverifiedView: React.FC<{ status: KycStatus }> = ({ status }) => {
    const messages = {
        [KycStatus.PENDING]: {
            title: "Verification in Progress",
            text: "Your account is currently under review by our NGO partners. You'll gain access to all features once your profile is verified. Check back soon!"
        },
        [KycStatus.REJECTED]: {
            title: "Verification Required",
            text: "There was an issue with your KYC submission. Please check your email for more details or contact support to resolve this."
        },
    };
    
    const content = messages[status] || messages[KycStatus.PENDING];

    return (
        <Card className="p-8 text-center max-w-2xl mx-auto">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-yellow-100 mb-4">
                <ShieldCheckIcon className="h-8 w-8 text-yellow-600" aria-hidden="true" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800">{content.title}</h3>
            <p className="mt-3 text-[var(--text-secondary)]">{content.text}</p>
            <div className="mt-4">
                <Badge status={status} />
            </div>
        </Card>
    );
};

const FileInput: React.FC<{label: string, preview: string | null, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, error?: string}> = ({label, preview, onChange, error}) => (
    <div>
        <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-2">{label}</label>
        <div className="mt-1 flex items-center space-x-6">
            {preview ? (
                <img src={preview} alt="preview" className="w-32 h-32 object-cover rounded-xl shadow-lg border-2 border-white" />
            ) : (
                <div className={`w-32 h-32 bg-gray-500/10 rounded-xl flex items-center justify-center text-gray-400 ${error ? 'border-2 border-red-400' : ''}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                </div>
            )}
            <label className="cursor-pointer bg-white text-[var(--primary-accent)] font-semibold px-5 py-2.5 rounded-lg shadow-sm border border-gray-300 hover:bg-gray-50 transition-colors duration-200">
                <span>Choose File</span>
                <input type="file" accept="image/*" onChange={onChange} className="hidden"/>
            </label>
        </div>
        {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
    </div>
);

const FormField: React.FC<{children: React.ReactNode, label: string, htmlFor: string, error?: string, labelClassName?: string}> = ({children, label, htmlFor, error, labelClassName = ''}) => (
    <div>
        <label htmlFor={htmlFor} className={`block text-sm font-semibold text-[var(--text-secondary)] mb-1.5 ${labelClassName}`}>{label}</label>
        {children}
        {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
);

const PointsInfoModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn" style={{ animationDuration: '200ms' }}>
        <Card className="max-w-2xl w-full relative max-h-[90vh] overflow-y-auto">
            <div className="p-8">
                <div className="text-center mb-6">
                  <h3 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">How Points Are Awarded</h3>
                   <p className="text-md text-[var(--text-secondary)] mt-1">Fairness and impact are at the heart of our community.</p>
                </div>

                <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
                
                <div className="text-[var(--text-secondary)] space-y-6">
                    
                    <div>
                        <div className="flex items-center space-x-3 mb-2">
                          <CheckCircleIcon className="w-6 h-6 text-[var(--primary-accent)]" />
                          <h4 className="font-bold text-lg text-[var(--primary-accent)]">NGO Verification Process</h4>
                        </div>
                        <p className="pl-9">An NGO member reviews your submission, checking your description, proof photo, and selfie to verify the activity took place and matches the category you selected.</p>
                    </div>

                    <div>
                       <div className="flex items-center space-x-3 mb-3">
                          <CalculatorIcon className="w-6 h-6 text-[var(--primary-accent)]" />
                          <h4 className="font-bold text-lg text-[var(--primary-accent)]">The Point Formula</h4>
                        </div>
                        <div className="pl-9 space-y-3">
                          <div className="flex items-center space-x-4 p-4 bg-gray-500/5 rounded-lg">
                            <span className="text-3xl font-bold text-[var(--primary-accent)]">10</span>
                            <div>
                              <h5 className="font-semibold text-[var(--text-primary)]">Base Points</h5>
                              <p className="text-sm">Every approved activity starts with a base of 10 points.</p>
                            </div>
                          </div>
                           <div className="flex items-center space-x-4 p-4 bg-gray-500/5 rounded-lg">
                            <span className="text-3xl font-bold text-[var(--primary-accent)]">×</span>
                            <div>
                              <h5 className="font-semibold text-[var(--text-primary)]">Impact Multiplier</h5>
                              <p className="text-sm"><span className="font-bold">1.5x</span> for High Impact (Environmental/Social) or <span className="font-bold">1.2x</span> for Medium Impact (Educational).</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-4 p-4 bg-gray-500/5 rounded-lg">
                            <span className="text-3xl font-bold text-[var(--primary-accent)]">+</span>
                            <div>
                              <h5 className="font-semibold text-[var(--text-primary)]">Effort Bonus (0-15)</h5>
                              <p className="text-sm">Bonus points are added by the NGO based on the time and scale of your work.</p>
                            </div>
                          </div>
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center space-x-3 mb-2">
                          <StarIcon className="w-6 h-6 text-[var(--primary-accent)]" />
                          <h4 className="font-bold text-lg text-[var(--primary-accent)]">Example Calculation</h4>
                        </div>
                        <div className="pl-9">
                          <div className="bg-green-500/10 border-l-4 border-green-600 p-4 rounded-r-lg">
                              <p className="font-semibold text-green-800">For a 4-hour "Community Cleaning" event:</p>
                              <p className="text-green-700 mt-1">(10 Base Points × 1.5 Impact) + 8 Effort Bonus = <span className="font-bold text-2xl">23</span> Points</p>
                          </div>
                        </div>
                    </div>
                     <p className="text-xs pt-2 text-center text-gray-500">Please provide clear details to help NGOs accurately assess your work. All point decisions are final.</p>
                </div>
            </div>
        </Card>
    </div>
);

const SubmitActivityForm: React.FC<{ onSubmit: (data: Omit<Activity, 'id' | 'user_id' | 'status'>) => void, onOpenInfoModal: () => void }> = ({ onSubmit, onOpenInfoModal }) => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: 'Community Cleaning',
    });
    const [files, setFiles] = useState<{ proofPhoto: File | null, selfiePhoto: File | null }>({
        proofPhoto: null,
        selfiePhoto: null,
    });
    const [previews, setPreviews] = useState<{ proofPreview: string | null, selfiePreview: string | null }>({
        proofPreview: null,
        selfiePreview: null,
    });
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { id, value } = e.target;
        setFormData(prev => ({ ...prev, [id]: value }));
        if (errors[id]) {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[id];
                return newErrors;
            });
        }
    };
    
    const handleCategoryChange = (value: string | number) => {
        setFormData(prev => ({ ...prev, category: String(value) }));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, fileType: 'proofPhoto' | 'selfiePhoto', previewType: 'proofPreview' | 'selfiePreview') => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setFiles(prev => ({ ...prev, [fileType]: file }));
            setPreviews(prev => ({ ...prev, [previewType]: URL.createObjectURL(file) }));
            if (errors[fileType]) {
                setErrors(prev => {
                    const newErrors = { ...prev };
                    delete newErrors[fileType];
                    return newErrors;
                });
            }
        }
    };

    const validateForm = () => {
        const newErrors: Record<string, string> = {};
        if (!formData.title.trim()) newErrors.title = 'Activity title is required.';
        if (!formData.description.trim()) newErrors.description = 'Description is required.';
        if (!files.proofPhoto) newErrors.proofPhoto = 'Proof of work photo is required.';
        if (!files.selfiePhoto) newErrors.selfiePhoto = 'Selfie photo is required.';
        return newErrors;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const formErrors = validateForm();
        if (Object.keys(formErrors).length > 0) {
            setErrors(formErrors);
            return;
        }

        onSubmit({
            ...formData,
            proof_photo_url: previews.proofPreview!,
            selfie_photo_url: previews.selfiePreview!,
            points: Math.floor(Math.random() * 15) + 10 // Mock points
        });

        setFormData({ title: '', description: '', category: 'Community Cleaning' });
        setFiles({ proofPhoto: null, selfiePhoto: null });
        setPreviews({ proofPreview: null, selfiePreview: null });
        setErrors({});
        alert('Activity submitted for verification!');
    };
    
    const baseInputClasses = "block w-full px-4 py-3 text-sm text-[var(--text-primary)] bg-gray-100/80 border rounded-lg focus:ring-2 focus:ring-offset-1 focus:ring-[var(--primary-accent)] focus:border-[var(--primary-accent)] transition-all duration-200 shadow-sm";
    const errorInputClasses = "border-red-400 focus:ring-red-400 focus:border-red-400";
    const normalInputClasses = "border-gray-300";

    const categoryOptions = ['Community Cleaning', 'Helping the Elderly', 'Awareness Campaign', 'Tree Plantation'].map(opt => ({ label: opt, value: opt }));

    return (
        <Card className="max-w-4xl mx-auto">
            <form onSubmit={handleSubmit} className="p-8 md:p-10 space-y-8">
                <h3 className="text-3xl font-bold tracking-tight">Submit New Activity</h3>
                <div className="grid grid-cols-1 gap-y-6 gap-x-6 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <FormField label="Activity Title" htmlFor="title" error={errors.title}>
                        <input type="text" id="title" value={formData.title} onChange={handleInputChange} className={`${baseInputClasses} ${errors.title ? errorInputClasses : normalInputClasses}`} placeholder="e.g., Neighborhood Park Cleanup" />
                    </FormField>
                  </div>
                  <div className="sm:col-span-2">
                    <FormField label="Description" htmlFor="description" error={errors.description}>
                        <textarea id="description" value={formData.description} onChange={handleInputChange} rows={4} className={`${baseInputClasses} ${errors.description ? errorInputClasses : normalInputClasses}`} placeholder="Describe the work you did..."></textarea>
                    </FormField>
                  </div>
                  <div className="sm:col-span-2">
                    <FormField label="Category" htmlFor="category">
                       <CustomDropdown 
                         value={formData.category} 
                         onChange={handleCategoryChange} 
                         options={categoryOptions}
                       />
                    </FormField>
                  </div>
                </div>
                <div className="space-y-8">
                    <FileInput label="Proof of Work Photo (e.g., before/after)" preview={previews.proofPreview} onChange={(e) => handleFileChange(e, 'proofPhoto', 'proofPreview')} error={errors.proofPhoto} />
                    <FileInput label="Selfie with Team/Participants" preview={previews.selfiePreview} onChange={(e) => handleFileChange(e, 'selfiePhoto', 'selfiePreview')} error={errors.selfiePhoto} />
                </div>
                <div className="pt-2">
                    <div className="text-center text-xs text-[var(--text-secondary)] mb-4 flex items-center justify-center space-x-1.5">
                        <InformationCircleIcon className="w-4 h-4" />
                        <span 
                          className="cursor-pointer hover:underline font-medium"
                          onClick={onOpenInfoModal}
                        >
                          How are points awarded for activities?
                        </span>
                    </div>
                    <button type="submit" className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-lg shadow-lg text-sm font-semibold text-white bg-gradient-to-r from-[var(--primary-accent)] to-green-600 hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transform hover:scale-[1.02] transition-all duration-200">
                        Submit for Verification
                    </button>
                </div>
            </form>
        </Card>
    );
};

const MyActivitiesView: React.FC<{ activities: Activity[] }> = ({ activities }) => (
  <div className="space-y-4 max-w-4xl mx-auto">
    <h3 className="text-2xl font-bold tracking-tight">My Submitted Activities</h3>
    {activities.length === 0 ? <p className="text-[var(--text-secondary)]">You haven't submitted any activities yet.</p> : null}
    {activities.map(activity => (
      <Card key={activity.id} className="p-4 flex justify-between items-center">
        <div>
          <h4 className="font-bold text-lg">{activity.title}</h4>
          <p className="text-sm text-[var(--text-secondary)]">{activity.category}</p>
        </div>
        <div className="flex items-center space-x-4">
          <Badge status={activity.status} />
          {activity.status === ActivityStatus.APPROVED && (
             <div className="flex items-center text-green-600 font-bold">
                <StarIcon className="w-5 h-5 mr-1 text-yellow-500"/> +{activity.points}
             </div>
          )}
        </div>
      </Card>
    ))}
  </div>
);

const RewardsView: React.FC<{ rewards: Reward[], userPoints: number }> = ({ rewards, userPoints }) => (
    <div className="space-y-6 max-w-6xl mx-auto">
        <div className="text-center">
            <h3 className="text-3xl font-bold tracking-tight">Redeem Your Points</h3>
            <p className="text-lg text-[var(--text-secondary)] mt-1">You have <span className="font-bold text-[var(--primary-accent)]">{userPoints}</span> points to spend.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rewards.map(reward => (
                <Card key={reward.id} className="p-6 flex flex-col items-center text-center">
                    <div className="w-24 h-24 flex items-center justify-center bg-gray-500/10 rounded-full">
                        <img src={reward.imageUrl} alt={reward.name} className="max-w-16 max-h-16 object-contain rounded-md" />
                    </div>
                    <h4 className="text-xl font-bold mt-4">{reward.name}</h4>
                    <p className="text-sm text-[var(--text-secondary)] flex-grow mt-1">{reward.description}</p>
                    <div className="flex items-center text-yellow-500 font-bold my-4 text-lg">
                        <StarIcon className="w-6 h-6 mr-1.5" /> {reward.cost} Points
                    </div>
                    <button 
                        disabled={userPoints < reward.cost}
                        className="w-full mt-2 py-2.5 px-4 rounded-lg text-sm font-semibold text-white bg-[var(--primary-accent)] hover:opacity-90 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:opacity-70 transition-opacity">
                        Redeem
                    </button>
                </Card>
            ))}
        </div>
    </div>
);

const LeaderboardView: React.FC<{ allUsers: User[] }> = ({ allUsers }) => {
    const sortedTeens = allUsers
        .filter(u => u.role === 'teen' && u.kyc_status === KycStatus.VERIFIED)
        .sort((a, b) => b.points - a.points);

    return (
        <div className="space-y-4 max-w-3xl mx-auto">
            <h3 className="text-2xl font-bold tracking-tight">Leaderboard</h3>
            <Card className="p-4">
                <ul className="divide-y divide-gray-500/10">
                    {sortedTeens.map((teen, index) => (
                         <li key={teen.id} className="py-4 flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                                <span className="font-bold text-xl text-[var(--text-secondary)] w-8 text-center">{index + 1}</span>
                                <img className="h-12 w-12 rounded-full border-2 border-white shadow-sm" src={teen.profile_photo_url} alt={teen.name} />
                                <span className="font-semibold text-lg">{teen.name}</span>
                            </div>
                            <div className="flex items-center text-yellow-500 font-bold text-lg">
                                <StarIcon className="w-5 h-5 mr-1.5" />
                                {teen.points}
                            </div>
                         </li>
                    ))}
                </ul>
            </Card>
        </div>
    );
};

const MapView: React.FC<{ userActivities: Activity[]; allActivities: Activity[]; allUsers: User[] }> = ({ userActivities, allActivities, allUsers }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const [mapType, setMapType] = useState<'community' | 'personal'>('community');
  const [isShareOpen, setShareOpen] = useState(false);
  const shareRef = useRef<HTMLDivElement>(null);
  const [statKey, setStatKey] = useState(Date.now());

  const usersById = useMemo(() =>
    allUsers.reduce((acc, user) => {
      acc[user.id] = user;
      return acc;
    }, {} as Record<number, User>),
  [allUsers]);
  
  const activitiesWithCoords = useMemo(() => allActivities.filter(a => a.lat && a.lng), [allActivities]);
  const userActivitiesWithCoords = useMemo(() => userActivities.filter(a => a.lat && a.lng), [userActivities]);
  
  const uniqueVolunteers = useMemo(() => new Set(activitiesWithCoords.map(a => a.user_id)).size, [activitiesWithCoords]);
  const userPointsFromMap = useMemo(() => userActivitiesWithCoords.reduce((sum, a) => sum + (a.status === ActivityStatus.APPROVED ? a.points : 0), 0), [userActivitiesWithCoords]);


  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (shareRef.current && !shareRef.current.contains(event.target as Node)) {
        setShareOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (typeof L === 'undefined' || !mapContainerRef.current) return;

    if (!mapRef.current) {
      mapRef.current = L.map(mapContainerRef.current, { zoomControl: false }).setView([37.7749, -122.45], 12);
      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager_nolabels/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 20
      }).addTo(mapRef.current);
      L.control.zoom({ position: 'bottomright' }).addTo(mapRef.current);
    }

    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    const activitiesToShow = mapType === 'community' ? activitiesWithCoords : userActivitiesWithCoords;
      
    activitiesToShow.forEach(activity => {
      const user = usersById[activity.user_id];
      if (!user) return;

      const iconHtml = `<div class="w-12 h-12 rounded-full bg-white p-1 shadow-lg flex items-center justify-center animate-subtlePulse" style="animation-delay: ${Math.random() * 1}s"><img src="${user.profile_photo_url}" class="w-full h-full rounded-full object-cover" /></div>`;
      const icon = L.divIcon({ className: 'custom-map-icon', html: iconHtml, iconSize: [48, 48] });
      
      const marker = L.marker([activity.lat!, activity.lng!], { icon })
        .addTo(mapRef.current)
        .bindPopup(`<b>${activity.title}</b><br>by ${user.name} (+${activity.points} pts)`);
      
      marker.on('click', () => {
        mapRef.current.flyTo([activity.lat!, activity.lng!], 15, { duration: 1 });
      });
      
      markersRef.current.push(marker);
    });
    
  }, [mapType, activitiesWithCoords, userActivitiesWithCoords, usersById]);

  const handleMapTypeChange = (type: 'community' | 'personal') => {
    setMapType(type);
    setStatKey(Date.now()); // Force re-render of stats with animation
  }

  const Stat: React.FC<{label: string, value: string | number}> = ({label, value}) => (
      <div className="text-center animate-slideUpFadeIn" style={{ animationDelay: `${Math.random() * 100}ms` }}>
        <p className="text-3xl font-bold tracking-tighter text-gray-800">{value}</p>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{label}</p>
      </div>
  );

  return (
    <div className="relative h-[75vh] w-full rounded-3xl overflow-hidden shadow-2xl -mx-4 sm:-mx-6 lg:-mx-8">
      <div ref={mapContainerRef} className="absolute inset-0 z-0 h-full w-full" />
      
      {/* Top Left Title */}
      <div className="absolute top-6 left-6 bg-white/40 backdrop-blur-xl p-4 rounded-2xl shadow-lg border border-white/30 animate-slideUpFadeIn z-10">
        <h3 className="text-2xl font-bold tracking-tight">{mapType === 'community' ? 'Community Impact' : 'My Journey'}</h3>
        <p className="text-sm text-gray-700 mt-0.5">Discover where good deeds are happening.</p>
      </div>

      {/* Top Right Share */}
      <div className="absolute top-6 right-6 z-10" ref={shareRef}>
        <button
            onClick={() => setShareOpen(prev => !prev)}
            className="w-12 h-12 flex items-center justify-center rounded-full bg-white/40 backdrop-blur-xl hover:bg-white/60 transition-colors shadow-lg border border-white/30"
            aria-label="Share map"
        >
            <ShareIcon className="w-6 h-6 text-gray-700"/>
        </button>
        {isShareOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white/80 backdrop-blur-xl rounded-lg shadow-xl border border-white/40 z-50 animate-fadeIn" style={{animationDuration: '150ms'}}>
            <ul className="py-1">
                <li className="px-4 py-2 text-sm text-gray-700 hover:bg-black/5 cursor-pointer">Copy Link</li>
                <li className="px-4 py-2 text-sm text-gray-700 hover:bg-black/5 cursor-pointer">Share on Facebook</li>
                <li className="px-4 py-2 text-sm text-gray-700 hover:bg-black/5 cursor-pointer">Share on Twitter</li>
            </ul>
            </div>
        )}
      </div>

      {/* Bottom Control Center */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[95%] max-w-lg bg-white/40 backdrop-blur-xl p-4 rounded-3xl shadow-2xl border border-white/30 z-10">
          <div className="flex items-center justify-between">
            <div key={statKey} className="flex-1 flex justify-around">
                {mapType === 'community' ? (
                    <>
                        <Stat label="Total Activities" value={activitiesWithCoords.length} />
                        <Stat label="Active Volunteers" value={uniqueVolunteers} />
                    </>
                ) : (
                    <>
                        <Stat label="My Contributions" value={userActivitiesWithCoords.length} />
                        <Stat label="Points Earned" value={userPointsFromMap} />
                    </>
                )}
            </div>
            <div className="relative flex items-center space-x-1 bg-black/10 p-1.5 rounded-full mx-4">
              <div className={`absolute top-1.5 left-1.5 h-8 w-[92px] bg-white rounded-full shadow-md transition-transform duration-300 ease-in-out ${mapType === 'personal' ? 'translate-x-[90px]' : ''}`}></div>
              <button onClick={() => handleMapTypeChange('community')} className="relative z-10 px-4 py-1 text-sm font-semibold rounded-full transition-colors duration-300 w-[92px]" style={{color: mapType === 'community' ? 'var(--primary-accent)' : 'var(--text-secondary)'}}>Community</button>
              <button onClick={() => handleMapTypeChange('personal')} className="relative z-10 px-4 py-1 text-sm font-semibold rounded-full transition-colors duration-300 w-[92px]" style={{color: mapType === 'personal' ? 'var(--primary-accent)' : 'var(--text-secondary)'}}>Personal</button>
            </div>
          </div>
      </div>
    </div>
  );
};

// --- MOCK DATA FOR COMMUNITY VIEW ---
const mockPosts = [
    { id: 1, userId: 3, title: "Our beach cleanup was a huge success!", content: "We collected over 50kg of trash from Ocean Beach today. It's amazing what we can do when we work together. Big thanks to everyone who came out to help!", upvotes: 128, comments: 14, tags: ['#environment', '#cleanup'] },
    { id: 2, userId: 1, title: "Reflections on volunteering at the food bank", content: "Spent the afternoon sorting donations. It’s a humbling experience that really puts things into perspective. Highly recommend it to anyone looking to make a direct impact.", upvotes: 92, comments: 8, tags: ['#community', '#volunteering'] },
    { id: 3, userId: 2, title: "Tips for starting your own community garden?", content: "I'm looking to start a small vegetable garden in my neighborhood's common area. Does anyone have experience with this? Looking for advice on getting started and getting others involved.", upvotes: 45, comments: 23, tags: ['#gardening', '#advice'] },
];

const mockMessages = [
    { id: 1, userId: 3, lastMessage: "Definitely! Send me the details...", timestamp: "5m ago", unread: true },
    { id: 2, userId: 4, lastMessage: "No problem at all. Thanks, Alex!", timestamp: "2h ago", unread: false },
];

const mockChatHistory = {
    3: [ // Conversation with Sam Chen (id: 3)
        { sender: 'other', text: "Hey! Just saw your post about the beach cleanup. That's so cool! How many people showed up?" },
        { sender: 'me', text: "Hey Sam! Thanks! We had about 15 people, it was a great turnout. We're doing another one near the pier next month if you're interested." },
        { sender: 'other', text: "Definitely! Send me the details when you have them. I'm trying to get more points for that movie ticket reward haha." },
        { sender: 'me', text: "Haha, same! Will do." },
    ],
    4: [ // Conversation with Jane Doe (NGO) (id: 4)
        { sender: 'other', text: "Hi Alex, this is Jane from the verification team. I have a quick question about your 'Tree Planting Drive' submission." },
        { sender: 'me', text: "Hi Jane! Sure, what's up?" },
        { sender: 'other', text: "The proof photo is great, but the selfie seems a bit blurry. Would you be able to upload a clearer one? It would help us approve it faster." },
        { sender: 'me', text: "Oh, sorry about that! Yes, I have a better one. I'll resubmit it now. Thanks for letting me know!" },
        { sender: 'other', text: "No problem at all. Thanks, Alex!" },
    ]
};

const MessageModal: React.FC<{ user: User; onClose: () => void }> = ({ user, onClose }) => {
    // @ts-ignore
    const history = mockChatHistory[user.id] || [];

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-md z-50 flex items-center justify-center animate-fadeIn" style={{ animationDuration: '300ms' }}>
            <div onClick={onClose} className="absolute inset-0"></div>
            <div className="relative w-full max-w-2xl h-[80vh] flex flex-col">
                <Card className="w-full h-full flex flex-col overflow-hidden !rounded-3xl">
                    {/* Header */}
                    <div className="flex items-center p-4 border-b border-[var(--glass-border)] flex-shrink-0">
                        <img src={user.profile_photo_url} className="w-12 h-12 rounded-full object-cover" alt={user.name} />
                        <div className="ml-4">
                            <h3 className="font-bold text-lg">{user.name}</h3>
                            <p className="text-sm text-[var(--text-secondary)]">Active Now</p>
                        </div>
                        <button onClick={onClose} className="ml-auto text-gray-400 hover:text-gray-600">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                    </div>
                    {/* Chat History */}
                    <div className="flex-grow p-6 space-y-4 overflow-y-auto">
                        {history.map((msg, i) => (
                            <div key={i} className={`flex items-end gap-3 ${msg.sender === 'me' ? 'flex-row-reverse' : ''}`}>
                                <div className={`w-full max-w-md p-3 rounded-2xl ${msg.sender === 'me' ? 'bg-[var(--primary-accent)] text-white rounded-br-lg' : 'bg-gray-200 text-[var(--text-primary)] rounded-bl-lg'}`}>
                                    <p>{msg.text}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                    {/* Input */}
                    <div className="p-4 border-t border-[var(--glass-border)] mt-auto">
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="Type a message..."
                                className="w-full bg-gray-100/80 border-gray-300 rounded-full py-3 pl-5 pr-14 text-sm focus:ring-2 focus:ring-offset-1 focus:ring-[var(--primary-accent)]"
                                disabled
                            />
                            <button className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-[var(--primary-accent)] rounded-full text-white hover:opacity-90 transition-opacity">
                                <PaperAirplaneIcon className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};

const CreatePostModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const [postData, setPostData] = useState({
        title: '',
        content: '',
        tags: '',
        category: 'Success Story',
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setPostData(prev => ({ ...prev, [name]: value }));
    };

    const handleCategoryChange = (value: string | number) => {
        setPostData(prev => ({...prev, category: String(value)}));
    };
    
    const categoryOptions = ['Success Story', 'Question', 'Event Announcement', 'Discussion'].map(opt => ({ label: opt, value: opt }));
    
    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-scaleIn" style={{ animationDuration: '300ms' }}>
            <div onClick={onClose} className="absolute inset-0"></div>
            <div className="relative w-full max-w-4xl">
                <div className="w-full !rounded-3xl p-6 sm:p-8 md:p-10 bg-[#4B5C4F] text-white">
                    <div className="flex justify-between items-start mb-6">
                        <h2 className="text-4xl font-bold tracking-tight text-white/90">Create a Post</h2>
                        <button onClick={onClose} className="text-white/70 hover:text-white transition-colors">
                           <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* Left Column: Main Content */}
                        <div className="md:col-span-2 space-y-6">
                            <div className="relative">
                                <input
                                    type="text"
                                    name="title"
                                    id="post-title"
                                    value={postData.title}
                                    onChange={handleInputChange}
                                    className="block px-0.5 pb-2.5 pt-4 w-full text-lg text-white bg-transparent border-0 border-b-2 border-white/40 appearance-none focus:outline-none focus:ring-0 focus:border-white peer"
                                    placeholder=" "
                                />
                                <label htmlFor="post-title" className="absolute text-lg text-white/60 duration-300 transform -translate-y-4 scale-75 top-4 z-10 origin-[0] peer-focus:text-white peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4">Title</label>
                            </div>
                            <div className="relative">
                                <textarea
                                    name="content"
                                    id="post-content"
                                    value={postData.content}
                                    onChange={handleInputChange}
                                    rows={8}
                                    className="block px-0.5 pb-2.5 pt-4 w-full text-base text-white bg-transparent border-0 border-b-2 border-white/40 appearance-none focus:outline-none focus:ring-0 focus:border-white peer"
                                    placeholder=" "
                                />
                                <label htmlFor="post-content" className="absolute text-lg text-white/60 duration-300 transform -translate-y-4 scale-75 top-4 z-10 origin-[0] peer-focus:text-white peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4">Share your story...</label>
                            </div>
                        </div>

                        {/* Right Column: Tools */}
                        <div className="space-y-6">
                            <FormField label="Category" htmlFor="post-category" labelClassName="!text-white/80 !font-semibold">
                               <CustomDropdown 
                                 value={postData.category} 
                                 onChange={handleCategoryChange} 
                                 options={categoryOptions}
                                 className="!bg-white/10 !border-white/40 !text-white"
                               />
                            </FormField>
                            
                            <FormField label="Tags (comma separated)" htmlFor="post-tags" labelClassName="!text-white/80 !font-semibold">
                                <input type="text" id="post-tags" name="tags" value={postData.tags} onChange={handleInputChange} placeholder="e.g. environment, advice" className="w-full bg-white/10 border-white/40 text-white placeholder-white/50 rounded-lg py-2.5 px-3 text-sm focus:ring-2 focus:ring-offset-1 focus:ring-white/50"/>
                            </FormField>
                        </div>
                    </div>
                    
                    {/* Footer */}
                    <div className="flex justify-between items-center mt-8 pt-6 border-t border-white/20">
                        <button className="p-2 text-white/70 hover:text-white transition-colors">
                            <PaperClipIcon className="w-6 h-6" />
                        </button>
                        <div className="flex space-x-3">
                            <button onClick={onClose} className="px-6 py-3 text-sm font-semibold text-white/80 bg-white/10 hover:bg-white/20 rounded-lg transition-colors">
                                Cancel
                            </button>
                            <button onClick={onClose} className="px-8 py-3 text-sm font-semibold text-[#4B5C4F] bg-white hover:bg-gray-200 rounded-lg transition-colors shadow-lg">
                               Post
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

const CommunityView: React.FC<{ allUsers: User[], onMessageClick: (user: User) => void, onCreatePostClick: () => void }> = ({ allUsers, onMessageClick, onCreatePostClick }) => {
    const usersById = useMemo(() =>
        allUsers.reduce((acc, user) => {
            acc[user.id] = user;
            return acc;
        }, {} as Record<number, User>),
    [allUsers]);

    const sortedTeens = allUsers
        .filter(u => u.role === 'teen' && u.kyc_status === KycStatus.VERIFIED)
        .sort((a, b) => b.points - a.points)
        .slice(0, 3);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
            {/* Main Feed */}
            <div className="lg:col-span-2 space-y-6">
                <div className="flex justify-between items-center">
                    <h2 className="text-3xl font-bold tracking-tight">Community Feed</h2>
                    <button onClick={onCreatePostClick} className="flex items-center space-x-2 px-4 py-2 text-sm font-semibold bg-white text-[var(--primary-accent)] rounded-full shadow-md hover:bg-gray-50 transition-colors">
                        <PencilSquareIcon />
                        <span>Create Post</span>
                    </button>
                </div>
                {mockPosts.map(post => {
                    const author = usersById[post.userId];
                    if (!author || author.kyc_status !== KycStatus.VERIFIED) return null; // Don't show posts from unverified users
                    return (
                        <Card key={post.id} className="p-6">
                            <div className="flex items-start space-x-4">
                                <img src={author?.profile_photo_url} alt={author?.name} className="w-12 h-12 rounded-full object-cover" />
                                <div>
                                    <p className="font-bold text-lg">{author?.name}</p>
                                    <h3 className="text-xl font-bold mt-1 text-gray-800">{post.title}</h3>
                                    <p className="text-[var(--text-secondary)] mt-2">{post.content}</p>
                                    <div className="flex items-center space-x-4 mt-4 text-[var(--text-secondary)]">
                                        <div className="flex items-center space-x-1">
                                            <ArrowUpIcon className="w-5 h-5" /> <span>{post.upvotes}</span>
                                        </div>
                                        <div className="flex items-center space-x-1">
                                            <ChatBubbleLeftRightIcon className="w-5 h-5" /> <span>{post.comments}</span>
                                        </div>
                                    </div>
                                    <div className="mt-3 flex gap-2">
                                        {post.tags.map(tag => <span key={tag} className="text-xs font-semibold bg-green-500/10 text-green-700 px-2 py-1 rounded-full">{tag}</span>)}
                                    </div>
                                </div>
                            </div>
                        </Card>
                    );
                })}
            </div>
            {/* Sidebar */}
            <div className="space-y-6">
                <Card className="p-5">
                    <h3 className="font-bold text-lg mb-4">Top Contributors</h3>
                    <ul className="space-y-4">
                        {sortedTeens.map((teen) => (
                            <li key={teen.id} className="flex items-center">
                                <img className="h-10 w-10 rounded-full" src={teen.profile_photo_url} alt={teen.name} />
                                <span className="font-semibold ml-3">{teen.name}</span>
                                <div className="ml-auto flex items-center text-sm font-bold text-yellow-500">
                                    <StarIcon className="w-4 h-4 mr-1" /> {teen.points}
                                </div>
                            </li>
                        ))}
                    </ul>
                </Card>
                <Card className="p-5">
                    <div className="flex justify-between items-center mb-4">
                         <h3 className="font-bold text-lg">Messages</h3>
                         <EnvelopeIcon className="w-6 h-6 text-gray-400"/>
                    </div>
                    <ul className="space-y-2">
                        {mockMessages.map(msg => {
                            const user = usersById[msg.userId];
                            return (
                                <li key={msg.id} onClick={() => onMessageClick(user)} className="p-2 -mx-2 flex items-center rounded-lg hover:bg-gray-500/10 cursor-pointer transition-colors">
                                    <div className="relative">
                                        <img className="h-12 w-12 rounded-full" src={user.profile_photo_url} alt={user.name} />
                                        {msg.unread && <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full bg-blue-500 ring-2 ring-white"></span>}
                                    </div>
                                    <div className="ml-3 flex-grow overflow-hidden">
                                        <div className="flex justify-between items-baseline">
                                            <p className="font-bold text-sm">{user.name}</p>
                                            <p className="text-xs text-[var(--text-secondary)]">{msg.timestamp}</p>
                                        </div>
                                        <p className="text-sm text-[var(--text-secondary)] truncate">{msg.lastMessage}</p>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                </Card>
            </div>
        </div>
    );
};

const TeenDashboard: React.FC<TeenDashboardProps> = ({ user, allUsers, userActivities, allActivities, rewards, onSubmitActivity }) => {
  const [currentView, setCurrentView] = useState<View>('profile');
  const [isPointsInfoModalOpen, setPointsInfoModalOpen] = useState(false);
  const [activeMessageUser, setActiveMessageUser] = useState<User | null>(null);
  const [isCreatePostModalOpen, setCreatePostModalOpen] = useState(false);
  
  const isVerified = user.kyc_status === KycStatus.VERIFIED;

  const renderContent = () => {
    if (currentView === 'profile') return <ProfileView user={user} activities={userActivities} isVerified={isVerified} />;
    
    if (!isVerified) {
        return <UnverifiedView status={user.kyc_status} />;
    }
    
    // Verified-only views
    switch(currentView) {
        case 'map': return <MapView allUsers={allUsers} allActivities={allActivities} userActivities={userActivities} />;
        case 'community': return <CommunityView allUsers={allUsers} onMessageClick={setActiveMessageUser} onCreatePostClick={() => setCreatePostModalOpen(true)} />;
        case 'submit': return <SubmitActivityForm onSubmit={onSubmitActivity} onOpenInfoModal={() => setPointsInfoModalOpen(true)} />;
        case 'activities': return <MyActivitiesView activities={userActivities} />;
        case 'rewards': return <RewardsView rewards={rewards} userPoints={user.points} />;
        case 'leaderboard': return <LeaderboardView allUsers={allUsers} />;
        default: return <ProfileView user={user} activities={userActivities} isVerified={isVerified} />;
    }
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-center mb-8">
        <div className="flex space-x-2 bg-gray-500/10 p-1.5 rounded-full">
          <NavButton viewName="profile" currentView={currentView} label="My Profile" onClick={setCurrentView} />
          <NavButton viewName="map" currentView={currentView} label="Map" onClick={setCurrentView} />
          <NavButton viewName="community" currentView={currentView} label="Community" onClick={setCurrentView} />
          <NavButton viewName="submit" currentView={currentView} label="Submit Activity" onClick={setCurrentView} />
          <NavButton viewName="activities" currentView={currentView} label="My Activities" onClick={setCurrentView} />
          <NavButton viewName="rewards" currentView={currentView} label="Rewards" onClick={setCurrentView} />
          <NavButton viewName="leaderboard" currentView={currentView} label="Leaderboard" onClick={setCurrentView} />
        </div>
      </div>

      <div className="animate-fadeIn" key={`${currentView}-${isVerified}`}>
        {renderContent()}
      </div>

      {isPointsInfoModalOpen && <PointsInfoModal onClose={() => setPointsInfoModalOpen(false)} />}
      {activeMessageUser && <MessageModal user={activeMessageUser} onClose={() => setActiveMessageUser(null)} />}
      {isCreatePostModalOpen && <CreatePostModal onClose={() => setCreatePostModalOpen(false)} />}
    </div>
  );
};

export default TeenDashboard;