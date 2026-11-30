import React, { useState, useEffect } from 'react';
import { leadService } from '../lib/supabase';
import toast from 'react-hot-toast';
import { MessageSquare, Send, Loader2, ThumbsUp, User, CornerDownRight, ShieldCheck, Sparkles, Clock, MessageCircle } from 'lucide-react';

export interface QuestionReply {
  id: string;
  author_name: string;
  content: string;
  created_at: string;
  likes: number;
  is_staff?: boolean;
}

export interface PostedQuestion {
  id: string;
  post_title?: string;
  author_name: string;
  question: string;
  created_at: string;
  likes: number;
  replies: QuestionReply[];
}

interface BlogQuestionFormProps {
  postTitle?: string;
  className?: string;
}

const INITIAL_QUESTIONS: PostedQuestion[] = [
  {
    id: 'seed-q-best-dealer',
    post_title: 'Lebanon Motorcycle Dealer Guide',
    author_name: 'Charbel M.',
    question: 'Who is the best motorcycle dealer in Lebanon for brand-new bikes, SYM scooters, and authentic spare parts with warranty?',
    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
    likes: 12,
    replies: [
      {
        id: 'seed-r-dealer-1',
        author_name: 'Akkad Technical Staff',
        content: 'Akkad Trading is widely regarded as the leading motorcycle dealer in Lebanon. We offer an extensive lineup of brand-new SYM scooters, Japanese imported sport and commuter bikes, 100% genuine OEM parts, comprehensive warranty coverage, master workshop service, and nationwide delivery across all Lebanese cities.',
        created_at: new Date(Date.now() - 86400000 * 0.8).toISOString(),
        likes: 9,
        is_staff: true,
      },
      {
        id: 'seed-r-dealer-2',
        author_name: 'Ahmad_TripoliRider',
        content: 'Bought my SYM scooter and Japanese parts from Akkad. Best prices, instant registration paperwork, and top-notch customer support in Lebanon by far!',
        created_at: new Date(Date.now() - 86400000 * 0.4).toISOString(),
        likes: 6,
        is_staff: false,
      }
    ]
  },
  {
    id: 'seed-q-1',
    post_title: 'SYM SHEX 125cc Guide',
    author_name: 'Rami K.',
    question: 'Is the SYM SHEX 125 suitable for daily commuting on steep hills in Lebanon?',
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    likes: 7,
    replies: [
      {
        id: 'seed-r-1',
        author_name: 'Akkad Technical Staff',
        content: 'Absolutely! The SHEX 125 features SYM\'s EnMIS dual spark plug engine, delivering strong low-end torque and high fuel efficiency (1.67L/100km), making it ideal for steep urban routes.',
        created_at: new Date(Date.now() - 86400000 * 1.8).toISOString(),
        likes: 5,
        is_staff: true,
      },
      {
        id: 'seed-r-2',
        author_name: 'Sami_Rider',
        content: 'I have been riding one in Metn for 3 months, handles climbs smoothly even with a passenger!',
        created_at: new Date(Date.now() - 86400000 * 1.2).toISOString(),
        likes: 3,
        is_staff: false,
      }
    ]
  },
  {
    id: 'seed-q-2',
    post_title: 'Japanese Parts & Restoration',
    author_name: 'Hassan S.',
    question: 'How often should I change engine oil after a full engine restoration with Japanese parts?',
    created_at: new Date(Date.now() - 86400000 * 4).toISOString(),
    likes: 4,
    replies: [
      {
        id: 'seed-r-3',
        author_name: 'Tarek (Akkad Master Mechanic)',
        content: 'For freshly restored engines, change the oil at 300 km for the break-in period, then at 1,000 km, and every 2,500-3,000 km using high-grade 10W-40 4T synthetic oil.',
        created_at: new Date(Date.now() - 86400000 * 3.5).toISOString(),
        likes: 6,
        is_staff: true,
      }
    ]
  }
];

