import { useState } from "react";
import { Post, Story, User, Pet } from "@/types";

interface CommunityFeedTabProps {
  posts: Post[];
  stories: Story[];
  currentUser: User;
  currentPet: Pet;
  onLike: (postId: number) => void;
  onComment: (postId: number, comment: string) => void;
  onAddStory: () => void;
  onViewStory: (storyId: number) => void;
  onCreatePost: () => void;
  onShare: (postId: number) => void;
}

export default function CommunityFeedTab({ 
  posts, 
  stories, 
  currentUser, 
  currentPet,
  onLike, 
  onComment, 
  onAddStory, 
  onViewStory,
  onCreatePost,
  onShare
}: CommunityFeedTabProps) {
  // State for comment inputs
  const [commentInputs, setCommentInputs] = useState<Record<number, string>>({});
  
  // Handle comment input change
  const handleCommentChange = (postId: number, value: string) => {
    setCommentInputs(prev => ({ ...prev, [postId]: value }));
  };
  
  // Handle comment submission
  const handleSubmitComment = (postId: number) => {
    const comment = commentInputs[postId];
    if (comment && comment.trim()) {
      onComment(postId, comment);
      // Clear the input after submitting
      setCommentInputs(prev => ({ ...prev, [postId]: "" }));
    }
  };
  
  return (
    <div className="h-full overflow-y-auto pb-16">
      {/* Story Bubbles */}
      <div className="px-4 py-3 bg-white border-b border-gray-200">
        <div className="flex space-x-4 overflow-x-auto scrollbar-hide">
          {/* Add Story Button */}
          <div className="flex flex-col items-center" onClick={onAddStory}>
            <div className="relative w-16 h-16 mb-1">
              <div className="w-full h-full rounded-full bg-gray-100 flex items-center justify-center">
                <i className="ri-add-line text-xl text-primary"></i>
              </div>
            </div>
            <span className="text-xs text-gray-500">Añadir</span>
          </div>
          
          {/* Story Items */}
          {stories.map(story => (
            <div 
              key={story.id} 
              className="flex flex-col items-center"
              onClick={() => onViewStory(story.id)}
            >
              <div className={`w-16 h-16 rounded-full border-2 ${story.viewed ? 'border-gray-300' : 'border-primary'} p-0.5 mb-1`}>
                <img 
                  src={story.petImageUrl} 
                  alt={`Historia de ${story.petName}`}
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
              <span className="text-xs">{story.petName}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Post creation */}
      <div className="p-4 bg-white border-b border-gray-200">
        <div className="flex items-center">
          <img 
            src={currentPet.imageUrl} 
            alt="Tu mascota" 
            className="w-10 h-10 rounded-full object-cover mr-3"
          />
          <div 
            className="flex-1 bg-gray-100 rounded-full px-4 py-2"
            onClick={onCreatePost}
          >
            <input 
              type="text" 
              placeholder={`¿Qué está haciendo ${currentPet.name} hoy?`} 
              className="bg-transparent w-full text-sm outline-none"
              readOnly
            />
          </div>
          <button className="ml-3 text-primary" onClick={onCreatePost}>
            <i className="ri-image-line text-xl"></i>
          </button>
        </div>
      </div>

      {/* Community Posts */}
      {posts.map(post => (
        <div key={post.id} className="bg-white mb-3 border-b border-gray-200">
          {/* Post Header */}
          <div className="p-4 flex justify-between items-center">
            <div className="flex items-center">
              <img 
                src={post.userImageUrl} 
                alt="Avatar de usuario" 
                className="w-10 h-10 rounded-full object-cover"
              />
              <div className="ml-3">
                <p className="font-medium">{post.userName} y {post.petName}</p>
                <p className="text-xs text-gray-500">{post.location} • {post.timeAgo}</p>
              </div>
            </div>
            <button>
              <i className="ri-more-line text-xl text-gray-500"></i>
            </button>
          </div>
          
          {/* Post Content */}
          <div className="px-4 pb-2">
            <p className="text-sm mb-3">{post.content}</p>
            {post.tags && post.tags.length > 0 && (
              <div className="flex space-x-2 mb-2">
                {post.tags.map((tag, index) => (
                  <span key={index} className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
            )}
            {post.placeInfo && (
              <div className="bg-gray-50 p-3 rounded-lg flex items-center mb-2">
                <i className="ri-map-pin-line text-secondary text-lg mr-2"></i>
                <div className="flex-1">
                  <p className="text-xs font-medium">{post.placeInfo.name}</p>
                  <p className="text-xs text-gray-500">{post.placeInfo.address}</p>
                </div>
                <button className="text-secondary text-xs font-semibold">
                  Ver
                </button>
              </div>
            )}
          </div>
          
          {/* Post Image (if present) */}
          {post.imageUrl && (
            <div className="w-full aspect-square">
              <img 
                src={post.imageUrl} 
                alt={`Publicación de ${post.petName}`}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          
          {/* Post Actions */}
          <div className="px-4 py-3 flex justify-between">
            <div className="flex space-x-4">
              <button 
                className="flex items-center"
                onClick={() => onLike(post.id)}
              >
                <i className={`${post.isLiked ? "ri-heart-fill text-primary" : "ri-heart-line"} text-lg mr-1`}></i>
                <span className="text-sm">{post.likes}</span>
              </button>
              <button className="flex items-center">
                <i className="ri-chat-1-line text-lg mr-1"></i>
                <span className="text-sm">{post.comments.length}</span>
              </button>
            </div>
            <button onClick={() => onShare(post.id)}>
              <i className="ri-share-line text-lg"></i>
            </button>
          </div>
          
          {/* Comments Preview */}
          <div className="px-4 pb-4">
            <div className="bg-gray-50 p-3 rounded-lg">
              {post.comments.length > 0 && (
                <div className="flex mb-2">
                  <img 
                    src={post.comments[0].userImageUrl} 
                    alt="Avatar de comentarista" 
                    className="w-7 h-7 rounded-full object-cover mr-2"
                  />
                  <div>
                    <p className="text-xs font-medium">{post.comments[0].userName}</p>
                    <p className="text-xs">{post.comments[0].content}</p>
                  </div>
                </div>
              )}
              <div className="flex items-center">
                <input 
                  type="text" 
                  placeholder="Añadir un comentario..." 
                  className="bg-transparent text-xs flex-1 outline-none"
                  value={commentInputs[post.id] || ""}
                  onChange={(e) => handleCommentChange(post.id, e.target.value)}
                />
                <button 
                  className="text-primary text-xs font-semibold"
                  onClick={() => handleSubmitComment(post.id)}
                >
                  Enviar
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
