import axios from 'axios';

const API_URL = 'AIzaSyDsSto8A2ZrTMOfLFh7IFcNzanzVtkeSKM'; // Change in production

// Record quiz completion
export const recordQuiz = async (quizData, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const response = await axios.post(`${API_URL}/quizzes`, quizData, config);
  return response.data;
};

// Get quiz history
export const getQuizHistory = async (token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const response = await axios.get(`${API_URL}/quizzes`, config);
  return response.data;
};

// Get streak data
export const getStreakData = async (token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const response = await axios.get(`${API_URL}/quizzes/streak`, config);
  return response.data;
};