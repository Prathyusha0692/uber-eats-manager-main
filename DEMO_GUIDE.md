# 🚀 Uber Eats Manager - Demo Playbook

Use this guide to present your project smoothly.

## 1. Preparation (Before you start)
*   **Terminal**: Ensure the app is running:
    ```bash
    npm run dev
    ```
*   **Browser**: Open [http://localhost:3000](http://localhost:3000).
*   **Check**: Verify the "Uber API Live Activity" console is visible at the bottom.

## 2. The Presentation Script

### **Step 1: Introduction**
> "Hi, this is the **Uber Eats Manager Dashboard**. It's a full-stack application that integrates directly with the Uber Eats API to manage a restaurant's operations in real-time."

### **Step 2: The Dashboard & API Integration**
*   **Action**: Point to the **"Uber API Live Activity"** console at the bottom.
*   **Say**: "One of the key technical challenges was handling the OAuth flow and API communication. To demonstrate this, I've built a **live API logger** at the bottom of the screen. This shows the actual HTTP requests being sent to the Uber platform."

### **Step 3: Store Status (The "Wow" Moment)**
*   **Action**: Click the **"Store Online/Offline"** button in the top right.
*   **Observation**: Point out that the status changes AND a green `POST` request appears in the log.
*   **Say**: "When I toggle the store status, the app sends a `POST` request to the `/stores/{id}/status` endpoint. You can see the 200 OK response confirming the status update immediately."

### **Step 4: Live Orders**
*   **Action**: Click the **"View All"** link in the Live Orders section (or navigate to Orders).
*   **Say**: "Here we fetch the live orders using the `GET /created-orders` endpoint. The app parses the JSON response to display customer details, items, and status."

### **Step 5: Menu Management**
*   **Action**: Navigate to the **Menu** page (click "Menu" in the nav).
*   **Action**: Toggle an item's availability (if available) or just show the list.
*   **Say**: "We also sync the menu directly from Uber. This allows the restaurant to mark items as 'Sold Out' instantly if they run out of ingredients."

## 3. Q&A Cheat Sheet

**Q: Is this using real data?**
A: "Currently, it's running in a **Sandbox/Demo Mode**. This allows us to simulate the full API lifecycle without needing a live restaurant on Uber Eats. The architecture is identical to production, just pointing to a simulated endpoint."

**Q: How do you handle authentication?**
A: "We use the **OAuth 2.0 Client Credentials flow**. The app authenticates with Uber's identity server to get a secure access token, which is then cached and used for subsequent API requests."

**Q: What tech stack is this?**
A: "It's built with **Next.js** for the full-stack capabilities, **Tailwind CSS** for the UI, and a custom API layer to interface with Uber."
