# Product Requirements Document (PRD)

**Project Name:** Smart Route Optimization Application
**Version:** 1.0
**Date:** July 13, 2025
**Document Owner:** Ecem Metal

---

## 1. Introduction and Vision

This document defines the requirements for the MVP (Minimum Viable Product) version of the "Smart Route Optimization Application," which will be developed to increase the operational efficiency of a business engaged in B2B sales of furniture materials in the Ankara Siteler region.

**The Problem:** The business makes daily stops at numerous addresses for material deliveries and, specifically, for payment collections on Saturdays. The manual and experience-based planning of these routes leads to significant waste of time and fuel in Siteler, one of Ankara's busiest and most complex traffic areas.

**The Vision:** To develop an easy-to-use mobile and web application that allows the driver to select a daily list of customers and generate the most efficient route based on live traffic data within seconds. The goal is to reduce operational costs and improve daily time management.

---

## 2. Project Goals & Success Metrics

* **Business Goal:** To increase business profitability by reducing operational costs.
* **Product Goals:**
    * To reduce the total time of daily delivery and collection routes by at least 15%.
    * To decrease the total fuel consumption for routes.
    * To eliminate the manual effort and time spent on route planning.
* **Success Metrics:**
    * The average duration and distance of completed routes (comparison before and after the application's launch).
    * The number of weekly routes created by the user.

---

## 3. Scope (MVP)

### In-Scope for MVP:

* **Platforms:** Native Android Application and a Mobile-Responsive Web Interface.
* **User Management:** Single user (no multi-user support).
* **Customer Management (CRUD):**
    * Create, Read, Update, and Delete customers.
    * Customer Fields: Company Name, Contact Person, Phone Number, Notes, Address.
    * Four distinct methods for adding an address (Manual entry, Pin on map, Current location, Pasting a map link).
* **Route Optimization:**
    * Route creation by selecting multiple customers from a list (Max. 12 stops).
    * Calculation of the **fastest route based on live traffic data** via the Google Maps API.
    * Ability to select a dynamic starting point (current location or a customer from the list).
* **Navigation:**
    * One-click launch of the external Google Maps application with the destination pre-filled.
* **Route Tracking:**
    * Marking stops as "Completed."
    * Ability to note the collected payment amount for a completed stop.
    * Viewing a summary report at the end of a route (Total KM, Total Duration, Total Payments Collected).

### Out-of-Scope for MVP:

* In-app, turn-by-turn navigation interface.
* Multi-user or multi-vehicle route assignment.
* Optimization based on item weight/volume.
* Proof of delivery (digital signature, photo capture).
* Advanced user roles (Admin, Driver, etc.).
* Offline map and routing support.

---

## 4. User Persona

* **Name:** Ali Usta
* **Role:** Owner and Driver of a Furniture Materials Shop
* **Background:** A long-time craftsman in Siteler. He has good relationships with his customers but is frustrated by the "wasted" time spent behind the wheel and rising fuel costs. He is open to using technology as long as it is practical for his business.
* **Goals:** "I want to finish my deliveries faster so I can have more time for other work at the shop or for my family." "Saving money on gas would be great."
* **Pain Points:** "Every morning, I look at the list and try to guess the best order, but the traffic changes constantly, and my plans fail." "Sometimes I miss a street and have to tour the entire industrial area just to get back."

---

## 5. Functional Requirements (User Stories)

### Module 1: Customer Management

* **As a user, I want to** be able to save a new customer with their company name, contact, phone, and notes, **so that** all my customer information is organized in one place.
* **As a user, I want to** be able to add a customer's address by typing it manually, dropping a pin on a map, using my current location, or pasting a map link, **so that** I can accurately save the address in any situation.
* **As a user, I want to** be able to easily edit or delete an existing customer's information, **so that** I can keep my data up-to-date.

### Module 2: Route Planning & Optimization

* **As a user, I want to** create a route list by selecting the customers I will visit on a given day, **so that** I can plan my daily work.
* **As a user, I want to** calculate the fastest route for my created list with a single click, **so that** I use the most efficient path instead of fighting traffic.
* **As a user, I want to** choose to start my route from my current location or from any customer on the list, **so that** my flexibility during the day is increased.

### Module 3: Route Tracking & Navigation

* **As a user, I want to** press a button for the next stop in my optimized list to start navigation in the Google Maps app, **so that** I can easily get directions.
* **As a user, I want to** be able to mark a visited stop as "completed" and enter the payment amount I collected, **so that** my end-of-day accounting is easier.
* **As a user, I want to** see a summary of my route's total distance, duration, and collected payments after I finish all stops, **so that** I can track the efficiency of my work.

---

## 6. Technical Assumptions

* The application will require an active internet connection (especially for route optimization).
* Backend services and a database will provide real-time data synchronization between the mobile and web platforms.
* Google Maps Platform APIs (Directions API, Places API, etc.) will be used, and API keys for the project will be provisioned.

---

## 7. Future Release Ideas (Roadmap)

Features to be considered after the MVP release:
* All items listed in the "Out-of-Scope" section.
* Defining customer-specific visit days/hours.
* Reusing past routes or saving them as templates.
* An infrastructure for potential integration with basic accounting software.
