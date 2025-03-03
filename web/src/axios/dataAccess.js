import axios from './axiosConfig';

// Video Functions
export const fetchVideos = async (token) => {
  try {
    const response = await axios.get('/videos',
      token ? { headers: { Authorization: `Bearer ${token}` } } : {}
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching videos:', error);
    throw error;
  }
};

export const viewVideo = async (videoAuthorId, videoId, token) => {
  try {
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const response = await axios.post(`/users/${videoAuthorId}/videos/${videoId}`, {}, headers,
    );
    return response.data;
  } catch (error) {
    console.error('Error viewing video:', error);
    throw error;
  }
};


export const searchVideos = async (query) => {
  try {
    // Using post instead of get to send query in body
    const response = await axios.post('/videos/search', { query });
    return response.data;
  } catch (error) {
    console.error('Error searching videos:', error);
    throw error;
  }
};

export const fetchVideoById = async (userId, videoId) => {
  try {
    const response = await axios.get(`/users/${userId}/videos/${videoId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching video:', error);
    throw error;
  }
};

export const addVideo = async (userId, newVideo, videoFile, thumbnailFile, token) => {
  try {
    const formData = new FormData();
    formData.append('video', videoFile);
    formData.append('thumbnail', thumbnailFile);
    formData.append('json', JSON.stringify(newVideo));

    const response = await axios.post(`/users/${userId}/videos`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error) {
    console.error('Error adding video:', error);
    throw error;
  }
};

export const updateVideo = async (userId, videoId, updatedVideo, token) => {
  try {
    const response = await axios.put(`/users/${userId}/videos/${videoId}`, updatedVideo, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error) {
    console.error('Error updating video:', error);
    throw error;
  }
};

export const deleteVideo = async (userId, videoId, token) => {
  try {
    await axios.delete(`/users/${userId}/videos/${videoId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch (error) {
    console.error('Error deleting video:', error);
    throw error;
  }
};

// User Functions
export const fetchUserById = async (userId) => {
  try {
    const response = await axios.get(`/users/${userId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching user:', error);
    throw error;
  }
};

export const registerUser = async (newUser, pfpFile) => {
  try {
    const formData = new FormData();
    formData.append('pfp', pfpFile);
    formData.append('json', JSON.stringify(newUser));
    
    const response = await axios.post('/users', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    return response.data;
  } catch (error) {
    console.error('Error registering user:', error);
    throw error;
  }
};

export const getUserToken = async (credentials) => {
  try {
    const response = await axios.post('/tokens', credentials);
    return response.data;
  } catch (error) {
    console.error('Error getting user token:', error);
    throw error;
  }
}

export const updateUser = async (userId, updatedUser, pfpFile, token) => {
  try {
    const formData = new FormData();
    formData.append('pfp', pfpFile);
    formData.append('json', JSON.stringify(updatedUser));

    const response = await axios.put(`/users/${userId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error) {
    console.error('Error updating user:', error);
    throw error;
  }
};

export const deleteUser = async (userId, token) => {
  try {
    await axios.delete(`/users/${userId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
};

export const fetchUserVideos = async (userId) => {
  try {
    const response = await axios.get(`/users/${userId}/videos`);
    return response.data;
  } catch (error) {
    console.error('Error fetching user videos:', error);
    throw error;
  }
};

// Comment Functions
export const addComment = async (userId, videoId, newComment, token) => {
  try {
    const response = await axios.post(
      `/users/${userId}/videos/${videoId}/comments`,
      newComment, 
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error adding comment:', error);
    throw error;
  }
};

export const fetchComments = async (userId, videoId) => {
  try {
    const response = await axios.get(`/users/${userId}/videos/${videoId}/comments`);
    return response.data;
  } catch (error) {
    console.error('Error fetching comments:', error);
    throw error;
  }
};

export const fetchCommentById = async (userId, videoId, commentId) => {
  try {
    const response = await axios.get(`/users/${userId}/videos/${videoId}/comments/${commentId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching comment:', error);
    throw error;
  }
};

export const updateComment = async (userId, videoId, commentId, updatedComment, token) => {
  try {
    const response = await axios.put(`/users/${userId}/videos/${videoId}/comments/${commentId}`, updatedComment, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  } catch (error) {
    console.error('Error updating comment:', error);
    throw error;
  }
};

export const deleteComment = async (userId, videoId, commentId, token) => {
  try {
    await axios.delete(`/users/${userId}/videos/${videoId}/comments/${commentId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch (error) {
    console.error('Error deleting comment:', error);
    throw error;
  }
};
