# Student Reddit 🎓💬

A modern, responsive, full-stack **Reddit-style discussion platform** designed specifically for students to ask questions, share study resources, collaborate on projects, and discuss campus life.

Built with a simple, robust MERN architecture (MongoDB, Express, React, Node.js) and pure CSS styled after Reddit's modern design system.

---

## ✨ Features

### 🔺 Authentic Reddit Voting
- **Upvoting & Downvoting**: Complete with net score calculation across posts and comments.
- **Iconic Visual Feedback**:
  - Upvoted state: Arrow and score turn Reddit Orange (`#ff4500`).
  - Downvoted state: Arrow and score turn Reddit Blue (`#7193ff`).
  - Neutral state: Standard styling with toggle-off support.
- **Author Auto-Upvote**: New posts and comments automatically start with an initial upvote (+1 score) from the author.

### 🏫 Student Subreddits & Communities
- Browse by community or filter the feed:
  - `r/all` — All community submissions
  - `r/general` — General campus discussions
  - `r/compsci` — Computer Science, coding & algorithms
  - `r/askstudents` — Coursework help & conceptual doubts
  - `r/exams` — Exam prep, past questions & study notes
  - `r/career` — Internships, resumes & job advice
  - `r/campus` — Campus events, clubs & housing
- Direct URL routing supports both `/?community=compsci` and `/r/:community`.

### 🏷️ Post Flairs & Tags
- Color-coded badges for easy post categorization:
  - `Discussion` (Blue)
  - `Question` (Orange)
  - `Project` (Purple)
  - `Resource` (Green)
  - `Exam Prep` (Red)
  - `Career` (Teal)

### 🚀 Reddit Feed Sorting
- **🔥 Hot**: Reddit's ranking algorithm combining vote score and publication freshness:
  $$\text{Hot Score} = \text{sign}(\text{score}) \cdot \log_{10}(\max(|\text{score}|, 1)) + \frac{\text{seconds}}{45000}$$
- **✨ New**: Latest submissions first.
- **🏆 Top**: Highest net-score posts first.

### 💬 Threaded Reddit Comments
- **Tree Guidelines**: Visual vertical indentation lines connecting nested parent-child comment threads.
- **Inline Replies**: Clicking "Reply" opens an inline response box directly beneath that specific comment rather than jumping away.
- **Comment Voting**: Upvoting/downvoting and net scores for individual comments.

### 👤 User Profiles & Karma
- Accessible at `/user/:username`.
- **Karma Score 🌟**: Total upvotes earned across all user submissions.
- **Account Details**: Join date (Cake day) and student badges.
- **Editable Biography**: Inline bio editing and saving.
- **User Submissions**: Full stream of posts authored by that user.

### 🎨 2-Column Reddit UI
- **Left Column**: Fast compose shortcut bar, sort tabs, community chips, and post cards.
- **Right Sidebar**:
  - "About Community" widget with member & online counts.
  - "Popular Communities" quick browse widget.
  - "Student Reddit Rules" community guidelines widget.
- **Quick Sharing**: 1-click share button with clipboard copy toast notification.
- **Mobile Responsive**: Clean layout that adapts smoothly across mobile, tablet, and desktop viewports.

---

## 🛠️ Tech Stack

- **Frontend**:
  - React 18
  - React Router v6
  - Axios
  - React Icons
  - Pure CSS variables (Reddit design system)
- **Backend**:
  - Node.js (with Node 22+ / 26 compatibility polyfills)
  - Express.js
  - MongoDB & Mongoose
  - JSON Web Tokens (JWT) & bcrypt
  - Bad-words filter (profanity protection)

---

## 📁 Project Structure

