# 🌈 Learnify - Interactive Learning Platform

A colorful and engaging learning platform designed specifically for freshers, featuring interactive quizzes, progress tracking, and Firebase integration.

## 🚀 Features

- **Interactive Learning**: Engaging subject modules (Physics, EG, Python, BEEE, Chemistry, C Programming)
- **Firebase Integration**: Real-time user authentication and data storage
- **Progress Tracking**: Monitor learning progress across all subjects
- **Quiz System**: Interactive quizzes with score tracking
- **Responsive Design**: Beautiful UI that works on all devices
- **AI Assistant**: Built-in chatbot for learning support

## 🛠️ Firebase Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Firebase Configuration

The project is already configured with your Firebase project. The configuration is in `firebase-config.js`:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyBQm9uBYEqrKTn794Vt3LZE6_9gX-g7FlI",
  authDomain: "learnify-1f08a.firebaseapp.com",
  projectId: "learnify-1f08a",
  storageBucket: "learnify-1f08a.firebasestorage.app",
  messagingSenderId: "876745251940",
  appId: "1:876745251940:web:ecc1fb29ed426d51c1d371"
};
```

### 3. Firebase Services Used

- **Authentication**: User registration and login
- **Firestore**: Store user data, progress, and quiz results
- **Storage**: (Available for future file uploads)

## 📁 Project Structure

```
learnify/
├── firebase-config.js          # Firebase configuration
├── firebase-auth.js            # Authentication services
├── firebase-database.js        # Database operations
├── firebase-integration.js     # Frontend Firebase integration
├── home.html                   # Main landing page
├── login.html                  # User authentication page
├── profile.html                # User profile page
├── [subject].html              # Subject-specific pages
├── [subject]quiz*.html         # Quiz pages
├── package.json                # Dependencies
└── README.md                   # This file
```

## 🔧 Firebase Services

### Authentication (`firebase-auth.js`)
- User registration with email/password
- User login/logout
- Password reset functionality
- User profile management

### Database (`firebase-database.js`)
- Quiz management (CRUD operations)
- User progress tracking
- Quiz results storage
- Analytics and leaderboard

### Integration (`firebase-integration.js`)
- Frontend Firebase integration
- Real-time user state management
- Progress visualization
- UI updates based on authentication state

## 🎯 Usage

### Starting the Project

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start the development server**:
   ```bash
   npm run dev
   ```

3. **Open in browser**:
   Navigate to `http://localhost:3000` (or your server port)

### User Flow

1. **Registration/Login**: Users can create accounts or login via `login.html`
2. **Home Page**: Browse subjects and track progress on `home.html`
3. **Learning**: Access subject-specific content and quizzes
4. **Progress Tracking**: View learning progress and quiz results
5. **Profile**: Manage account and view statistics

## 📊 Database Schema

### Users Collection
```javascript
{
  uid: "user_id",
  email: "user@example.com",
  displayName: "User Name",
  createdAt: timestamp,
  lastLogin: timestamp,
  progress: {
    physics: { completion: 75, lastLesson: "lesson_3" },
    python: { completion: 50, lastLesson: "lesson_2" }
  },
  quizzes: {
    "quiz_id": {
      score: 85,
      totalQuestions: 10,
      correctAnswers: 8,
      percentage: 80,
      completedAt: timestamp
    }
  },
  streak: 5,
  totalScore: 1250
}
```

### Quizzes Collection
```javascript
{
  id: "quiz_id",
  subject: "physics",
  title: "Physics Quiz 1",
  questions: [...],
  timeLimit: 600,
  createdAt: timestamp,
  updatedAt: timestamp
}
```

## 🎨 Customization

### Adding New Subjects

1. Create a new subject HTML file (e.g., `math.html`)
2. Add the subject card to `home.html`
3. Create corresponding quiz files
4. Update Firebase integration if needed

### Styling

The project uses CSS custom properties and gradients for a vibrant, modern look. Main color scheme:
- Primary: `#42e695` (Green)
- Secondary: `#FF6FD8` (Pink)
- Accent: `#3813C2` (Blue)

## 🔒 Security

- Firebase Authentication handles user security
- Firestore security rules should be configured
- API keys are properly secured in the configuration

## 🚀 Deployment

### Firebase Hosting

1. Install Firebase CLI:
   ```bash
   npm install -g firebase-tools
   ```

2. Login to Firebase:
   ```bash
   firebase login
   ```

3. Initialize Firebase Hosting:
   ```bash
   firebase init hosting
   ```

4. Deploy:
   ```bash
   firebase deploy
   ```

## 📱 Features in Detail

### Progress Tracking
- Real-time progress updates
- Visual progress bars
- Completion percentages
- Learning streaks

### Quiz System
- Multiple choice questions
- Score calculation
- Result storage
- Performance analytics

### User Experience
- Responsive design
- Smooth animations
- Interactive elements
- Colorful UI

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support or questions:
- Check the Firebase documentation
- Review the code comments
- Open an issue on GitHub

---

**Made with ❤️ for freshers learning journey!** 