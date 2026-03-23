# Live Chat Project

A modern, real-time chat application featuring a responsive design and a robust backend. This project demonstrates the integration of a Next.js frontend with a Django-powered real-time communication system, including a highly secure authentication flow and test coverage.

## 🚀 Tech Stack

### Frontend

- **Framework**: [Next.js](https://nextjs.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **API Client**: [Axios](https://axios-http.com/) (configured with interceptors for seamless token refresh)
- **UI Architecture**: Modern, responsive layout designed for an intuitive real-time chat experience.

### Backend

- **Framework**: [Django](https://www.djangoproject.com/) & [Django REST Framework](https://www.django-rest-framework.org/)
- **Real-time Engine**: [Django Channels](https://channels.readthedocs.io/) (WebSockets)
- **Background Tasks**: [Celery](https://docs.celeryq.dev/) backed by [RabbitMQ](https://www.rabbitmq.com/) as the message broker
- **Channel Layer**: [Redis](https://redis.io/) serving as the central hub for WebSockets across processes
- **Authentication**: JWT (JSON Web Tokens) stored securely in HttpOnly cookies
- **Testing**: [pytest](https://docs.pytest.org/) for automated unit testing (Services & API Views)
- **Database**: SQLite (Development)

## ✨ Features

- **Advanced Authentication System**:
  - Secure login/registration flow.
  - Transparent JWT handling using `HttpOnly` and `SameSite=Lax` cookies.
  - Automatic background token refresh (Axios Interceptors) without interrupting the user.
- **User Dashboard & Profile**:
  - Polished navbar displaying logged-in user information.
  - Editable user profile modal (Avatar, Name, Email, Password).
- **Real-time Chat & Notifications**:
  - Comprehensive list of all registered users.
  - Ability to start or resume private conversations with any user.
  - Live messaging updates via WebSockets.
  - **Cross-session Notifications**: Background task execution securely triggers visual WebSockets alerts (using Celery + Redis).
- **Automated Testing**: Comprehensive unit tests ensuring the reliability of core services and API endpoints.

## 📱 Screenshots

Login:
![login](assets/login.png)
![register](assets/register.png)

Chat:
![chat](assets/chat.png)
![chat](assets/chat2.png)

## 📂 Project Structure

The repository is divided into two main directories:

- `/frontend`: The Next.js web application.
- `/backend`: The Django server, API endpoints, Websocket infrastructure, and unit tests.

## To run the backend, follow these commands:

run docker rabbitmq `docker compose up -d`

run celery `celery -A config worker --loglevel=info -P solo`

run django `python manage.py runserver`

## To run the frontend, follow these commands:

run npm `npm run dev`

---

_This README serves as the complete project documentation for backend and frontend integration._