```text
student-forum/
├── .env                       # Backend environment variables
├── server.js                  # Express API server entry point
├── package.json               # Backend dependencies & root scripts
│
├── models/                    # Mongoose database models
│   ├── Post.js                # Posts (score, community, flair, upvotes, downvotes)
│   ├── PostLike.js            # Post vote records (+1 / -1)
│   ├── Comment.js             # Threaded comments (score, parent/children)
│   ├── CommentLike.js         # Comment vote records
│   └── User.js                # User profiles (username, email, password, bio)
│
├── controllers/               # API route controllers
│   ├── postControllers.js     # Hot ranking, voting, filters, CRUD
│   ├── commentControllers.js  # Threaded comments & voting
│   └── userControllers.js     # Auth & profile karma
│
├── routes/                    # Express route definitions
│   ├── posts.js
│   ├── comments.js
│   └── users.js
│
├── middleware/                # Middleware
│   └── auth.js                # JWT token verification
│
└── client/                    # React Frontend
    ├── package.json
    ├── public/
    │   └── index.html         # HTML template
    └── src/
        ├── api/               # API request helper module
        ├── context/           # AuthContext (login, logout, session persistence)
        ├── components/        # Reusable UI components
        │   ├── Navbar.js      # Reddit header & search
        │   ├── PostCard.js    # Reddit post card with voting gutter
        │   ├── AnswerCard.js  # Threaded comment item with inline reply
        │   ├── VoteIcons.js   # Authentic Reddit Upvote/Downvote SVGs
        │   └── PrivateRoute.js# Protected route wrapper
        ├── pages/
        │   ├── HomePage.js        # Main feed with sort tabs & sidebar
        │   ├── PostDetailPage.js  # Full thread view with comment composer
        │   ├── CreatePostPage.js  # Post composer with community/flair selection
        │   ├── UserProfilePage.js # Profile view with karma & submissions
        │   ├── LoginPage.js       # Login form
        │   └── RegisterPage.js    # Registration form
        ├── index.css          # Core Reddit stylesheet
        └── App.js             # Route routing definitions
```

---

## 🚀 Getting Started

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v16 or newer — including Node 20, 22, and 26)
- [MongoDB](https://www.mongodb.com/) (Local instance or MongoDB Atlas URI)

### 2. Clone the Repository
```bash
git clone https://github.com/nitinpathekar/student-forum.git
cd student-forum
```

### 3. Install Dependencies
Install dependencies for both the root backend and the client:
```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

### 4. Configure Environment Variables
Create a `.env` file in the root directory:
```env
PORT=4000
MONGO_URI=mongodb://127.0.0.1:27017/studentforum
TOKEN_KEY=studentforum_jwt_secret_key_2026_super_secure
```
> **Tip**: Replace `MONGO_URI` with your MongoDB Atlas connection string if using a cloud database.

### 5. Run the Application

#### Option A: Run Both Concurrently (Recommended)
```bash
npm run dev
```
This runs `npm run server` (backend on port 4000) and `npm run client` (frontend on port 3000) simultaneously.

#### Option B: Run Services Separately
In terminal 1 (Backend):
```bash
npm run server
```

In terminal 2 (Frontend):
```bash
npm run client
```

Open your browser and navigate to **`http://localhost:3000`**.

---

## 📡 API Endpoints

### Authentication & Users
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/users/register` | Register a new user |
| `POST` | `/api/users/login` | Log in and receive JWT token |
| `GET` | `/api/users/:username` | Fetch user profile, karma, and submissions |
| `PATCH`| `/api/users/:id` | Update user biography (Auth required) |

### Posts
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/posts` | Fetch posts (supports `page`, `sortBy`, `community`, `flair`, `search`) |
| `GET` | `/api/posts/:id` | Fetch single post thread |
| `POST` | `/api/posts` | Create new post with community & flair (Auth required) |
| `POST` | `/api/posts/:id/vote` | Vote on a post (`direction: 1` or `-1`) (Auth required) |
| `PATCH`| `/api/posts/:id` | Edit post content (Author only) |
| `DELETE`| `/api/posts/:id` | Delete post (Author/Admin only) |

### Comments
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/comments/post/:id` | Fetch threaded comments for a post |
| `POST` | `/api/comments/:id` | Post a top-level or reply comment (Auth required) |
| `POST` | `/api/comments/:id/vote` | Vote on a comment (`direction: 1` or `-1`) (Auth required) |
| `DELETE`| `/api/comments/:id` | Delete comment (Author/Admin only) |

---

## 🛡️ License

This project is licensed under the ISC License.
