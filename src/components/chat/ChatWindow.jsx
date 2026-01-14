import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Box,
  Paper,
  Typography,
  IconButton,
  TextField,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Badge,
  InputAdornment,
  Tooltip,
  CircularProgress,
  Chip,
  Menu,
  MenuItem,
  ListItemIcon,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Autocomplete,
  Zoom,
  alpha,
  useTheme,
  Alert,
  Snackbar,
} from '@mui/material';
import {
  Send as SendIcon,
  Close as CloseIcon,
  Search as SearchIcon,
  Delete as DeleteIcon,
  Info as InfoIcon,
  Add as AddIcon,
  Chat as ChatIcon,
  Check as CheckIcon,
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDistanceToNow, format, parseISO } from 'date-fns';
import { chatService } from '../../services/chat.service';
import { membersService } from '../../services/members.service';

// Global style component
const GlobalStyles = () => (
  <style>
    {`
      @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.5; }
      }
    `}
  </style>
);

const ChatWindow = ({ open, onClose, initialConversationId = null }) => {
  const theme = useTheme();
  
  // Get real user from localStorage (adjust based on your auth system)
  const getUserFromStorage = () => {
    try {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        return JSON.parse(userStr);
      }
    } catch (error) {
      console.error('Error parsing user from localStorage:', error);
    }
    
    // Fallback to localStorage items
    return {
      id: localStorage.getItem('userId') || 'unknown',
      username: localStorage.getItem('username') || 'User',
      email: localStorage.getItem('userEmail') || '',
      firstName: localStorage.getItem('userFirstName') || '',
      lastName: localStorage.getItem('userLastName') || '',
      name: localStorage.getItem('userName') || 'User',
    };
  };
  
  const user = getUserFromStorage();
  
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [messageMenuAnchor, setMessageMenuAnchor] = useState(null);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [showNewConversationDialog, setShowNewConversationDialog] = useState(false);
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [membersList, setMembersList] = useState([]);
  const [unreadCounts, setUnreadCounts] = useState({});
  const [error, setError] = useState(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('success');
  
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const showSnackbar = useCallback((message, severity = 'success') => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  }, []);

  // Load conversations and messages
  useEffect(() => {
    if (open) {
      loadMessages();
      if (initialConversationId) {
        loadConversation(initialConversationId);
      }
    } else {
      setSelectedConversation(null);
      setMessages([]);
      setSearchQuery('');
      setError(null);
    }
  }, [open, initialConversationId]);

  // Helper function to extract array from different response formats
  const extractArrayFromResponse = (data) => {
    if (Array.isArray(data)) {
      return data;
    } else if (data && typeof data === 'object') {
      if (Array.isArray(data.items)) {
        return data.items;
      } else if (Array.isArray(data.members)) {
        return data.members;
      } else if (Array.isArray(data.data)) {
        return data.data;
      } else if (Array.isArray(data.messages)) {
        return data.messages;
      }
    }
    return [];
  };

  // Extract conversations from messages
  const extractConversationsFromMessages = (messagesData) => {
    if (!Array.isArray(messagesData) || messagesData.length === 0) {
      return [];
    }
    
    const conversationsMap = {};
    
    messagesData.forEach(msg => {
      if (!msg) return;
      
      // Create conversation ID based on participants
      let convId;
      if (msg.conversationId) {
        convId = msg.conversationId;
      } else if (msg.senderId && msg.recipientId) {
        // Sort IDs to create consistent conversation ID
        const participants = [msg.senderId, msg.recipientId].sort();
        convId = `conv_${participants[0]}_${participants[1]}`;
      } else if (msg.senderId) {
        convId = `conv_${msg.senderId}_${user?.id || 'user'}`;
      } else {
        convId = `conv_unknown_${Date.now()}`;
      }
      
      if (!conversationsMap[convId]) {
        conversationsMap[convId] = {
          id: convId,
          title: msg.conversationName || 
                (msg.recipientName && msg.senderId === user?.id ? msg.recipientName : msg.senderName) || 
                'Chat',
          participants: [
            { 
              id: msg.senderId, 
              name: msg.senderName || 'User',
              email: msg.senderEmail,
            }
          ],
          lastMessage: msg,
          messageCount: 0,
          unreadCount: 0,
          lastMessageTime: msg.timestamp || msg.createdAt || msg.sentAt,
        };
      }
      
      conversationsMap[convId].messageCount++;
      
      // Update last message if this one is newer
      const currentLastTime = conversationsMap[convId].lastMessageTime;
      const msgTime = msg.timestamp || msg.createdAt || msg.sentAt;
      if (new Date(msgTime) > new Date(currentLastTime)) {
        conversationsMap[convId].lastMessage = msg;
        conversationsMap[convId].lastMessageTime = msgTime;
      }
      
      // Count unread messages (not from current user)
      if (!msg.read && msg.senderId !== user?.id) {
        conversationsMap[convId].unreadCount++;
      }
    });
    
    return Object.values(conversationsMap).sort((a, b) => {
      const dateA = a.lastMessageTime ? new Date(a.lastMessageTime) : new Date(0);
      const dateB = b.lastMessageTime ? new Date(b.lastMessageTime) : new Date(0);
      return dateB - dateA;
    });
  };

  const loadMessages = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('📋 Fetching chat messages...');
      
      // Get real messages from API
      const data = await chatService.getMessages();
      
      console.log('📊 Messages API Response:', data);
      
      // Handle different response formats
      const messagesArray = extractArrayFromResponse(data);
      
      console.log('✅ Processed messages:', messagesArray.length);
      
      // If no messages from API, check local storage
      if (messagesArray.length === 0) {
        // Try to get locally stored messages
        const localMessages = getLocalMessages();
        if (localMessages.length > 0) {
          console.log('📱 Using local messages:', localMessages.length);
          
          // Extract conversations from local messages
          const conversationsArray = extractConversationsFromMessages(localMessages);
          console.log('✅ Extracted conversations from local:', conversationsArray.length);
          setConversations(conversationsArray);
          
          // Calculate unread counts
          const counts = {};
          conversationsArray.forEach(conv => {
            counts[conv.id] = conv.unreadCount || 0;
          });
          setUnreadCounts(counts);
          
          showSnackbar('Using locally stored messages', 'info');
          return;
        }
      } else {
        // Extract conversations from API messages
        const conversationsArray = extractConversationsFromMessages(messagesArray);
        console.log('✅ Extracted conversations from API:', conversationsArray.length);
        setConversations(conversationsArray);
        
        // Calculate unread counts
        const counts = {};
        conversationsArray.forEach(conv => {
          counts[conv.id] = conv.unreadCount || 0;
        });
        setUnreadCounts(counts);
      }
      
    } catch (err) {
      console.error('❌ Error loading messages:', err);
      setError('Failed to load messages. Please try again.');
      showSnackbar('Failed to load messages', 'error');
      setConversations([]);
    } finally {
      setLoading(false);
    }
  };

  // Get messages from localStorage
  const getLocalMessages = () => {
    try {
      const messagesStr = localStorage.getItem('stokvels_chat_messages');
      if (messagesStr) {
        return JSON.parse(messagesStr);
      }
    } catch (error) {
      console.error('Error loading local messages:', error);
    }
    return [];
  };

  // Save message to localStorage
  const saveLocalMessage = (message) => {
    try {
      const existingMessages = getLocalMessages();
      const updatedMessages = [...existingMessages, message];
      localStorage.setItem('stokvels_chat_messages', JSON.stringify(updatedMessages));
      return true;
    } catch (error) {
      console.error('Error saving local message:', error);
      return false;
    }
  };

  const loadConversation = async (conversationId) => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('📋 Loading conversation:', conversationId);
      
      // Find the conversation in our list
      const conversation = conversations.find(c => c.id === conversationId);
      if (!conversation) {
        // If not found, create a new one from participants
        const participantId = conversationId.split('_')[1];
        const participantName = 'User';
        
        const newConversation = {
          id: conversationId,
          title: participantName,
          participants: [{ id: participantId, name: participantName, email: '' }],
          lastMessage: null,
          messageCount: 0,
          unreadCount: 0,
          lastMessageTime: new Date().toISOString(),
        };
        setSelectedConversation(newConversation);
      } else {
        setSelectedConversation(conversation);
      }
      
      // Try to get messages from API first
      let messagesArray = [];
      try {
        const data = await chatService.getMessages();
        messagesArray = extractArrayFromResponse(data);
        console.log('📱 Got messages from API:', messagesArray.length);
      } catch (apiError) {
        console.warn('API messages not available, using local storage');
        messagesArray = getLocalMessages();
      }
      
      // Filter messages for this conversation
      const conversationMessages = messagesArray.filter(msg => {
        if (!msg) return false;
        
        // Different ways to identify conversation
        if (msg.conversationId === conversationId) return true;
        
        // Check if message is between current user and conversation participant
        const participantId = conversation.participants?.[0]?.id;
        if (!participantId) return false;
        
        const participants = [msg.senderId, msg.recipientId].sort();
        const expectedParticipants = [user?.id, participantId].sort();
        return participants[0] === expectedParticipants[0] && 
               participants[1] === expectedParticipants[1];
      }).sort((a, b) => {
        const dateA = a.timestamp || a.createdAt || a.sentAt;
        const dateB = b.timestamp || b.createdAt || b.sentAt;
        return new Date(dateA) - new Date(dateB);
      });
      
      console.log('✅ Loaded conversation messages:', conversationMessages.length);
      
      // If no messages, add a welcome message
      if (conversationMessages.length === 0) {
        conversationMessages.push({
          id: 'welcome',
          content: 'This is the beginning of your conversation. Start chatting!',
          senderId: 'system',
          senderName: 'System',
          timestamp: new Date().toISOString(),
          read: true,
          isLocal: true
        });
      }
      
      setMessages(conversationMessages);
      
      scrollToBottom();
      
    } catch (err) {
      console.error('❌ Error loading conversation:', err);
      setError('Failed to load conversation. Please try again.');
      showSnackbar('Failed to load conversation', 'error');
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  const loadMembers = async () => {
    try {
      console.log('📋 Loading members for new conversation...');
      
      // Try to get members from API first
      let membersArray = [];
      try {
        const data = await membersService.getMembers({ pageSize: 100 });
        membersArray = extractArrayFromResponse(data);
        console.log('✅ Loaded members from API:', membersArray?.length || 0);
      } catch (apiError) {
        console.warn('API members not available, checking local storage');
      }
      
      // If no members from API, check local storage
      if (!membersArray || membersArray.length === 0) {
        membersArray = getLocalMembers();
        console.log('✅ Loaded members from local storage:', membersArray?.length || 0);
      }
      
      // Filter out current user from members list
      const filteredMembers = membersArray.filter(member => 
        member.id !== user?.id && 
        member.username !== user?.username
      );
      
      setMembersList(filteredMembers);
      
    } catch (err) {
      console.error('❌ Error loading members:', err);
      showSnackbar('Failed to load members. Using local data.', 'warning');
      // Use local members as fallback
      const localMembers = getLocalMembers();
      const filteredLocalMembers = localMembers.filter(member => 
        member.id !== user?.id
      );
      setMembersList(filteredLocalMembers);
    }
  };

  // Get members from localStorage (same as Members page uses)
  const getLocalMembers = () => {
    try {
      const membersStr = localStorage.getItem('stokvels_recent_member_registrations_v2');
      if (membersStr) {
        const members = JSON.parse(membersStr);
        // Transform to match the expected format
        return members.map(member => ({
          id: member.id || `local_${Date.now()}`,
          firstName: member.firstName || '',
          lastName: member.lastName || '',
          email: member.email || '',
          phone: member.phone || '',
          username: member.username || member.email?.split('@')[0] || 'user',
          isLocalRecord: true,
          isActive: member.isActive !== false,
          role: member.role || 'Member',
          groupId: member.groupId || 'default-group',
          registeredAt: member.registeredAt || new Date().toISOString()
        }));
      }
    } catch (error) {
      console.error('Error loading local members:', error);
    }
    return [];
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation || !user) return;

    const messageToSend = {
      content: newMessage.trim(),
      senderId: user.id,
      senderName: user.name || user.username || 'User',
      senderEmail: user.email,
      recipientId: selectedConversation.participants?.[0]?.id || null,
      recipientName: selectedConversation.title,
      conversationId: selectedConversation.id,
      read: false,
      timestamp: new Date().toISOString()
    };

    // Create temp message first
    const tempMessage = {
      ...messageToSend,
      id: `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      sending: true,
      read: true,
      status: 'sending',
      isLocal: true
    };

    try {
      // Optimistically add message to UI
      setMessages(prev => [...prev, tempMessage]);
      setNewMessage('');
      scrollToBottom();

      // Try to send to server
      let response;
      try {
        response = await chatService.sendMessage(messageToSend);
        console.log('✅ Message sent to API successfully:', response);
      } catch (apiError) {
        console.warn('API send failed, saving locally:', apiError);
        response = {
          ...messageToSend,
          id: `local_msg_${Date.now()}`,
          status: 'sent',
          isLocal: true
        };
      }

      // Replace temp message with real response
      setMessages(prev => 
        prev.map(msg => 
          msg.id === tempMessage.id 
            ? { 
                ...response, 
                status: 'sent',
                timestamp: response.timestamp || new Date().toISOString()
              } 
            : msg
        )
      );

      // Save to local storage
      saveLocalMessage(response);

      // Update conversations list
      setConversations(prev => 
        prev.map(conv => 
          conv.id === selectedConversation.id
            ? { 
                ...conv, 
                lastMessage: {
                  ...messageToSend,
                  id: response.id,
                  content: messageToSend.content,
                  timestamp: response.timestamp || new Date().toISOString()
                },
                lastMessageTime: response.timestamp || new Date().toISOString()
              }
            : conv
        )
      );

      // Simulate message being read after a delay
      setTimeout(() => {
        setMessages(prev => 
          prev.map(msg => 
            msg.id === response.id 
              ? { ...msg, status: 'read', read: true } 
              : msg
          )
        );
      }, 2000);

      if (response.isLocal) {
        showSnackbar('Message saved locally', 'info');
      } else {
        showSnackbar('Message sent successfully', 'success');
      }
      
    } catch (err) {
      console.error('❌ Error sending message:', err);
      
      // Remove the temporary message from UI
      setMessages(prev => prev.filter(msg => msg.id !== tempMessage.id));
      
      // Show error message to user
      const errorMessage = err.message || 'Failed to send message';
      showSnackbar(errorMessage, 'error');
    }
  };

  const createNewConversation = () => {
    if (selectedMembers.length === 0 || !user) return;

    const participant = selectedMembers[0];
    const conversationId = `conv_${user.id}_${participant.id}`;
    
    console.log('📋 Creating conversation with:', participant);
    
    // Create conversation object
    const conversation = {
      id: conversationId,
      title: `${participant.firstName} ${participant.lastName}`.trim() || participant.username,
      participants: [
        { 
          id: participant.id, 
          name: `${participant.firstName} ${participant.lastName}`.trim() || participant.username,
          email: participant.email,
        }
      ],
      lastMessage: null,
      messageCount: 0,
      unreadCount: 0,
      lastMessageTime: new Date().toISOString(),
      isLocal: true
    };
    
    setSelectedConversation(conversation);
    setMessages([]);
    setShowNewConversationDialog(false);
    setSelectedMembers([]);
    
    // Add to conversations list
    setConversations(prev => [conversation, ...prev]);
    
    showSnackbar('Conversation started successfully', 'success');
  };

  const deleteMessage = () => {
    if (!selectedMessage) return;
    
    // Remove from UI
    setMessages(prev => prev.filter(msg => msg.id !== selectedMessage.id));
    
    // Remove from local storage if it's a local message
    if (selectedMessage.isLocal) {
      try {
        const messages = getLocalMessages();
        const updatedMessages = messages.filter(msg => msg.id !== selectedMessage.id);
        localStorage.setItem('stokvels_chat_messages', JSON.stringify(updatedMessages));
      } catch (error) {
        console.error('Error removing message from local storage:', error);
      }
    }
    
    setMessageMenuAnchor(null);
    setSelectedMessage(null);
    showSnackbar('Message deleted', 'success');
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  useEffect(() => {
    if (messages.length > 0) {
      scrollToBottom();
    }
  }, [messages]);

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const getConversationTitle = (conversation) => {
    if (!conversation) return 'Chat';
    
    if (conversation.title) return conversation.title;
    
    if (conversation.participants?.length > 0) {
      return conversation.participants
        .map(p => p.name || 'User')
        .join(', ');
    }
    
    return 'Unknown Chat';
  };

  const getConversationAvatar = (conversation) => {
    if (!conversation) return 'C';
    
    if (conversation.participants?.length > 0) {
      const name = conversation.participants[0].name || '';
      return name.charAt(0).toUpperCase();
    }
    
    const title = getConversationTitle(conversation);
    return title.charAt(0).toUpperCase() || 'C';
  };

  const getFormattedTime = (timestamp) => {
    if (!timestamp) return '';
    try {
      const date = parseISO(timestamp);
      return format(date, 'h:mm a');
    } catch (error) {
      try {
        const date = new Date(timestamp);
        return format(date, 'h:mm a');
      } catch {
        return '';
      }
    }
  };

  const getFullDate = (timestamp) => {
    if (!timestamp) return '';
    try {
      const date = parseISO(timestamp);
      return format(date, 'MMM d, yyyy h:mm a');
    } catch (error) {
      try {
        const date = new Date(timestamp);
        return format(date, 'MMM d, yyyy h:mm a');
      } catch {
        return '';
      }
    }
  };

  const MessageStatus = ({ status }) => {
    switch (status) {
      case 'sending':
        return <ScheduleIcon sx={{ fontSize: 14, opacity: 0.7 }} />;
      case 'sent':
        return <CheckIcon sx={{ fontSize: 14, opacity: 0.7 }} />;
      case 'read':
        return <CheckCircleIcon sx={{ fontSize: 14, color: theme.palette.primary.main }} />;
      default:
        return null;
    }
  };

  const handleNewConversationClick = () => {
    loadMembers();
    setShowNewConversationDialog(true);
  };

  const filteredConversations = (conversations || []).filter(conv =>
    getConversationTitle(conv).toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleRefresh = async () => {
    await loadMessages();
    if (selectedConversation) {
      await loadConversation(selectedConversation.id);
    }
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="xl"
        fullWidth
        PaperProps={{
          sx: {
            height: '90vh',
            maxHeight: 900,
            minHeight: 600,
            borderRadius: 2,
            overflow: 'hidden',
          }
        }}
      >
        <GlobalStyles />
        <Box sx={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
          {/* Left Panel - Conversations */}
          <Box
            sx={{
              width: { xs: '100%', md: 380 },
              display: 'flex',
              flexDirection: 'column',
              borderRight: 1,
              borderColor: 'divider',
              background: theme.palette.background.paper,
            }}
          >
            {/* Conversations Header */}
            <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="h6" fontWeight={600}>
                  Messages
                </Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Tooltip title="Refresh">
                    <span>
                      <IconButton
                        size="small"
                        onClick={handleRefresh}
                        disabled={loading}
                      >
                        <RefreshIcon />
                      </IconButton>
                    </span>
                  </Tooltip>
                  <Tooltip title="New Chat">
                    <IconButton
                      size="small"
                      onClick={handleNewConversationClick}
                    >
                      <AddIcon />
                    </IconButton>
                  </Tooltip>
                  <IconButton 
                    size="small" 
                    onClick={onClose}
                  >
                    <CloseIcon />
                  </IconButton>
                </Box>
              </Box>
              
              {/* Search Bar */}
              <TextField
                fullWidth
                size="small"
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />
            </Box>

            {/* Error Alert */}
            {error && (
              <Alert 
                severity="error" 
                sx={{ 
                  mx: 2, 
                  mt: 2, 
                  borderRadius: 1,
                }}
                onClose={() => setError(null)}
              >
                <Typography variant="body2">
                  {error}
                </Typography>
              </Alert>
            )}

            {/* Conversations List */}
            <Box sx={{ flex: 1, overflow: 'auto' }}>
              <List disablePadding>
                {loading ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                    <CircularProgress size={32} />
                  </Box>
                ) : filteredConversations.length === 0 ? (
                  <Box sx={{ textAlign: 'center', p: 6 }}>
                    <ChatIcon sx={{ 
                      fontSize: 64, 
                      color: 'text.secondary', 
                      mb: 3,
                      opacity: 0.3 
                    }} />
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                      No conversations yet
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                      Start chatting with your team members
                    </Typography>
                    <Button
                      variant="contained"
                      startIcon={<AddIcon />}
                      onClick={handleNewConversationClick}
                    >
                      Start Conversation
                    </Button>
                  </Box>
                ) : (
                  filteredConversations.map((conversation) => (
                    <ListItem
                      key={conversation.id}
                      button
                      selected={selectedConversation?.id === conversation.id}
                      onClick={() => loadConversation(conversation.id)}
                      sx={{
                        px: 2,
                        py: 1.5,
                        borderBottom: 1,
                        borderColor: 'divider',
                      }}
                    >
                      <ListItemAvatar>
                        <Badge
                          badgeContent={unreadCounts[conversation.id] || 0}
                          color="error"
                          max={99}
                        >
                          <Avatar>
                            {getConversationAvatar(conversation)}
                          </Avatar>
                        </Badge>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Typography variant="subtitle2" fontWeight={600} noWrap>
                            {getConversationTitle(conversation)}
                          </Typography>
                        }
                        secondary={
                          <Typography variant="body2" color="text.secondary" noWrap>
                            {conversation.lastMessage?.content || 'No messages yet'}
                          </Typography>
                        }
                      />
                      {conversation.lastMessageTime && (
                        <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                          {formatDistanceToNow(parseISO(conversation.lastMessageTime), { addSuffix: true })}
                        </Typography>
                      )}
                    </ListItem>
                  ))
                )}
              </List>
            </Box>
          </Box>

          {/* Right Panel - Chat Area */}
          <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            {selectedConversation ? (
              <>
                {/* Chat Header */}
                <Box sx={{ 
                  p: 2, 
                  borderBottom: 1, 
                  borderColor: 'divider',
                  background: theme.palette.background.paper,
                }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar>
                        {getConversationAvatar(selectedConversation)}
                      </Avatar>
                      <Box>
                        <Typography variant="h6" fontWeight={600}>
                          {getConversationTitle(selectedConversation)}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                </Box>

                {/* Messages Area */}
                <Box
                  sx={{
                    flex: 1,
                    overflow: 'auto',
                    p: 2,
                    background: theme.palette.background.default,
                  }}
                >
                  {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                      <CircularProgress size={40} />
                    </Box>
                  ) : messages.length === 0 ? (
                    <Box sx={{ textAlign: 'center', p: 4 }}>
                      <ChatIcon sx={{ 
                        fontSize: 80, 
                        color: 'text.secondary', 
                        mb: 3,
                        opacity: 0.2 
                      }} />
                      <Typography variant="h6" color="text.secondary" gutterBottom>
                        No messages yet
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                        Send your first message to start the conversation
                      </Typography>
                    </Box>
                  ) : (
                    <Box>
                      {messages.map((message, index) => {
                        if (!message) return null;
                        
                        const isCurrentUser = message.senderId === user?.id;
                        
                        return (
                          <Box
                            key={message.id || `msg-${index}`}
                            sx={{
                              display: 'flex',
                              justifyContent: isCurrentUser ? 'flex-end' : 'flex-start',
                              mb: 2,
                            }}
                          >
                            <Paper
                              elevation={1}
                              sx={{
                                maxWidth: '75%',
                                p: 2,
                                borderRadius: 2,
                                background: isCurrentUser 
                                  ? theme.palette.primary.main
                                  : theme.palette.background.paper,
                                color: isCurrentUser ? 'white' : 'text.primary',
                              }}
                            >
                              {!isCurrentUser && (
                                <Typography variant="caption" fontWeight={600} sx={{ opacity: 0.8, mb: 0.5, display: 'block' }}>
                                  {message.senderName || 'User'}
                                </Typography>
                              )}
                              
                              <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.5 }}>
                                {message.content}
                              </Typography>
                              
                              <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 1, mt: 1 }}>
                                <Typography variant="caption" sx={{ opacity: 0.7, fontSize: 11 }}>
                                  {getFormattedTime(message.timestamp)}
                                </Typography>
                                {isCurrentUser && message.status && (
                                  <MessageStatus status={message.status} />
                                )}
                                {message.isLocal && (
                                  <Chip 
                                    label="Local" 
                                    size="small" 
                                    color="warning" 
                                    sx={{ height: 16, fontSize: '0.6rem' }}
                                  />
                                )}
                              </Box>
                            </Paper>
                          </Box>
                        );
                      })}
                      <div ref={messagesEndRef} />
                    </Box>
                  )}
                </Box>

                {/* Message Input */}
                <Box sx={{ 
                  p: 2, 
                  borderTop: 1, 
                  borderColor: 'divider',
                  background: theme.palette.background.paper,
                }}>
                  <Box sx={{ 
                    display: 'flex', 
                    alignItems: 'flex-end', 
                    gap: 1,
                  }}>
                    <TextField
                      fullWidth
                      multiline
                      maxRows={4}
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Type your message here..."
                      variant="outlined"
                      size="small"
                      inputRef={inputRef}
                    />
                    <Zoom in={newMessage.trim().length > 0}>
                      <IconButton
                        onClick={sendMessage}
                        sx={{
                          bgcolor: 'primary.main',
                          color: 'white',
                          '&:hover': {
                            bgcolor: 'primary.dark',
                          }
                        }}
                      >
                        <SendIcon />
                      </IconButton>
                    </Zoom>
                  </Box>
                </Box>
              </>
            ) : (
              <Box sx={{ 
                flex: 1, 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                background: theme.palette.background.default,
              }}>
                <Box sx={{ textAlign: 'center', p: 4, maxWidth: 400 }}>
                  <ChatIcon sx={{ 
                    fontSize: 100, 
                    mb: 3,
                    color: theme.palette.primary.main,
                    opacity: 0.8
                  }} />
                  <Typography variant="h4" fontWeight={700} gutterBottom>
                    Welcome to Chat
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ mb: 4, lineHeight: 1.6 }}>
                    Select a conversation from the list or start a new one to begin messaging
                  </Typography>
                  <Button
                    variant="contained"
                    size="large"
                    startIcon={<AddIcon />}
                    onClick={handleNewConversationClick}
                  >
                    Start New Conversation
                  </Button>
                </Box>
              </Box>
            )}
          </Box>
        </Box>

        {/* New Conversation Dialog */}
        <Dialog
          open={showNewConversationDialog}
          onClose={() => setShowNewConversationDialog(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            New Conversation
          </DialogTitle>
          <DialogContent sx={{ p: 3 }}>
            <Autocomplete
              options={membersList}
              getOptionLabel={(option) => {
                if (!option) return '';
                const name = `${option.firstName || ''} ${option.lastName || ''}`.trim();
                return name || option.username || option.email || 'Unknown';
              }}
              value={selectedMembers[0] || null}
              onChange={(event, newValue) => {
                setSelectedMembers(newValue ? [newValue] : []);
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Select member..."
                  placeholder="Type to search..."
                  fullWidth
                />
              )}
              renderOption={(props, option) => (
                <li {...props}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar>
                      {(option.firstName?.[0] || option.username?.[0] || option.email?.[0] || 'U').toUpperCase()}
                    </Avatar>
                    <Box>
                      <Typography variant="body2">
                        {option.firstName} {option.lastName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {option.email || 'No email'}
                      </Typography>
                      {option.isLocalRecord && (
                        <Chip 
                          label="Local" 
                          size="small" 
                          color="warning" 
                          sx={{ mt: 0.5, height: 20 }}
                        />
                      )}
                    </Box>
                  </Box>
                </li>
              )}
            />
            {membersList.length === 0 && (
              <Alert severity="info" sx={{ mt: 2 }}>
                <Typography variant="body2">
                  No members found. Add members from the Members page first.
                </Typography>
              </Alert>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 3, pt: 0 }}>
            <Button 
              onClick={() => setShowNewConversationDialog(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={createNewConversation}
              variant="contained"
              disabled={selectedMembers.length === 0}
            >
              Start Chat
            </Button>
          </DialogActions>
        </Dialog>

        {/* Message Menu */}
        <Menu
          anchorEl={messageMenuAnchor}
          open={Boolean(messageMenuAnchor)}
          onClose={() => setMessageMenuAnchor(null)}
        >
          <MenuItem onClick={deleteMessage}>
            <ListItemIcon>
              <DeleteIcon fontSize="small" />
            </ListItemIcon>
            Delete Message
          </MenuItem>
        </Menu>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={() => setSnackbarOpen(false)} 
          severity={snackbarSeverity}
          sx={{ borderRadius: 2 }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </>
  );
};

export default ChatWindow;