
import React, { useState, useMemo } from 'react';
import { 
  Trophy, Target, Heart, MessageCircle, Share2, 
  Plus, Send, Zap, BookOpen, Crown, Flame, AlertCircle, Filter, ChevronDown, ChevronUp, Star, ArrowUpDown, Users,
  ShieldCheck, Infinity as InfinityIcon, Mountain, BatteryFull, TrendingUp, Eye, Anchor, Award
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Post, LeaderboardEntry, PostCategory, Comment } from '../types';
import { useUser, XP_VALUES } from '../context/UserContext';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

interface CommunityProps {
  onNavigate: (tab: string) => void;
}

export const Community: React.FC<CommunityProps> = ({ onNavigate }) => {
  const { addXp } = useUser();
  const { addToast } = useToast();
  const { user } = useAuth();
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  
  // Create Post Form State
  const [postTitle, setPostTitle] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postCategory, setPostCategory] = useState<PostCategory>('motivation');
  const [errors, setErrors] = useState<{title?: string, content?: string}>({});

  // Filters & UI State
  const [activeCategory, setActiveCategory] = useState<'all' | PostCategory>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'popular'>('recent'); // New Sort State
  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);

  // State pour gérer le texte des commentaires pour chaque post individuellement
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  // NO FAKE DATA: Empty Array for Real Data Only
  const [posts, setPosts] = useState<Post[]>([]);

  // Helpers pour récupérer les infos utilisateur
  const getCurrentUsername = () => user?.user_metadata?.username || 'Moi';
  const getCurrentAvatar = () => user?.user_metadata?.avatar || 'from-gray-400 to-gray-600';

  // Mock Data: Leaderboard (Top 5)
  const currentUserName = getCurrentUsername();

  // Simulated Global Leaderboard (Visual only, to show new badge system)
  const leaderboard: LeaderboardEntry[] = [
    { rank: 1, name: 'DisciplineMaster', badge: 'Visionnaire', points: 3456, successRate: 98 },
    { rank: 2, name: 'IronWill_99', badge: 'Ambition', points: 3234, successRate: 95 },
    { rank: 3, name: 'BeastMode_47', badge: 'Endurance', points: 3123, successRate: 92 },
    { rank: 4, name: currentUserName, badge: 'Novice', points: 0, successRate: 0 }, // Current user (Empty Start)
    { rank: 5, name: 'FocusKing', badge: 'Maîtrise Ém.', points: 2750, successRate: 85 },
  ];

  const handleLike = (id: string) => {
    setPosts(posts.map(post => {
      if (post.id === id) {
        if (!post.likedByMe) {
          addXp(XP_VALUES.LIKE, "J'aime");
        } else {
          // Retire l'XP si on annule le like
          addXp(-XP_VALUES.LIKE, "J'aime annulé");
        }
        return {
          ...post,
          likes: post.likedByMe ? post.likes - 1 : post.likes + 1,
          likedByMe: !post.likedByMe
        };
      }
      return post;
    }));
  };

  const validateForm = () => {
    const newErrors: {title?: string, content?: string} = {};
    if (postTitle.length < 10) newErrors.title = "Le titre doit faire au moins 10 caractères.";
    if (postContent.length < 50) newErrors.content = "Le message doit faire au moins 50 caractères.";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCreatePost = () => {
    if (!validateForm()) return;

    const newPost: Post = {
      id: Date.now().toString(),
      author: { 
        name: getCurrentUsername(), 
        badge: 'Ambition', // Default badge for new post
        avatarColor: getCurrentAvatar() 
      },
      timestamp: 'À l\'instant',
      createdAt: new Date(),
      title: postTitle,
      content: postContent,
      category: postCategory,
      likes: 0,
      comments: 0,
      likedByMe: false,
      commentsList: []
    };

    setPosts([newPost, ...posts]);
    addXp(XP_VALUES.POST, "Nouveau Post");
    // Removed manual toast

    setIsPostModalOpen(false);
    setPostTitle('');
    setPostContent('');
    setPostCategory('motivation');
    setErrors({});
  };

  const toggleComments = (id: string) => {
    setExpandedPostId(expandedPostId === id ? null : id);
  };

  const handleInputChange = (postId: string, value: string) => {
    setCommentInputs(prev => ({ ...prev, [postId]: value }));
  };

  const handleAddComment = (postId: string) => {
    const content = commentInputs[postId]?.trim();
    if (!content) return;

    // Création du nouveau commentaire avec les vraies infos
    const newComment: Comment = {
      id: Date.now().toString(),
      author: getCurrentUsername(),
      avatarColor: getCurrentAvatar(),
      content: content,
      timestamp: 'À l\'instant'
    };

    // Mise à jour de l'état des posts
    setPosts(prevPosts => prevPosts.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          comments: post.comments + 1,
          commentsList: [...(post.commentsList || []), newComment]
        };
      }
      return post;
    }));

    // Récompense et Nettoyage
    addXp(XP_VALUES.COMMENT, "Commentaire");
    // Removed manual toast

    setCommentInputs(prev => ({ ...prev, [postId]: '' })); // Vide le champ spécifique
  };

  const getCategoryIcon = (cat: PostCategory, colorClass?: string) => {
    switch (cat) {
      case 'victory': return <Trophy size={14} className={colorClass ?? "text-gold-500"} />;
      case 'motivation': return <Flame size={14} className={colorClass ?? "text-orange-500"} />;
      case 'lesson': return <BookOpen size={14} className={colorClass ?? "text-blue-500"} />;
      case 'challenge': return <Target size={14} className={colorClass ?? "text-red-500"} />;
    }
  };

  const getCategoryLabel = (cat: PostCategory) => {
    switch (cat) {
      case 'victory': return 'Victoire';
      case 'motivation': return 'Motivation';
      case 'lesson': return 'Leçon';
      case 'challenge': return 'Défi';
    }
  };

  // NOUVEAU: Récupération de l'icône du badge
  const getBadgeIcon = (badgeName: string | undefined, className: string = "") => {
    if (!badgeName) return null;
    
    // Mapping direct vers les icônes définies dans UserContext/Badges.tsx
    switch (badgeName) {
      case 'Discipline': return <ShieldCheck size={10} className={className} />;
      case 'Constance': return <InfinityIcon size={10} className={className} />;
      case 'Anti-Procrastination': return <Zap size={10} className={className} />;
      case 'Focus Absolu': return <Target size={10} className={className} />;
      case 'Stoïcien': return <Mountain size={10} className={className} />;
      case 'Maîtrise Ém.': return <Heart size={10} className={className} />;
      case 'Endurance': return <BatteryFull size={10} className={className} />;
      case 'Ambition': return <TrendingUp size={10} className={className} />;
      case 'Visionnaire': return <Eye size={10} className={className} />;
      case 'Résilience': return <Anchor size={10} className={className} />;
      default: return <Award size={10} className={className} />;
    }
  };

  // Helper pour rendre l'avatar (Image ou Gradient)
  const renderAvatar = (avatar: string, name: string, sizeClass: string = "w-10 h-10", textSizeClass: string = "text-sm") => {
    const isImage = avatar.startsWith('http') || avatar.startsWith('data:');
    
    if (isImage) {
      return (
        <img 
          src={avatar} 
          alt={name} 
          className={`${sizeClass} rounded-full object-cover shadow-inner bg-dark-800`} 
        />
      );
    }
    
    return (
      <div className={`${sizeClass} rounded-full bg-gradient-to-br ${avatar} flex items-center justify-center text-dark-950 font-bold ${textSizeClass} shadow-inner`}>
        {name ? name.substring(0, 2).toUpperCase() : '?'}
      </div>
    );
  };

  const filteredAndSortedPosts = useMemo(() => {
    let result = activeCategory === 'all' 
      ? posts 
      : posts.filter(p => p.category === activeCategory);
    
    return result.sort((a, b) => {
      if (sortBy === 'popular') {
        return b.likes - a.likes;
      } else {
        return b.createdAt.getTime() - a.createdAt.getTime();
      }
    });
  }, [posts, activeCategory, sortBy]);

  return (
    <div className="pb-24 animate-fade-in space-y-8">
      {/* 1. Header */}
      <div className="text-center space-y-1 mb-6">
        <h1 className="text-3xl font-display font-black text-gold-500 tracking-tighter uppercase drop-shadow-md flex items-center justify-center gap-3">
          <Users size={32} /> BROTHERHOOD
        </h1>
        <p className="text-xs text-gray-400 font-medium tracking-widest uppercase">
          La Communauté des Disciplinés
        </p>
      </div>

      {/* 2. My Position & Stats */}
      <div className="space-y-3">
        <div className="flex justify-between items-end px-1">
           <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
            <Target size={14} /> Ma Position
          </h3>
        </div>
        <div className="bg-dark-800 rounded-xl p-4 border border-dark-700 flex items-center justify-between relative overflow-hidden">
           <div className="absolute left-0 top-0 w-32 h-32 bg-gold-500/5 blur-3xl rounded-full"></div>
           
           <div className="flex items-center gap-6 relative z-10">
              <div className="relative group">
                  <div className="absolute inset-0 bg-gold-500/30 blur-xl rounded-full animate-pulse"></div>
                  <div className="w-16 h-16 relative flex items-center justify-center">
                    <svg className="absolute inset-0 w-full h-full rotate-[-90deg]" viewBox="0 0 100 100">
                       <defs>
                          <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                             <stop offset="0%" stopColor="#FFD700" />
                             <stop offset="100%" stopColor="#D4AF37" />
                          </linearGradient>
                       </defs>
                       <circle cx="50" cy="50" r="46" fill="none" stroke="#222" strokeWidth="4" />
                       <circle cx="50" cy="50" r="46" fill="none" stroke="url(#goldGradient)" strokeWidth="4" strokeDasharray="289" strokeDashoffset="40" strokeLinecap="round" />
                    </svg>
                    <div className="w-14 h-14 rounded-full bg-dark-950 flex flex-col items-center justify-center border-2 border-gold-500 shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)] z-10">
                       <span className="text-[8px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-0.5">RANG</span>
                       <span className="text-3xl font-display font-black text-white drop-shadow-[0_0_5px_rgba(255,215,0,0.5)] leading-none">?</span>
                    </div>
                    <div className="absolute -bottom-2 bg-gradient-to-r from-gold-500 to-yellow-600 text-dark-950 text-[8px] font-bold px-1.5 py-0.5 rounded border border-dark-900 shadow-lg z-20 flex items-center gap-0.5">
                       <Trophy size={8} fill="currentColor" />
                       <span>NOVICE</span>
                    </div>
                  </div>
              </div>

              <div>
                <div className="text-3xl font-bold text-gold-500 font-display flex items-baseline gap-1">
                  0 <span className="text-xs text-gray-500 font-sans font-medium uppercase tracking-wide">pts</span>
                </div>
                <div className="text-[10px] text-gray-500 font-bold flex flex-col sm:flex-row sm:items-center sm:gap-2 mt-1">
                   <span>Commencez à gagner de l'XP</span>
                </div>
              </div>
           </div>
        </div>
      </div>

      {/* 3. Global Leaderboard */}
      <div className="bg-dark-900 rounded-xl border border-dark-800 overflow-hidden">
        <div className="p-3 border-b border-dark-800 flex justify-between items-center">
           <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Classement Mondial</h3>
           <button 
              onClick={() => onNavigate('leaderboard')}
              className="text-[10px] text-gold-500 cursor-pointer hover:underline hover:text-gold-400 transition-colors"
           >
             Voir tout
           </button>
        </div>
        {leaderboard.map((user) => {
          const isCurrentUser = user.name === currentUserName;
          return (
            <div 
              key={user.rank} 
              className={`
                flex items-center justify-between p-3 border-b border-dark-800 last:border-0 transition-colors
                ${isCurrentUser ? 'bg-gold-500/5 border-l-4 border-l-gold-500' : 'hover:bg-dark-800/50'}
              `}
            >
              <div className="flex items-center gap-3">
                <div className={`
                  w-6 h-6 rounded flex items-center justify-center font-bold text-xs
                  ${user.rank === 1 ? 'bg-gold-500 text-dark-950 shadow-[0_0_10px_rgba(255,215,0,0.3)]' : 
                    user.rank === 2 ? 'bg-gray-300 text-dark-950' : 
                    user.rank === 3 ? 'bg-orange-700 text-white' : 'bg-dark-800 text-gray-500'}
                `}>
                  {user.rank}
                </div>
                <div className="flex flex-col">
                    <span className={`text-sm font-bold flex items-center gap-2 ${user.rank <= 3 ? 'text-gold-100' : 'text-gray-300'} ${isCurrentUser ? 'text-gold-500' : ''}`}>
                      {user.name} 
                      {isCurrentUser && <span className="text-[8px] bg-gold-500 text-dark-950 px-1 py-0.5 rounded font-bold uppercase tracking-wide">Moi</span>}
                      {!isCurrentUser && (
                        <span className="text-[10px] font-normal text-gray-500 flex items-center gap-1">
                          • {getBadgeIcon(user.badge, "text-gold-500")} {user.badge}
                        </span>
                      )}
                    </span>
                </div>
              </div>
              <div className="text-right">
                <div className={`text-sm font-bold font-mono ${isCurrentUser ? 'text-gold-500' : 'text-gray-400'}`}>{user.points}</div>
                <div className="text-[9px] text-gray-500">{user.successRate}% succès</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 4. Feed Section */}
      <div className="space-y-4">
         <div className="flex justify-between items-center px-1">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
              <MessageCircle size={14} /> Fil d'actualité
            </h3>
            <button 
              onClick={() => setIsPostModalOpen(true)}
              className="bg-gold-500 text-dark-950 p-2 rounded-full shadow-lg shadow-gold-500/20 active:scale-90 transition-transform"
            >
              <Plus size={18} strokeWidth={3} />
            </button>
         </div>

         {/* Filters & Sorting */}
         <div className="flex flex-col gap-2">
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {(['all', 'victory', 'motivation', 'lesson', 'challenge'] as const).map(cat => {
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`
                      px-3 py-1.5 rounded-full text-[10px] font-bold uppercase border whitespace-nowrap transition-all flex items-center gap-1.5
                      ${isActive 
                        ? 'bg-gold-500 text-dark-950 border-gold-500' 
                        : 'bg-dark-800 text-gray-500 border-dark-700 hover:border-gray-500'}
                    `}
                  >
                    {cat === 'all' 
                      ? <Filter size={14} className={isActive ? "text-dark-950" : "text-gray-500"} /> 
                      : getCategoryIcon(cat, isActive ? "text-dark-950" : undefined)
                    }
                    {cat === 'all' ? 'Tout' : getCategoryLabel(cat)}
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end">
               <button 
                 onClick={() => setSortBy(sortBy === 'recent' ? 'popular' : 'recent')}
                 className="flex items-center gap-2 text-[10px] font-bold uppercase bg-dark-800 border border-dark-700 text-gray-400 px-3 py-1.5 rounded-lg hover:text-white transition-colors"
               >
                 <ArrowUpDown size={12} />
                 Trier par: <span className="text-gold-500">{sortBy === 'recent' ? 'Récents' : 'Populaires'}</span>
               </button>
            </div>
         </div>

         {filteredAndSortedPosts.length === 0 ? (
           <div className="text-center py-12 text-gray-500 text-xs italic bg-dark-800/50 rounded-xl border border-dark-700/50 border-dashed">
             Soyez le premier à poster quelque chose !
           </div>
         ) : (
           filteredAndSortedPosts.map(post => (
           <div key={post.id} className="bg-dark-800 rounded-xl p-4 border border-dark-700 border-l-4 border-l-gold-500 shadow-md">
             {/* Post Header */}
             <div className="flex items-center gap-3 mb-3">
                {renderAvatar(post.author.avatarColor, post.author.name)}
                <div className="flex-1">
                   <div className="flex justify-between items-start">
                      <span className="text-sm font-bold text-white">
                        {post.author.name} 
                        <span className="text-xs font-normal text-gold-500 flex items-center gap-1 ml-1">
                           • {getBadgeIcon(post.author.badge, "text-gold-500")} {post.author.badge}
                        </span>
                      </span>
                      <span className="text-[10px] text-gray-500">
                        {post.createdAt.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                      </span>
                   </div>
                   <div className="flex items-center gap-1 text-[10px] text-gray-400 mt-0.5">
                     {getCategoryIcon(post.category)}
                     <span className="uppercase">{getCategoryLabel(post.category)}</span>
                   </div>
                </div>
             </div>

             {/* Post Content */}
             <div className="mb-4">
                <h4 className="text-base font-bold text-gray-100 mb-1">{post.title}</h4>
                <p className="text-sm text-gray-400 leading-relaxed whitespace-pre-line">{post.content}</p>
             </div>

             {/* Post Actions */}
             <div className="flex items-center justify-between border-t border-dark-700 pt-3">
                <button 
                  onClick={() => handleLike(post.id)}
                  className={`flex items-center gap-1.5 text-xs font-medium transition-colors ${post.likedByMe ? 'text-red-500' : 'text-gray-500 hover:text-white'}`}
                >
                  <Heart size={16} className={post.likedByMe ? 'fill-current' : ''} /> {post.likes}
                </button>
                <button 
                  onClick={() => toggleComments(post.id)}
                  className={`flex items-center gap-1.5 text-xs font-medium transition-colors ${expandedPostId === post.id ? 'text-gold-500' : 'text-gray-500 hover:text-white'}`}
                >
                  <MessageCircle size={16} /> {post.commentsList?.length || post.comments}
                  {expandedPostId === post.id ? <ChevronUp size={12}/> : <ChevronDown size={12}/>}
                </button>
                <button className="flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-white transition-colors">
                  <Share2 size={16} />
                </button>
             </div>

             {/* Comments Section */}
             {expandedPostId === post.id && (
               <div className="mt-3 pt-3 border-t border-dark-700/50 space-y-3 animate-fade-in">
                 {post.commentsList && post.commentsList.length > 0 ? (
                   post.commentsList.map(comment => (
                     <div key={comment.id} className="flex gap-2">
                       {renderAvatar(comment.avatarColor || 'from-gray-600 to-gray-800', comment.author, "w-6 h-6", "text-[10px]")}
                       <div className="bg-dark-900 rounded-lg rounded-tl-none p-2 flex-1">
                         <div className="flex justify-between items-baseline mb-1">
                           <span className="text-xs font-bold text-gray-300">{comment.author}</span>
                           <span className="text-[9px] text-gray-600">{comment.timestamp}</span>
                         </div>
                         <p className="text-xs text-gray-400">{comment.content}</p>
                       </div>
                     </div>
                   ))
                 ) : (
                   <p className="text-xs text-gray-600 italic text-center">Aucun commentaire pour le moment.</p>
                 )}
                 <div className="flex gap-2 mt-2">
                   <input 
                     type="text" 
                     placeholder="Ajouter un commentaire..." 
                     value={commentInputs[post.id] || ''}
                     onChange={(e) => handleInputChange(post.id, e.target.value)}
                     maxLength={200}
                     className="flex-1 bg-dark-950 border border-dark-700 rounded-full px-3 py-1.5 text-xs text-white focus:outline-none focus:border-gold-500" 
                     onKeyDown={(e) => {
                       if (e.key === 'Enter') {
                          handleAddComment(post.id);
                       }
                     }}
                   />
                   <button 
                     onClick={() => handleAddComment(post.id)}
                     className="text-gold-500 p-1.5 hover:scale-110 transition-transform"
                   >
                     <Send size={14} />
                   </button>
                 </div>
               </div>
             )}
           </div>
           ))
         )}
      </div>

      {/* Create Post Modal */}
      <Modal 
        isOpen={isPostModalOpen} 
        onClose={() => setIsPostModalOpen(false)}
        title="Créer un post"
      >
        <div className="space-y-4">
           <div className="space-y-2">
              <label className="text-xs uppercase font-bold text-gray-500">Titre</label>
              <input 
                type="text" 
                value={postTitle}
                onChange={(e) => setPostTitle(e.target.value)}
                maxLength={50}
                placeholder="Un titre accrocheur..." 
                className={`w-full bg-dark-950 border ${errors.title ? 'border-red-500' : 'border-dark-700'} rounded-lg p-3 text-white focus:border-gold-500 focus:outline-none transition-colors`}
              />
              {errors.title && <span className="text-[10px] text-red-500 flex items-center gap-1"><AlertCircle size={10}/> {errors.title}</span>}
              <div className="text-[10px] text-right text-gray-600">{postTitle.length}/50</div>
           </div>

           <div className="space-y-2">
              <label className="text-xs uppercase font-bold text-gray-500">Catégorie</label>
              <div className="grid grid-cols-4 gap-2">
                 {(['victory', 'motivation', 'lesson', 'challenge'] as PostCategory[]).map(cat => (
                   <button
                    key={cat}
                    onClick={() => setPostCategory(cat)}
                    className={`
                      flex flex-col items-center justify-center p-2 rounded-lg border text-[10px] uppercase font-bold gap-1 transition-all
                      ${postCategory === cat 
                        ? 'bg-gold-500/10 border-gold-500 text-gold-500' 
                        : 'bg-dark-950 border-dark-700 text-gray-500 hover:bg-dark-800'}
                    `}
                   >
                     {getCategoryIcon(cat)}
                     {cat === 'victory' ? 'Victoire' : cat === 'motivation' ? 'Motiv.' : cat === 'lesson' ? 'Leçon' : 'Défi'}
                   </button>
                 ))}
              </div>
           </div>

           <div className="space-y-2">
              <label className="text-xs uppercase font-bold text-gray-500">Message</label>
              <textarea 
                rows={6}
                value={postContent}
                onChange={(e) => setPostContent(e.target.value)}
                maxLength={500}
                placeholder="Partagez votre expérience avec la communauté..." 
                className={`w-full bg-dark-950 border ${errors.content ? 'border-red-500' : 'border-dark-700'} rounded-lg p-3 text-white text-sm focus:border-gold-500 focus:outline-none`}
              />
              {errors.content && <span className="text-[10px] text-red-500 flex items-center gap-1"><AlertCircle size={10}/> {errors.content}</span>}
              <div className="text-[10px] text-right text-gray-600">{postContent.length}/500</div>
           </div>

           <div className="flex gap-3 pt-2">
             <Button variant="ghost" fullWidth onClick={() => setIsPostModalOpen(false)}>
               Annuler
             </Button>
             <Button fullWidth onClick={handleCreatePost}>
               Publier
             </Button>
           </div>
        </div>
      </Modal>

    </div>
  );
};
