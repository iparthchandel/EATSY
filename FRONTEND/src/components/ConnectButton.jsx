import React, { useState, useContext } from 'react';
import { Send, Loader } from 'lucide-react';
import { api } from '../lib/api';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

const ConnectButton = ({ userId, userName, userAvatar, onChatOpen }) => {
  const { user } = useContext(AuthContext);
  const [isLoading, setIsLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  if (!user || user._id === userId) {
    return null; // Don't show for own profile
  }

  const handleConnect = async () => {
    setIsLoading(true);
    try {
      const response = await api.post(`/chat/conversation/${userId}`);
      console.log('ConnectButton - API response:', response.data);
      if (response.data.success) {
        toast.success(`Connected with ${userName}!`);
        setShowConfirm(false);
        console.log('ConnectButton - Calling onChatOpen with:', response.data.chat);
        onChatOpen?.(response.data.chat);
      }
    } catch (error) {
      console.error('Error creating conversation:', error);
      toast.error(error.response?.data?.message || 'Error connecting');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setShowConfirm(true)}
        className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-xs font-medium rounded-lg hover:shadow-lg transition"
      >
        <Send size={14} />
        <span className="hidden sm:inline">Connect</span>
      </motion.button>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setShowConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 max-w-sm mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-4 mb-4">
                {userAvatar ? (
                  <img
                    src={userAvatar}
                    alt={userName}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold">
                    {userName?.charAt(0)}
                  </div>
                )}
                <div>
                  <h3 className="font-semibold text-lg dark:text-white">{userName}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Ready to chat?</p>
                </div>
              </div>
              <p className="text-gray-700 dark:text-gray-300 text-sm mb-6">
                Start a real-time conversation with {userName}.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowConfirm(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConnect}
                  disabled={isLoading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition font-medium flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <Loader size={16} className="animate-spin" />
                      <span>Connecting...</span>
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      <span>Start Chat</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ConnectButton;
