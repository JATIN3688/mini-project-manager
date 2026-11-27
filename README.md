Mini Project Manager
Mini Project Manager is a simple project and task management app built with Next.js.

The frontend and backend are both part of the same Next.js project. The frontend contains the pages and forms. The backend is handled by Next.js API routes. MongoDB is used to store users projects and tasks.
Features
- User signup and login
- Password hashing with bcrypt
- JWT authentication using an HTTP only cookie
- Create and view projects
- Update and delete projects
- Create tasks inside a project
- View and filter tasks by status
- Update and delete tasks
- Task status options include Todo In Progress and Done
- MongoDB database connection with Mongoose
- Form validation with Zod
- Tailwind CSS for styling
Tech Stack
Frontend
- Next.js
- React
- Tailwind CSS
- Redux Toolkit
Backend
- Next.js API Routes
- Node.js
- MongoDB
- Mongoose
- JWT
- bcryptjs
- Zod
Getting Started
Follow these steps to run the project on your computer.
1. Clone the project
git clone YOUR_REPOSITORY_URL
Open the project folder in VS Code.
2. Open the Next.js app folder
If your project is inside a folder named my-app then open that folder in the terminal.
cd my-app
3. Install dependencies
npm install
4. Add environment variables
Create a file named .env.local in the root of the Next.js project. Keep it in the same folder as package.json.

Add these values:
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
Replace the example values with your own credentials.

For MongoDB Atlas make sure your database user has the required permissions and your current IP address is allowed in Network Access.

Do not share your .env.local file or upload it to GitHub.
5. Start the project
npm run dev
Open this URL in your browser:
http://localhost:3000
The home page redirects to the login page.
Available Scripts
Run these commands from the Next.js project folder.
Command	Description
npm run dev	Starts the development server
npm run build	Creates a production build
npm run start	Starts the production server
npm run lint	Runs ESLint



These API routes are handled by Next.js. You do not need to start a separate Express backend server.
Method	Endpoint	Purpose
POST	/api/auth/signup	Register a new user
POST	/api/auth/login	Log in a user
GET	/api/projects	Get the logged in user's projects
POST	/api/projects	Create a project
PUT	/api/projects/:id	Update a project
DELETE	/api/projects/:id	Delete a project
GET	/api/projects/:id/tasks	Get tasks for a project
POST	/api/projects/:id/tasks	Create a task in a project
PUT	/api/tasks/:id	Update a task
DELETE	/api/tasks/:id	Delete a task


Authentication
When a user logs in the server checks the email and password. The password is stored as a hash in the database. After successful login the server creates a JWT and saves it in an HTTP only cookie.

Protected API routes read and verify this cookie before returning or changing the user's data.
Notes
- Keep .env.local private.
- Make sure MongoDB is running or your Atlas database is accessible.
- Start the app from the folder that contains package.json.
- Frontend pages and backend API routes run from the same Next.js server.