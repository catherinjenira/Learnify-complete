import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit,
  serverTimestamp 
} from "firebase/firestore";
import { db } from "./firebase-config.js";

// Quiz Management
export const quizService = {
  // Get all quizzes
  async getAllQuizzes() {
    try {
      const querySnapshot = await getDocs(collection(db, "quizzes"));
      const quizzes = [];
      querySnapshot.forEach((doc) => {
        quizzes.push({ id: doc.id, ...doc.data() });
      });
      return { success: true, data: quizzes };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Get quiz by ID
  async getQuizById(quizId) {
    try {
      const quizDoc = await getDoc(doc(db, "quizzes", quizId));
      if (quizDoc.exists()) {
        return { success: true, data: { id: quizDoc.id, ...quizDoc.data() } };
      } else {
        return { success: false, error: "Quiz not found" };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Get quizzes by subject
  async getQuizzesBySubject(subject) {
    try {
      const q = query(
        collection(db, "quizzes"),
        where("subject", "==", subject)
      );
      const querySnapshot = await getDocs(q);
      const quizzes = [];
      querySnapshot.forEach((doc) => {
        quizzes.push({ id: doc.id, ...doc.data() });
      });
      return { success: true, data: quizzes };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Add new quiz
  async addQuiz(quizData) {
    try {
      const docRef = await addDoc(collection(db, "quizzes"), {
        ...quizData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      return { success: true, id: docRef.id };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Update quiz
  async updateQuiz(quizId, quizData) {
    try {
      await updateDoc(doc(db, "quizzes", quizId), {
        ...quizData,
        updatedAt: serverTimestamp()
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Delete quiz
  async deleteQuiz(quizId) {
    try {
      await deleteDoc(doc(db, "quizzes", quizId));
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
};

// User Progress Management
export const progressService = {
  // Get user progress
  async getUserProgress(userId) {
    try {
      const userDoc = await getDoc(doc(db, "users", userId));
      if (userDoc.exists()) {
        return { success: true, data: userDoc.data().progress || {} };
      } else {
        return { success: false, error: "User not found" };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Update user progress
  async updateUserProgress(userId, subject, progressData) {
    try {
      const userRef = doc(db, "users", userId);
      const userDoc = await getDoc(userRef);
      
      if (userDoc.exists()) {
        const currentProgress = userDoc.data().progress || {};
        const updatedProgress = {
          ...currentProgress,
          [subject]: {
            ...currentProgress[subject],
            ...progressData,
            lastUpdated: serverTimestamp()
          }
        };
        
        await updateDoc(userRef, { progress: updatedProgress });
        return { success: true };
      } else {
        return { success: false, error: "User not found" };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Get user quiz results
  async getUserQuizResults(userId) {
    try {
      const userDoc = await getDoc(doc(db, "users", userId));
      if (userDoc.exists()) {
        return { success: true, data: userDoc.data().quizzes || {} };
      } else {
        return { success: false, error: "User not found" };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Save quiz result
  async saveQuizResult(userId, quizId, resultData) {
    try {
      const userRef = doc(db, "users", userId);
      const userDoc = await getDoc(userRef);
      
      if (userDoc.exists()) {
        const currentQuizzes = userDoc.data().quizzes || {};
        const updatedQuizzes = {
          ...currentQuizzes,
          [quizId]: {
            ...resultData,
            completedAt: serverTimestamp()
          }
        };
        
        await updateDoc(userRef, { quizzes: updatedQuizzes });
        return { success: true };
      } else {
        return { success: false, error: "User not found" };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
};

// Analytics and Leaderboard
export const analyticsService = {
  // Get leaderboard
  async getLeaderboard(limit = 10) {
    try {
      const q = query(
        collection(db, "users"),
        orderBy("totalScore", "desc"),
        limit(limit)
      );
      const querySnapshot = await getDocs(q);
      const leaderboard = [];
      querySnapshot.forEach((doc) => {
        const userData = doc.data();
        leaderboard.push({
          uid: doc.id,
          displayName: userData.displayName,
          totalScore: userData.totalScore || 0,
          streak: userData.streak || 0
        });
      });
      return { success: true, data: leaderboard };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Update user score
  async updateUserScore(userId, score) {
    try {
      const userRef = doc(db, "users", userId);
      const userDoc = await getDoc(userRef);
      
      if (userDoc.exists()) {
        const currentScore = userDoc.data().totalScore || 0;
        await updateDoc(userRef, { totalScore: currentScore + score });
        return { success: true };
      } else {
        return { success: false, error: "User not found" };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Update user streak
  async updateUserStreak(userId, newStreak) {
    try {
      const userRef = doc(db, "users", userId);
      await updateDoc(userRef, { streak: newStreak });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}; 