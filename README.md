# AI-Powered Business Messaging Platform

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Node](https://img.shields.io/badge/node-%3E%3D16.0.0-brightgreen)
![React](https://img.shields.io/badge/react-18.2.0-blue)
![MongoDB](https://img.shields.io/badge/mongodb-7.5.0-green)
![WhatsApp](https://img.shields.io/badge/WhatsApp-Cloud%20API-25D366)

##  Overview

A comprehensive AI-powered business messaging platform that enables businesses to manage customer conversations through WhatsApp, organize contacts, and automate responses using AI. Built with modern technologies including React, Node.js, MongoDB, and WhatsApp Cloud API.

### Key Features

- ✅ **WhatsApp Cloud API Integration** - Send and receive messages via WhatsApp
- ✅ **Contact Management** - Full CRUD operations with search and tags
- ✅ **Shared Inbox** - Real-time conversation management
- ✅ **AI Auto-Reply** - AI-powered responses using OpenRouter/OpenAI
- ✅ **Dashboard** - Real-time statistics and analytics
- ✅ **Real-time Updates** - WebSocket/Socket.IO for instant updates
- ✅ **AI Settings** - Configurable system prompts and parameters

## Table of Contents

- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [WhatsApp Setup](#whatsapp-setup)
- [AI Configuration](#ai-configuration)
- [API Documentation](#api-documentation)
- [Project Structure](#project-structure)
- [Database Schema](#database-schema)
- [Features Demo](#features-demo)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

##  Tech Stack

### Backend
| Technology | Purpose |
|------------|---------|
| Node.js + Express | REST API Server |
| MongoDB + Mongoose | Database & ODM |
| Socket.IO | Real-time WebSocket updates |
| WhatsApp Cloud API | WhatsApp integration |
| OpenRouter/OpenAI | AI response generation |
| JWT | Authentication (optional) |
| Helmet | Security headers |
| Express Rate Limit | Rate limiting |

### Frontend
| Technology | Purpose |
|------------|---------|
| React 18 | UI Framework |
| Tailwind CSS | Styling |
| Socket.IO Client | Real-time updates |
| React Router | Navigation |
| React Hook Form | Form handling |
| React Hot Toast | Notifications |
| Heroicons | Icons |
| Recharts | Charts & Analytics |

### DevOps & Tools
- **Backend:** Nodemon for development
- **Frontend:** Create React App
- **Database:** MongoDB Atlas (Cloud)
- **Version Control:** Git & GitHub
- **API Testing:** Postman

##  Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- MongoDB (local or Atlas)
- WhatsApp Business Account (for production)
- OpenRouter or OpenAI API key

