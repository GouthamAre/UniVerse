
# UniVerse College Management System Blueprint

## Overview

This document outlines the design and development plan for the UniVerse College Management System. The application is a web-based platform for managing various aspects of a college, including departments, courses, students, and faculty.

## Project Outline

### Implemented Features:

*   **Application Structure:**
    *   Initialized as a Vite-based React project.
    *   Uses `react-router-dom` for navigation.
*   **Styling and Theme:**
    *   Component library: Material-UI (`@mui/material`).
    *   A custom theme is defined in `src/theme/theme.js` with primary and secondary colors.
    *   The theme is applied globally in `src/main.jsx`.
*   **Layout:**
    *   A persistent sidebar layout (`src/components/Layout.jsx`) is used across the application.
    *   The layout includes a top app bar with the application title and a side drawer for navigation.
*   **Pages and Routing:**
    *   The main application component (`src/App.jsx`) sets up the routes.
    *   The following pages have been created:
        *   `Dashboard` (path: `/`)
        *   `Departments` (path: `/departments`)
        *   `Courses` (path: `/courses`)
        *   `Students` (path: `/students`)
        *   `Faculty` (path: `/faculty`)
*   **Dependencies:**
    *   `@mui/material`
    *   `@emotion/react`
    *   `@emotion/styled`
    *   `react-router-dom`
    *   `recharts`

### Design:

*   **General:** Modern, clean, and intuitive user interface.
*   **Color Palette:**
    *   Primary: Blue (`#1976d2`)
    *   Secondary: Pink (`#dc004e`)
*   **Typography:** Default Material-UI typography.
*   **Layout:** Responsive layout with a fixed sidebar and main content area.

## Current Plan

### Role-Based Authentication and Dashboards

*   **Project Name:** The project is now named "UniVerse".
*   **Authentication:**
    *   Implement a single login system using Firebase Authentication.
*   **Role-Based Access Control (RBAC):**
    *   Assign "student" or "faculty" roles to users upon registration.
*   **Dashboards:**
    *   Create separate dashboard components for students and faculty, each with relevant features.
*   **Routing:**
    *   Implement conditional routing to direct users to their respective dashboards after login.
