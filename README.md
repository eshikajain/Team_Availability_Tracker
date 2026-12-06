# 🚀 TeamFlow – Team Availability Tracker

TeamFlow is a web-based **Team Availability Management Dashboard** developed using Python Flask and MongoDB. It allows administrators to manage team members, monitor their availability status, and keep track of team availability through an interactive dashboard.

The application synchronizes frontend availability toggles with MongoDB, ensuring that changes are saved and reflected in real time after successful updates.

## ✨ Features

- **Interactive Dashboard:** View team statistics and member information.
- **Availability Management:** Toggle between Available and Unavailable.
- **Real-Time UI Updates:** Reflect availability changes on the dashboard after database updates.
- **Team Member Management:** Add, edit, and delete team members.
- **Search Functionality:** Search members by name, role, or department.
- **Status Filters:** Filter members by availability.
- **Sorting:** Sort team members alphabetically or by recently added.
- **Dashboard Analytics:** View total members, available members, unavailable members, and availability percentage.
- **Last Updated Timestamp:** Track when a member's information or availability was last updated.
- **Responsive Design:** User-friendly interface for desktop and mobile devices.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Python | Backend programming |
| Flask | Web framework and API development |
| MongoDB | Database management |
| PyMongo | MongoDB connectivity |
| HTML5 | Webpage structure |
| CSS3 | Styling and responsive layout |
| JavaScript | Dynamic UI and frontend interactions |
| REST API | Frontend-backend communication |

## 📁 Project Structure

```text
Team_Availability_Tracker/
│
├── app.py
├── .env
├── requirements.txt
│
├── templates/
│   └── index.html
│
└── static/
    ├── style.css
    └── script.js
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/Team_Availability_Tracker.git
cd Team_Availability_Tracker
```

### 2. Create a Virtual Environment

```bash
python -m venv venv
```

Activate the environment on Windows:

```bash
venv\Scripts\activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables

Create a `.env` file in the project root directory:

```env
MONGO_URI=mongodb://localhost:27017/
```

Make sure MongoDB is installed and running on your system.

### 5. Run the Application

```bash
python app.py
```

Open your browser and visit:

```text
http://127.0.0.1:5000/
```

## 🗄️ Database Structure

**Database:** `TeamAvailabilityDB`

**Collection:** `users`

Each team member document contains:

| Field | Description |
|---|---|
| `_id` | Unique MongoDB ID |
| `name` | Team member's name |
| `email` | Email address |
| `role` | Job role |
| `department` | Department name |
| `is_available` | Boolean availability status |
| `created_at` | Member creation timestamp |
| `updated_at` | Last update timestamp |

### Example MongoDB Document

```json
{
    "name": "Aarav Sharma",
    "email": "aarav@example.com",
    "role": "Frontend Developer",
    "department": "Engineering",
    "is_available": true
}
```

## 🔄 Application Workflow

1. The Flask application retrieves team members from MongoDB.
2. JavaScript displays the members on the dashboard.
3. The user changes a member's availability toggle.
4. A PATCH request sends the updated Boolean value to Flask.
5. Flask updates the `is_available` field in MongoDB.
6. The frontend refreshes the displayed information using the saved database data.

## 📡 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users` | Retrieve all team members |
| POST | `/api/users` | Add a new member |
| PATCH | `/api/users/<user_id>/availability` | Update availability |
| PUT | `/api/users/<user_id>` | Edit member details |
| DELETE | `/api/users/<user_id>` | Delete a member |

## 🎯 Key Learning Outcomes

- Understanding Flask application development.
- Working with MongoDB and PyMongo.
- Implementing REST API endpoints.
- Handling Boolean values in a database.
- Using JavaScript event listeners.
- Implementing conditional rendering.
- Synchronizing frontend state with backend data.
- Performing CRUD operations.
- Building responsive dashboard interfaces.

## 🔮 Future Enhancements

- User authentication and administrator login.
- Employee profile pictures.
- Availability history and activity logs.
- Team-wise analytics and reports.
- Role-based access control.
- Deployment to a cloud hosting platform.

## 👩‍💻 Author

**Eshika Jain**

B.E. Information Technology

## 📄 License

This project is developed for educational and internship learning purposes.