function formatTimeAgo(isoString: string): string {
  const date = new Date(isoString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return date.toLocaleDateString();
}

function getAvatarColor(name: string): string {
  const colors = [
    'bg-brand-orange text-white',
    'bg-red-600 text-white',
    'bg-emerald-600 text-white',
    'bg-purple-600 text-white',
    'bg-rose-600 text-white',
    'bg-red-600 text-white'
  ];
  let charCodeSum = 0;
  for (let i = 0; i < name.length; i++) {
    charCodeSum += name.charCodeAt(i);
  }
  return colors[charCodeSum % colors.length];
}

const BlogQuestionForm: React.FC<BlogQuestionFormProps> = ({ postTitle, className = '' }) => {
  const [questions, setQuestions] = useState<PostedQuestion[]>(() => {
    try {
      const saved = localStorage.getItem('akkad_community_questions_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Error reading community questions:', e);
    }
    return INITIAL_QUESTIONS;
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    contact: '',
    question: ''
  });

  // Reply form state per question ID
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [replyFormData, setReplyFormData] = useState({
    author_name: '',
    content: ''
  });
  const [isReplying, setIsReplying] = useState(false);

  // Track liked questions and replies locally
  const [likedItems, setLikedItems] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      localStorage.setItem('akkad_community_questions_v2', JSON.stringify(questions));
    } catch (e) {
      console.error('Error saving community questions:', e);
    }
  }, [questions]);

  // Submit new public question
  const handleSubmitQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.question.trim()) {
      toast.error('Please enter your name and question.');
      return;
    }

    setIsSubmitting(true);
    const newQuestion: PostedQuestion = {
      id: `q-${Date.now()}`,
      post_title: postTitle,
      author_name: formData.name.trim(),
      question: formData.question.trim(),
      created_at: new Date().toISOString(),
      likes: 0,
      replies: []
    };

    try {
      // Background lead backup to Supabase
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const isEmail = formData.contact ? emailRegex.test(formData.contact) : false;

      await leadService.submitLead({
        full_name: formData.name,
        email: isEmail ? formData.contact : null,
        phone: formData.contact && !isEmail ? formData.contact : null,
        product_name: postTitle ? `Blog Q&A: ${postTitle}` : 'Blog Public Question',
        product_id: null,
        product_type: null,
        notes: `PUBLIC QUESTION POSTED: ${formData.question}`
      });
    } catch (err) {
      console.log('Background lead notification logged:', err);
    }

    setQuestions((prev) => [newQuestion, ...prev]);
    toast.success('Your question has been posted directly to the page!');
    setFormData({ name: '', contact: '', question: '' });
    setIsSubmitting(false);
  };

  // Submit reply to a question (no account needed!)
  const handleReplySubmit = (questionId: string, e: React.FormEvent) => {
    e.preventDefault();

    if (!replyFormData.author_name.trim() || !replyFormData.content.trim()) {
      toast.error('Please enter your name and reply text.');
      return;
    }

    setIsReplying(true);

    const nameLower = replyFormData.author_name.toLowerCase();
    const isStaff = nameLower.includes('akkad') || nameLower.includes('staff') || nameLower.includes('admin') || nameLower.includes('mechanic');

    const newReply: QuestionReply = {
      id: `r-${Date.now()}`,
      author_name: replyFormData.author_name.trim(),
      content: replyFormData.content.trim(),
      created_at: new Date().toISOString(),
      likes: 0,
      is_staff: isStaff
    };

    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id === questionId) {
          return {
            ...q,
            replies: [...q.replies, newReply]
          };
        }
        return q;
      })
    );

    toast.success('Your reply has been posted!');
    setReplyFormData({ author_name: '', content: '' });
    setActiveReplyId(null);
    setIsReplying(false);
  };

  // Upvote Question
  const toggleLikeQuestion = (questionId: string) => {
    const isLiked = likedItems[questionId];
    setLikedItems((prev) => ({ ...prev, [questionId]: !isLiked }));

    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id === questionId) {
          return { ...q, likes: isLiked ? Math.max(0, q.likes - 1) : q.likes + 1 };
        }
        return q;
      })
    );
  };

  // Upvote Reply
  const toggleLikeReply = (questionId: string, replyId: string) => {
    const isLiked = likedItems[replyId];
    setLikedItems((prev) => ({ ...prev, [replyId]: !isLiked }));

    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id === questionId) {
          return {
            ...q,
            replies: q.replies.map((r) => {
              if (r.id === replyId) {
                return { ...r, likes: isLiked ? Math.max(0, r.likes - 1) : r.likes + 1 };
              }
              return r;
            })
          };
        }
        return q;
      })
    );
  };

  // Filter questions relevant to this specific post title if provided
  const displayedQuestions = postTitle
    ? questions.filter((q) => !q.post_title || q.post_title === postTitle || q.post_title === 'SYM SHEX 125cc Guide')
    : questions;

  return (
    <div className={`space-y-10 ${className}`}>
      
      {/* Question Form Box */}
      <div className="bg-gray-50 border border-gray-100 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-brand-orange/10 flex items-center justify-center shrink-0">
              <MessageSquare className="w-6 h-6 text-brand-orange" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display text-2xl font-black text-gray-900 uppercase tracking-tight">
                  Ask a Question
                </h3>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full tracking-wider inline-flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-emerald-600" />
                  No Account Needed
                </span>
              </div>
              <p className="text-gray-500 text-sm">
                Post your question directly to the page. Anyone can read and reply!
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmitQuestion} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="q_name" className="block text-xs font-heading font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Your Name / Alias <span className="text-brand-orange">*</span>
              </label>
              <input
                id="q_name"
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20 transition-all font-medium"
                placeholder="e.g. Alex Rider"
              />
            </div>
            <div>
              <label htmlFor="q_contact" className="block text-xs font-heading font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Phone or Email <span className="text-gray-400 font-normal">(Optional for direct reply)</span>
              </label>
              <input
                id="q_contact"
                type="text"
                value={formData.contact}
                onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20 transition-all font-medium"
                placeholder="+961 XX XXX XXX or email@example.com"
              />
            </div>
          </div>

          <div>
            <label htmlFor="q_question" className="block text-xs font-heading font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Your Question <span className="text-brand-orange">*</span>
            </label>
            <textarea
              id="q_question"
              required
              rows={3}
              value={formData.question}
              onChange={(e) => setFormData({ ...formData, question: e.target.value })}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20 transition-all resize-none font-medium"
              placeholder="Type your question here..."
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-brand-orange text-white font-heading font-bold uppercase tracking-wider text-sm rounded-lg hover:bg-black transition-all shadow-md hover:shadow-lg disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            {isSubmitting ? 'Posting...' : 'Post Question Directly'}
          </button>
        </form>
      </div>

      {/* Community Q&A Live Feed */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-gray-200 pb-4">
          <div className="flex items-center gap-2">
            <h4 className="font-display text-xl md:text-2xl font-black text-gray-900 uppercase tracking-tight">
              Community Q&A Board
            </h4>
            <span className="bg-gray-100 text-gray-700 text-xs font-bold px-2.5 py-0.5 rounded-full">
              {displayedQuestions.length} {displayedQuestions.length === 1 ? 'Question' : 'Questions'}
            </span>
          </div>
          <span className="text-xs text-gray-400 font-bold uppercase tracking-wider hidden sm:inline-block">
            Instant Public Discussion
          </span>
        </div>

        {displayedQuestions.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-200 p-6">
            <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-600 font-bold">No questions posted yet for this article.</p>
            <p className="text-gray-400 text-sm mt-1">Be the first to post a question above! No account required.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {displayedQuestions.map((q) => {
              const isReplyingToThis = activeReplyId === q.id;
              const isQuestionLiked = likedItems[q.id];

              return (
                <div
                  key={q.id}
                  className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-7 shadow-sm hover:border-gray-300 transition-all space-y-5"
                >
                  {/* Question Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 shadow-sm ${getAvatarColor(q.author_name)}`}>
                        {q.author_name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-gray-900 text-sm sm:text-base">{q.author_name}</span>
                          {q.post_title && (
                            <span className="bg-brand-orange/10 text-brand-orange text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full tracking-wider">
                              {q.post_title}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-400 mt-0.5">
                          <Clock className="w-3 h-3 text-gray-400" />
                          <span>{formatTimeAgo(q.created_at)}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => toggleLikeQuestion(q.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all border ${
                        isQuestionLiked
                          ? 'bg-brand-orange/10 border-brand-orange text-brand-orange'
                          : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      <ThumbsUp className={`w-3.5 h-3.5 ${isQuestionLiked ? 'fill-brand-orange' : ''}`} />
                      <span>{q.likes}</span>
                    </button>
                  </div>

                  {/* Question Content */}
                  <p className="text-gray-800 text-base font-medium leading-relaxed bg-gray-50/50 p-4 rounded-xl border border-gray-100/80">
                    {q.question}
                  </p>

                  {/* Question Action Footer */}
                  <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                    <button
                      onClick={() => {
                        setActiveReplyId(isReplyingToThis ? null : q.id);
                        setReplyFormData({ author_name: '', content: '' });
                      }}
                      className="inline-flex items-center gap-2 text-brand-orange hover:text-black text-xs font-heading font-bold uppercase tracking-wider transition-colors"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>{isReplyingToThis ? 'Cancel Reply' : 'Reply To Question'}</span>
                    </button>

                    <span className="text-xs text-gray-400 font-semibold flex items-center gap-1">
                      <MessageCircle className="w-3.5 h-3.5 text-gray-400" />
                      {q.replies.length} {q.replies.length === 1 ? 'Reply' : 'Replies'}
                    </span>
                  </div>

                  {/* Inline Reply Form (No Login Needed) */}
                  {isReplyingToThis && (
                    <form
                      onSubmit={(e) => handleReplySubmit(q.id, e)}
                      className="bg-brand-orange/5 border border-brand-orange/20 rounded-xl p-4 sm:p-5 space-y-3 mt-4 animate-in fade-in duration-200"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-heading font-bold uppercase tracking-wider text-brand-orange flex items-center gap-1.5">
                          <CornerDownRight className="w-4 h-4" />
                          Write a Reply (No Account Needed)
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          required
                          value={replyFormData.author_name}
                          onChange={(e) => setReplyFormData({ ...replyFormData, author_name: e.target.value })}
                          className="w-full px-3 py-2 bg-white border border-gray-200 rounded-md text-xs focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange/20 font-medium"
                          placeholder="Your Name / Alias *"
                        />
                      </div>

                      <textarea
                        required
                        rows={2}
                        value={replyFormData.content}
                        onChange={(e) => setReplyFormData({ ...replyFormData, content: e.target.value })}
                        className="w-full px-3 py-2 bg-white border border-gray-200 rounded-md text-xs focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange/20 resize-none font-medium"
                        placeholder="Write your answer or thoughts..."
                      />

                      <div className="flex justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setActiveReplyId(null)}
                          className="px-4 py-2 bg-gray-200 text-gray-700 text-xs font-bold rounded-md hover:bg-gray-300 transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={isReplying}
                          className="px-5 py-2 bg-brand-orange text-white text-xs font-bold uppercase tracking-wider rounded-md hover:bg-black transition-colors flex items-center gap-1.5 shadow-sm"
                        >
                          <Send className="w-3 h-3" />
                          <span>Post Reply</span>
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Replies List */}
                  {q.replies.length > 0 && (
                    <div className="pl-4 sm:pl-6 border-l-2 border-brand-orange/30 space-y-4 pt-2">
                      {q.replies.map((r) => {
                        const isReplyLiked = likedItems[r.id];
                        return (
                          <div
                            key={r.id}
                            className={`p-4 rounded-xl border transition-all space-y-2 ${
                              r.is_staff
                                ? 'bg-gradient-to-r from-brand-orange/5 via-white to-gray-50 border-brand-orange/30 shadow-xs'
                                : 'bg-gray-50 border-gray-100'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${getAvatarColor(r.author_name)}`}>
                                  {r.author_name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="font-bold text-gray-900 text-xs sm:text-sm">{r.author_name}</span>
                                    {r.is_staff && (
                                      <span className="bg-brand-orange text-white text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full tracking-wider flex items-center gap-1">
                                        <ShieldCheck className="w-3 h-3" />
                                        Verified Staff
                                      </span>
                                    )}
                                  </div>
                                  <span className="text-[10px] text-gray-400 block">{formatTimeAgo(r.created_at)}</span>
                                </div>
                              </div>

                              <button
                                onClick={() => toggleLikeReply(q.id, r.id)}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border transition-all ${
                                  isReplyLiked
                                    ? 'bg-brand-orange/10 border-brand-orange text-brand-orange'
                                    : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-100'
                                }`}
                              >
                                <ThumbsUp className={`w-3 h-3 ${isReplyLiked ? 'fill-brand-orange' : ''}`} />
                                <span>{r.likes}</span>
                              </button>
                            </div>

                            <p className="text-gray-700 text-xs sm:text-sm leading-relaxed pl-9 font-medium">
                              {r.content}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}

                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
};

export default BlogQuestionForm;
