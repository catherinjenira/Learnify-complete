// Firebase Integration for Learnify
import { auth, db } from './firebase-config.js';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut 
} from 'firebase/auth';
import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  collection, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  limit 
} from 'firebase/firestore';

// Global user state
let currentUser = null;
let userData = null;

// Initialize Firebase integration
export const initFirebase = () => {
  // Listen for auth state changes
  onAuthStateChanged(auth, async (user) => {
    if (user) {
      currentUser = user;
      console.log('User is signed in:', user.email);
      
      // Load user data
      await loadUserData(user.uid);
      
      // Update UI for logged in user
      updateUIForLoggedInUser();
    } else {
      currentUser = null;
      userData = null;
      console.log('User is signed out');
      
      // Update UI for logged out user
      updateUIForLoggedOutUser();
    }
  });
};

// Load user data from Firestore
const loadUserData = async (uid) => {
  try {
    const userDoc = await getDoc(doc(db, "users", uid));
    if (userDoc.exists()) {
      userData = userDoc.data();
      console.log('User data loaded:', userData);
    } else {
      console.log('No user data found');
    }
  } catch (error) {
    console.error('Error loading user data:', error);
  }
};

// Update UI for logged in user
const updateUIForLoggedInUser = () => {
  const profileElement = document.getElementById('profile');
  if (profileElement && userData) {
    profileElement.innerHTML = `
      <img src="https://randomuser.me/api/portraits/women/44.jpg" alt="Profile" />
      <span>Hi ${userData.displayName || 'Learner'}! 🎉</span>
    `;
  }
  
  // Show user-specific content
  showUserProgress();
};

// Update UI for logged out user
const updateUIForLoggedOutUser = () => {
  const profileElement = document.getElementById('profile');
  if (profileElement) {
    profileElement.innerHTML = `
      <img src="https://randomuser.me/api/portraits/women/44.jpg" alt="Profile" />
      <span><a href="login.html">Login to Continue</a></span>
    `;
  }
};

// Show user progress
const showUserProgress = async () => {
  if (!userData || !userData.progress) return;
  
  // You can add progress indicators to subject cards here
  const subjectCards = document.querySelectorAll('.subject-card');
  subjectCards.forEach(card => {
    const subject = card.querySelector('h2').textContent.split(' ')[0].toLowerCase();
    if (userData.progress[subject]) {
      const progress = userData.progress[subject];
      const progressBar = document.createElement('div');
      progressBar.className = 'progress-bar';
      progressBar.innerHTML = `
        <div class="progress-fill" style="width: ${progress.completion || 0}%"></div>
        <span class="progress-text">${progress.completion || 0}% Complete</span>
      `;
      card.appendChild(progressBar);
    }
  });
};

// User authentication functions
export const loginUser = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return { success: true, user: userCredential.user };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const registerUser = async (email, password, displayName) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    // Create user document in Firestore
    await setDoc(doc(db, "users", user.uid), {
      uid: user.uid,
      email: user.email,
      displayName: displayName,
      createdAt: new Date(),
      lastLogin: new Date(),
      progress: {},
      quizzes: {},
      streak: 0,
      totalScore: 0
    });
    
    return { success: true, user };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const logoutUser = async () => {
  try {
    await signOut(auth);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Quiz and progress functions
export const saveQuizResult = async (quizId, score, totalQuestions, correctAnswers) => {
  if (!currentUser) return { success: false, error: 'User not logged in' };
  
  try {
    const userRef = doc(db, "users", currentUser.uid);
    const userDoc = await getDoc(userRef);
    
    if (userDoc.exists()) {
      const currentQuizzes = userDoc.data().quizzes || {};
      const updatedQuizzes = {
        ...currentQuizzes,
        [quizId]: {
          score,
          totalQuestions,
          correctAnswers,
          percentage: Math.round((correctAnswers / totalQuestions) * 100),
          completedAt: new Date()
        }
      };
      
      // Update total score
      const currentScore = userDoc.data().totalScore || 0;
      const newScore = currentScore + score;
      
      await updateDoc(userRef, { 
        quizzes: updatedQuizzes,
        totalScore: newScore
      });
      
      return { success: true };
    } else {
      return { success: false, error: 'User not found' };
    }
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const updateUserProgress = async (subject, progressData) => {
  if (!currentUser) return { success: false, error: 'User not logged in' };
  
  try {
    const userRef = doc(db, "users", currentUser.uid);
    const userDoc = await getDoc(userRef);
    
    if (userDoc.exists()) {
      const currentProgress = userDoc.data().progress || {};
      const updatedProgress = {
        ...currentProgress,
        [subject]: {
          ...currentProgress[subject],
          ...progressData,
          lastUpdated: new Date()
        }
      };
      
      await updateDoc(userRef, { progress: updatedProgress });
      return { success: true };
    } else {
      return { success: false, error: 'User not found' };
    }
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Get current user
export const getCurrentUser = () => currentUser;

// Get user data
export const getUserData = () => userData;

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  initFirebase();
}); 